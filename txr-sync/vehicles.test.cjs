"use strict";
// node txr-sync/vehicles.test.cjs
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const calculate=require("./vehicles.js");
const {buildService}=require("./server.cjs");
const guide=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const expected=guide.split(/\r?\n/).filter(l=>l.startsWith('{"id":')&&l.includes('"first":'))
 .map(l=>JSON.parse(l.replace(/,$/,""))).filter(w=>w.match&&w.id!==65).map(w=>w.id);
const normal=Object.fromEntries("PowerUnit IntakeSystem ExhaustSystem Transmission Clutch Suspension Brake Body FrontTire RearTire LSD Nitro".split(" ").map(k=>[k,0]));
const car=(id,changes={})=>calculate({
 id,engineId:id,swapped:false,plate:"Osaka_Naniwa",tune:normal,front:0,rear:0,neon:false,
 aero:false,paint:false,aura:false,vinyl:{ids:[],count:0,complete:true},...changes
});
const ok=(v,...ids)=>ids.forEach(n=>assert.equal(v.checks[n]?.pass,true,v.id+" W-"+n));
const no=(v,...ids)=>ids.forEach(n=>assert.equal(v.checks[n]?.pass,false,v.id+" W-"+n));
const bh=car("ZN6CuBH",{front:-28,rear:-28});
assert.equal(expected.length,42);
assert.deepEqual(Object.keys(bh.checks).map(Number),expected);
assert.equal(bh.tune.Brake,5);
assert.equal(bh.tune.Nitro,0);
ok(bh,4,6,17,47,52,53,58,63);no(bh,19,23,33,41,54,59);
ok(car("NCP31"),1,19,33,41,54,59);
no(car("NCP31CuHG"),1,19,54);
ok(car("FD3S"),15,45);no(car("FC3S"),45);
ok(car("HA36S"),12,27);ok(car("CZ4A"),27,40);
const swift=car("ZC33S",{plate:"Kanagawa_Shounan",aero:true,tune:{...normal,PowerUnit:3,Nitro:1,Brake:1}});
ok(swift,18,24,33);no(swift,4,6,17,19,47,53,59,63);
for(const [plate,id] of [["Kagawa_Kagawa",8],["Kanagawa_Yokohama",42],["Fukushima_Iwaki",46],["Kumamoto_Kumamoto",29],["Shiga_Shiga",50]])
 ok(car("ZC33S",{plate}),id);
ok(car("Z33",{tune:{...normal,PowerUnit:4}}),20,41);
no(car("Z33",{tune:{...normal,PowerUnit:5}}),41);
ok(car("Z33",{engineId:"EgRp_20B",swapped:true}),15);
no(car("FD3S",{engineId:"EgRp_2JZ_GTE",swapped:true}),15,19,41);
const modified=car("Z33",{tune:{...normal,Body:2},aero:true,paint:true,neon:true,aura:true,
 vinyl:{ids:["CamouflageColoredAnimal1","Team025","Team006"],complete:true,count:20}});
ok(modified,14,18,23,24,28,30,43,48,49,62);
const partial=calculate({id:"FutureCar",tune:{Brake:1},vinyl:{ids:[],count:0,complete:false}});
for(const k of [4,6,14,15,17,23,30,41,48,52])assert.equal(partial.checks[k],undefined);
no(partial,19,54,59);
assert.equal(calculate({id:"Z33",swapped:false,tune:{Brake:0}}).checks[19],undefined);
assert.equal(calculate(null),null);
assert.equal(calculate({id:"<invalid>"}),null);
assert.equal(car("Z33",{front:-1,rear:0}).checks[52],undefined);
assert.equal(car("Z33",{swapped:true,engineId:"unknown"}).checks[41],undefined);
for(const s of guide.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(s[1]);
async function verifyService(){
 let current=bh;
 const mock=buildService({read:()=>({data:{vehicle:current}}),interfaces:()=>[]});
 try{
   const url=await mock.start(0);
   const html=await (await fetch(url)).text();
   assert.doesNotMatch(html,/<script src="txr-sync/);
   const {admin}=JSON.parse(html.match(/window\.txrHost=(\{[^<]+\})<\/script>/)[1]);
   assert.equal((await fetch(url+"state")).status,404);
   const read=async()=> (await (await fetch(url+"state",{headers:{"X-TXR-Session":admin}})).json()).data.vehicle;
   ok(await read(),4,17);
   current=swift;no(await read(),4,17);
 }finally{mock.close()}
}
verifyService().then(()=>console.log("Vehicle checks, 42 rule IDs, missing fields and live vehicle switch OK."));
