"use strict";
// Start with TXR-Guide.cmd. The only game file this helper ever opens is UserData_00.sav, for reading.
const fs=require("node:fs"),path=require("node:path"),os=require("node:os"),http=require("node:http");
const crypto=require("node:crypto"),parse=require("./reader.js"),qr=require("./qrcode.js");
const ROOT_DIR=path.join(__dirname,"..");
const ROOT=path.join(os.homedir(),"AppData","Local","TokyoXtremeRacer","Saved","SaveGames");
const PORT=41754;
const APP_ID="txr-guide-public-v1";
const images=new Set(["assets/buymeacoffee-qr.png","assets/wallet-of-satoshi-qr.png",
  "assets/bitcoin-onchain-qr.png","assets/usdb-spark-qr.png"]);
const secret=()=>crypto.randomBytes(24).toString("base64url");
function candidates(){
 const files=[];
 for(const d of fs.readdirSync(ROOT,{withFileTypes:true})){
   if(!d.isDirectory()||d.isSymbolicLink()||!/^\d{10,22}$/.test(d.name))continue;
   const file=path.join(ROOT,d.name,"UserData_00.sav");
   try{const info=fs.lstatSync(file);if(info.isFile()&&!info.isSymbolicLink())files.push({file,time:info.mtimeMs})}catch{}
 }
 return files.sort((a,b)=>b.time-a.time)
}
function makeReader(getFiles=candidates){
 let last=null,stamp="",selected=null;
 return ()=>{
   try{
     const files=getFiles();
     if(!selected)selected=files[0]?.file;
     if(!selected||!files.some(f=>f.file===selected))return {problem:"missing",data:last};
     const s=fs.lstatSync(selected);
     if(!s.isFile()||s.isSymbolicLink()||s.size<256||s.size>33554432)throw Error();
     const revision=s.mtimeMs+"-"+s.size;
     if(stamp!==revision){
       // A save can be in the middle of an update. Retain the last good reading until the next poll.
       if(Date.now()-s.mtimeMs<850&&Date.now()>=s.mtimeMs)return {problem:"busy",data:last};
       const bytes=fs.readFileSync(selected);
       const after=fs.statSync(selected);
       if(bytes.length!==s.size||after.mtimeMs!==s.mtimeMs)return {problem:"busy",data:last};
       const next=parse(bytes,s.mtimeMs);
       last=next;stamp=revision;
     }
     return {data:last,multiple:files.length>1}
   }catch(e){return {problem:e.code==="ENOENT"?"missing":"retry",data:last}}
 }
}
function networks(){
 const found=[];
 for(const [name,list] of Object.entries(os.networkInterfaces())){
   if(/loopback|vethernet|virtualbox|hyper-v|vmware|tailscale|docker|wsl|wireguard|vpn|zerotier/i.test(name))continue;
   for(const a of list){
     if(a.internal||a.family!=="IPv4"||! /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(a.address))continue;
     found.push({name,ip:a.address})
   }
 }
 return found.sort((a,b)=>Number(/wi-?fi|wlan/i.test(b.name))-Number(/wi-?fi|wlan/i.test(a.name)))
}
function listen(server,host,port){return new Promise((ok,no)=>{
 function fail(e){no(e)}
 server.once("error",fail);server.listen(port,host,()=>{server.off("error",fail);ok(server.address().port)})
})}
function close(server){if(server?.listening){server.close();server.closeAllConnections()}}
function buildService({read=makeReader(),interfaces=networks}={}){
 const admin=secret();
 let phone=null,sharing=null,changing=false;
 function stop(){close(phone);phone=null;sharing=null}
 function handler(host,prefix,mobile){
   return async (req,res)=>{
     const authority=host+":"+req.socket.localPort;
     const reply=(n,mime,data)=>{
       res.writeHead(n,{"Content-Type":mime==="image/png"?mime:mime+"; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer",
         "Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
         "X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY"});
       res.end(data)
     };
     const json=data=>reply(200,"application/json",JSON.stringify(data));
     const deny=()=>reply(404,"text/plain","Not found");
     try{
       if(req.headers.host!==authority||!req.url.startsWith(prefix))return deny();
       const route=req.url.slice(prefix.length);
       if(req.method==="GET"&&["","index.html","en.html","el.html"].includes(route)){
         const conf=mobile?{role:"phone"}:{role:"pc",admin};
         const html=fs.readFileSync(path.join(ROOT_DIR,route==="el.html"?"el.html":"index.html"),"utf8").replace(/<script src="txr-sync\/(vehicles|reader)\.js"><\/script>/g,"")
            .replace("<!--TXR-HOST-->",'<script>window.txrHost='+JSON.stringify(conf)+'</script>');
         return reply(200,"text/html",html)
       }
       if(req.headers.origin&&req.headers.origin!=="http://"+authority)return deny();
       if(req.method==="GET"&&images.has(route)){
         const file=path.join(ROOT_DIR,route);
         if(!fs.lstatSync(path.dirname(file)).isDirectory()||!fs.lstatSync(file).isFile())return deny();
         res.setHeader("Cross-Origin-Resource-Policy","same-origin");
         return reply(200,"image/png",fs.readFileSync(file))
       }
       if(!mobile&&req.method==="GET"&&route==="health")return json({app:APP_ID});
       if(!mobile&&req.headers["x-txr-session"]!==admin){
         if(req.method==="GET"&&route==="state"&&req.headers["x-txr-session"]&&req.headers["sec-fetch-site"]==="same-origin")
           return reply(409,"text/plain","TXR session changed");
         return deny()
       }
       if(req.method==="GET"&&route==="state")return json(read());
       if(mobile)return deny();
       if(req.method==="GET"&&route==="devices")return json({sharing,networks:interfaces()});
       if(req.method!=="POST"||req.headers.origin!=="http://"+authority||changing)return deny();
       if(route==="exit"){changing=true;json({stopped:true});setTimeout(shutdown,200);return}
       if(route==="stop"){stop();return json({sharing:null})}
       if(route==="start"){
         const addr=interfaces().find(n=>n.ip===req.headers["x-txr-network"])?.ip;
         if(!addr)return json({problem:"network"});
         changing=true;stop();
         try{
           const pathToken="/"+secret()+"/";
           const srv=http.createServer(handler(addr,pathToken,true));
           const port=await listen(srv,addr,0);
           phone=srv;
           const url="http://"+addr+":"+port+pathToken;
           const image=qr(0,"M");image.addData(url);image.make();
           const src="data:image/svg+xml;base64,"+Buffer.from(image.createSvgTag(6,24)).toString("base64");
           sharing={url,src};
           return json({sharing})
         }catch{stop();return json({problem:"network"})}finally{changing=false}
       }
       return deny()
     }catch{reply(500,"text/plain","TXR guide unavailable")}
   }
 }
 const desktop=http.createServer(handler("127.0.0.1","/",false));
 function shutdown(){stop();close(desktop)}
 return {start:async(port=PORT)=>{
   const bound=await listen(desktop,"127.0.0.1",port);
   return "http://127.0.0.1:"+bound+"/"
 },close:shutdown}
}
module.exports={buildService,makeReader,networks,candidates,APP_ID};
