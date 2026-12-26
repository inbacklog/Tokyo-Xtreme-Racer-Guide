// Tokyo Xtreme Racer 2025, plain CMTA/GVAS, UE5 named property tags.
// Only a display summary is returned. Never serialize or edit a game file.
(function(){
"use strict";
const describeCar=typeof module!=="undefined"&&module.exports?require("./vehicles.js"):window.describeTXRVehicle;
// In-game rows and reference numbers differ (e.g. Bloodhound = Boss_0002 = B-003).
// Mapped by car, chapter and rival nickname from TXR25 Info, CDT_RivalInfo.
const lookup={
 "b": {
  "1": "Wan_0012",
  "2": "Boss_0001",
  "3": "Boss_0002",
  "4": "Boss_0006",
  "5": "Boss_0003",
  "6": "Boss_0012",
  "7": "Boss_0013",
  "8": "Boss_0014",
  "9": "Boss_0015",
  "10": "Boss_0030",
  "11": "Boss_0030_2",
  "12": "Boss_0021",
  "13": "Boss_0022",
  "14": "Boss_0023",
  "15": "Boss_0024",
  "16": "Wan_0001",
  "17": "Boss_0036",
  "18": "Boss_0037",
  "19": "Boss_0007",
  "20": "Boss_0016",
  "21": "Boss_0018",
  "22": "Boss_0017",
  "23": "Boss_0012_2",
  "24": "Boss_0013_2",
  "25": "Boss_0014_2",
  "26": "Boss_0025",
  "27": "Boss_0026",
  "28": "Boss_0027",
  "29": "Boss_0005",
  "30": "Boss_0008",
  "31": "Boss_0004",
  "32": "Boss_0038",
  "33": "Boss_0010",
  "34": "Boss_0039",
  "35": "Boss_0040",
  "36": "Boss_0041",
  "37": "Boss_0042",
  "38": "Boss_0019",
  "39": "Boss_0028",
  "40": "Boss_0029",
  "41": "Boss_0030_3",
  "42": "Boss_0030_4",
  "43": "Boss_0020",
  "44": "Boss_0020_2",
  "45": "Boss_0011",
  "46": "Boss_0011_2",
  "47": "Boss_0031",
  "48": "Boss_0032",
  "49": "Boss_0033",
  "50": "Boss_0034",
  "51": "Boss_0035"
 },
 "w": {
  "1": "Wan_0010",
  "2": "Wan_0013",
  "3": "Wan_0011",
  "4": "Wan_0026",
  "5": "Wan_0034",
  "6": "Wan_0008",
  "7": "Wan_0021",
  "8": "Wan_0061",
  "9": "Wan_0070",
  "10": "Wan_0022",
  "11": "Wan_0035",
  "12": "Wan_0064",
  "13": "Wan_0036",
  "14": "Wan_0014",
  "15": "Wan_0015",
  "16": "Wan_0023",
  "17": "Wan_0024",
  "18": "Wan_0027",
  "19": "Wan_0029",
  "20": "Wan_0033",
  "21": "Wan_0016",
  "22": "Wan_0025",
  "23": "Wan_0018",
  "24": "Wan_0019",
  "25": "Wan_0031",
  "26": "Wan_0032",
  "27": "Wan_0038",
  "28": "Wan_0042",
  "29": "Wan_0043",
  "30": "Wan_0045",
  "31": "Wan_0046",
  "32": "Wan_0054",
  "33": "Wan_0055",
  "34": "Wan_0056",
  "35": "Wan_0057",
  "36": "Wan_0058",
  "37": "Wan_0059",
  "38": "Wan_0077",
  "39": "Wan_0009",
  "40": "Wan_0017",
  "41": "Wan_0030",
  "42": "Wan_0037",
  "43": "Wan_0039",
  "44": "Wan_0041",
  "45": "Wan_0040",
  "46": "Wan_0060",
  "47": "Wan_0062",
  "48": "Wan_0065",
  "49": "Wan_0050",
  "50": "Wan_0049",
  "51": "Wan_0047",
  "52": "Wan_0051",
  "53": "Wan_0066",
  "54": "Wan_0028",
  "55": "Wan_0052",
  "56": "Wan_0053",
  "57": "Wan_0063",
  "58": "Wan_0075",
  "59": "Wan_0074",
  "60": "Wan_0071",
  "61": "Wan_0020",
  "62": "Wan_0044",
  "63": "Wan_0048",
  "64": "Wan_0067",
  "65": "Wan_0072",
  "66": "Wan_0073",
  "67": "Wan_0076",
  "68": "Wan_0078",
  "69": "Wan_0007",
  "70": "Wan_0002",
  "71": "Wan_0068",
  "72": "Wan_0069"
 },
 "r": {
  "1": "Rival_0001",
  "6": "Rival_0017",
  "10": "Rival_0020",
  "17": "Rival_0220",
  "23": "Rival_0165",
  "28": "Rival_0061",
  "34": "Rival_0116",
  "43": "Rival_0226",
  "50": "Tut_0001",
  "55": "Rival_0271",
  "60": "Rival_0276",
  "66": "Rival_0307",
  "73": "Rival_0282",
  "79": "Rival_0013",
  "82": "Rival_0027",
  "85": "Rival_0093",
  "91": "Rival_0151",
  "96": "Rival_0098",
  "101": "Rival_0067",
  "103": "Rival_0170",
  "107": "Rival_0080",
  "113": "Rival_0160",
  "118": "Rival_0030",
  "125": "Rival_0086",
  "131": "Rival_0239",
  "138": "Rival_0288",
  "144": "Rival_0320",
  "153": "Rival_0300",
  "160": "Rival_0069",
  "171": "Rival_0053",
  "179": "Rival_0141",
  "188": "Rival_0109",
  "195": "Rival_0181",
  "202": "Rival_0205",
  "209": "Rival_0006",
  "216": "Rival_0125",
  "225": "Rival_0048",
  "230": "Rival_0043",
  "235": "Rival_0037",
  "241": "Rival_0174",
  "247": "Rival_0264",
  "254": "Rival_0103",
  "260": "Rival_0188",
  "268": "Rival_0196",
  "275": "Rival_0212",
  "284": "Rival_0247",
  "291": "Rival_0155",
  "296": "Rival_0294",
  "302": "Rival_0329",
  "309": "Rival_0336",
  "312": "Rival_0254",
  "322": "Rival_0134",
  "329": "Rival_0315"
 }
};
const guideKey=new Map(Object.entries(lookup).flatMap(([k,o])=>Object.entries(o).map(([id,name])=>[name.toLowerCase(),k+id])));
function parseTXRSave(input,mtime=0){
 const bytes=input instanceof Uint8Array?input:new Uint8Array(input);
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const td=new TextDecoder(),wide=new TextDecoder("utf-16le");
 const invalid=()=>{throw Error("Μη αναγνωρίσιμο ή ημιτελές UserData_00.sav.")};
 if(bytes.length<256||bytes.length>33554432)invalid();
 const ascii=td.decode(bytes.subarray(0,8));
 if(!ascii.startsWith("GVAS")&&ascii!=="CMTAGVAS")invalid();
 let p=0,limit=bytes.length;
 const room=n=>{if(n<0||p+n>limit)invalid()};
 function int(){room(4);const n=view.getInt32(p,true);p+=4;return n}
 function word(){
   const n=int();if(!n)return "";
   const size=n<0?-2*n:n;if(size>4096)invalid();room(size);
   const from=p;p+=size;
   if(bytes[p-1]!==0)invalid();
   return (n<0?wide:td).decode(bytes.subarray(from,p-(n<0?2:1)))
 }
 let budget=180000;
 function type(depth=0){
   if(depth>8||--budget<0)invalid();
   const t=word(),arity=int();if(arity<0||arity>16)invalid();
   for(let i=0;i<arity;i++)type(depth+1);
   return t
 }
 function table(){
   const tags=Object.create(null);
   for(let j=0;j<800;j++){
     const name=word();if(name==="None")return tags;
     const t=type(),len=int();room(1);
     const flags=bytes[p++];
     if(flags&1)int();
     if(flags&2){room(16);p+=16}
     if(flags&~27)invalid();
     room(len);tags[name]={p,len,t,flags};p+=len
   }
   invalid()
 }
 function field(tag,read){
   if(!tag)invalid();
   const before=p,end=limit;
   p=tag.p;limit=p+tag.len;
   try{return read()}finally{p=before;limit=end}
 }
 function value(tag){
   if(!tag)return undefined;
   return field(tag,()=>{
    switch(tag.t){
     case "IntProperty":return int();
     case "Int64Property":room(8);return Number(view.getBigInt64(p,true));
     case "DoubleProperty":room(8);return view.getFloat64(p,true);
     case "BoolProperty":return !!(tag.flags&16);
     case "EnumProperty":case "NameProperty":return word();
     default:return undefined
    }
   })
 }
 function num(tag,required=true){
   const n=value(tag);
   if(n===undefined&&!required)return undefined;
   if(!Number.isFinite(n)||n<0||n>Number.MAX_SAFE_INTEGER)invalid();
   return n
 }
 function size(){const n=int();if(n<0||n>5000)invalid();return n}
 function entries(tag,read,countOnly=false){
   return field(tag,()=>{
     if(tag.t==="MapProperty"){if(int()!==0)invalid()}
     else if(tag.t!=="ArrayProperty")invalid();
     const n=size();if(countOnly)return n;
     return Array.from({length:n},()=>read())
   })
 }
 // Optional car fields have changed between game versions. An unknown part must
 // leave just its own comparison unresolved, without invalidating the journal.
 function optional(fn){try{return fn()}catch{return undefined}}
 function prop(t,key){return optional(()=>value(t?.[key]))}
 function sub(t,key){return optional(()=>field(t[key],table))}
 function enumName(name,prefix){
   return typeof name==="string"&&name.startsWith(prefix+"::")?name.slice(prefix.length+2):undefined
 }
 function equipment(tag,prefix,read){
   return optional(()=>Object.fromEntries(entries(tag,()=>{
     const key=enumName(word(),prefix);
     return [key,read()]
   })))
 }
 function readLivery(car){
   const ids=[],collections=["BodyStickers","RearWingStickers"];
   let count=0,complete=true;
   for(const key of collections){
     const layers=optional(()=>entries(car[key],()=>{
       int();
       const layer=table();
       if(prop(layer,"IsEnabled")===false||prop(layer,"IsVisible")===false)return null;
       for(const name of ["StickerId","VinylNameId","VinylId","StickerNameId"]){
         const id=prop(layer,name);
         if(typeof id==="string")return id==="None"?null:id
       }
       // Some versions use a different property name. Only match the exact
       // three known applied designs. Never use the player's unlocked inventory.
       for(const t of Object.values(layer)){
         if(t.t==="NameProperty"&&["Team025","Team006","CamouflageColoredAnimal1"].includes(value(t)))return value(t)
       }
       return undefined
     }));
     if(!layers){complete=false;continue}
     for(const id of layers){
       if(id===null)continue;
       if(!id){complete=false;continue}
       ids.push(id);if(key==="BodyStickers")count++
     }
   }
   return {ids,count,complete}
 }
 const modelId=s=>typeof s==="string"&&/^[A-Za-z0-9_-]{1,80}$/.test(s)&&s!=="None";
 function readDealer(user){
   // The game stores the displayed BP balance as PP. The dealership's own list
   // is authoritative, including reward variants and carry-over unlocks.
   const ids=entries(user.CanBoughtCarNameIds,word);
   if(!ids.length||!ids.every(modelId))return null;
   const dealer={models:[...new Set(ids)],bp:optional(()=>num(user.PP)),capacity:optional(()=>num(user.MaxGarageMyCarNum))};
   dealer.discount=optional(()=>{
     const perk=sub(user,"Perk");
     const perks=new Map(entries(perk.AcquiredPerks,()=>[word(),table()]));
     const price=perks.get("ESkillTreeType::STT_LOYAL_CUSTOMERS");
     if(!price)return 0;
     const n=prop(price,"Level");
     if(prop(price,"RowName")==="Perk_discount_car_"+n)return [0,5,6,7,8,9,10][n]
   });
   dealer.power=optional(()=>{
     const pu=entries(user.MyOpenTuneLevel,word)[0];
     if(pu==="EVehicleTuneLevel::Normal")return 0;
     const m=/^EVehicleTuneLevel::Level([1-9])$/.exec(pu);
     if(m)return Number(m[1])
   });
   return dealer
 }
 function readVehicle(user,dealer){
   if(!describeCar||user.MyCars?.t!=="MapProperty")return null;
   const active=value(user.SelectedMyCarId);
   if(!Number.isInteger(active))return null;
   // MyCars is keyed by a persistent integer. Slots need not be consecutive.
   const garage=new Map(entries(user.MyCars,()=>[int(),table()]));
   if(dealer){
     const owned=[...garage.values()].map(c=>prop(c,"CarNameId"));
     if(owned.every(modelId))dealer.owned=[...new Set(owned)]
   }
   if(!garage.has(active))return null;
   const selected=readCar(garage.get(active));
   if(!selected)return null;
   // Only the active car can qualify. Keep one possible swap per unmet condition,
   // without sharing other vehicles' complete configurations.
   const missing=new Set(Object.keys(selected.checks).filter(k=>!selected.checks[k].pass));
   for(const [key,other] of garage){
     if(!missing.size||budget<1200)break;
     if(key===active)continue;
     const option=optional(()=>readCar(other));
     for(const id of missing)if(option?.checks[id]?.pass){
       selected.checks[id].alternative=option.name;
       missing.delete(id)
     }
   }
   return selected
 }
 function readCar(car){
   const tune=equipment(car.TuneInfos,"EVehicleTuneKind",()=>{
     const v=enumName(prop(table(),"EquipLevel"),"EVehicleTuneLevel");
     return v==="Normal"?0:/^Level[0-9]+$/.test(v)?Number(v.slice(5)):undefined
   });
   const dress=equipment(car.DressUpInfo,"ECustomCarPartsKind",()=>enumName(prop(table(),"EquipType"),"ECustomCarPartsType"));
   const body=["FrontBumper","RearBumper","SideSkirt","Bonnet","RearSpoiler"].map(k=>dress?.[k]);
   const aero=body.some(v=>/^(?:[A-Z]|Type[A-Z0-9]+)$/.test(v))?true:body.every(v=>v==="Normal")?false:undefined;
   const setting=equipment(sub(car,"SettingInfo")?.Settings,"ECarSetting",int);
   const height=k=>Number.isInteger(setting?.[k])&&Math.abs(setting[k])<=1000?setting[k]:undefined;
   const leds=optional(()=>entries(car.Neons,()=>{
     word();const t=table();
     for(const k of ["IsEnabled","IsEquipped","IsEquip","IsOn","IsUse"]){
       const b=prop(t,k);if(typeof b==="boolean")return b
     }
     const style=enumName(prop(t,"Type"),"ENeonLightType");
     if(style==="None"||style==="Off")return false;
     if(/^Type[0-9]+$/.test(style))return true;
     return undefined
   }));
   const neon=leds?.some(v=>v===true)?true:leds?.every(v=>v===false)?false:undefined;
   const aura=prop(sub(car,"Effect"),"AuraNameId"),genuine=prop(sub(car,"Paint"),"IsGenuine");
   return describeCar({
     id:prop(car,"CarNameId"),engineId:prop(car,"EngineNameId"),swapped:prop(car,"IsReplacedEngine"),
     plate:enumName(prop(sub(car,"LicensePlate"),"Area"),"ECarLicensePlateArea"),
     tune,front:height("RideHeightFront"),rear:height("RideHeightRear"),aero,neon,
     paint:typeof genuine==="boolean"?!genuine:undefined,aura:typeof aura==="string"?aura!=="None"&&!!aura:undefined,
     vinyl:readLivery(car)
   })
 }
 // Header custom versions vary. Locate the first tagged struct after the SaveGame class name.
 let start=-1;
 for(let i=4;i<Math.min(65536,bytes.length-12);i++){
   if(bytes[i]===117&&view.getInt32(i-4,true)===10&&td.decode(bytes.subarray(i,i+10))==="user_info\0"){start=i-4;break}
 }
 if(start<0||!td.decode(bytes.subarray(Math.max(0,start-200),start)).includes("BP_SaveData"))invalid();
 p=start;const root=table();
 if(!root.user_info||!root.race_core||p+4>bytes.length)invalid();
 const u=field(root.user_info,table);
 const stage=Number(/^EStoryStage::Stage([1-6])$/.exec(value(u.StoryStage))?.[1]);
 if(!Number.isInteger(stage))invalid();
 const defeated=entries(u.RivalsDefeated,word).map(s=>s.toLowerCase());
 const days=num(u.Day),day=Math.max(1,days);
 const byRival=new Map(entries(u.RivalSituations,()=>{
   const key=word().toLowerCase(),data=table();
   return [key,num(data.WinNum,false)??0]
 }));
 const cleared=new Set(defeated);
 // Keep current career and lifetime/New Game+ records separate.
 const order=[...new Set(defeated.map(k=>guideKey.get(k)).filter(Boolean))];
 const visits=new Map(entries(u.NumOfVisitsParkingArea,()=>[word().split("::").pop(),int()]));
 const stats={
  day,weekday:1+(day-1)%7,km:Math.floor(num(u.TotalMileages)/1000),
  streak:num(u.MaxWiningStreak),cars:entries(u.MyCars,null,true),
  earned:num(u.CumulativeAcquisitionCP||u.TotalCumulativeAcquisitionCP),cash:num(u.Cp),
  wins:num(u.WinNum),races:num(u.BattleNum),rivals:num(u.NumOfRivalDefeated),
  hako:visits.get("PA_6_9_Hakozaki")||0,shiba:visits.get("PA_11_Shibaura")||0,
  desire:byRival.get("rival_0027")||0
 };
 for(const v of Object.values(stats))if(!Number.isSafeInteger(v)||v<0)invalid();
 const journal={
  losses:num(u.LoseNum,false),draws:num(u.DrawNum,false),teams:num(u.NumOfTeamDefeated,false),
  wanderers:num(u.NumOfWandererDefeated,false),mileage:Math.floor(num(u.TotalMileages))/1000,
  totalCP:num(u.TotalCumulativeAcquisitionCP,false),clean:num(u.MaxCleanCornaring,false),
  push:num(u.MaxDistanceCarPushed,false),visits:{},lifetimeRaces:num(u.TotalRivalBattleNum,false),
  trafficRaces:num(u.TotalOtherCarBattleNum,false)
 };
 for(const key of ["PA_9_Tatsumi","PA_1_Heiwajima_Outbound","PA_B_Daikoku","PA_1_Heiwajima_Inbound"]){
   const v=visits.get(key)||0;if(v<0)invalid();journal.visits[key]=v
 }
 const flags=[];
 const flag=(k,ok)=>{if(ok)flags.push(k)};
 flag("r137",cleared.has("rival_0246"));
 flag("extra58",cleared.has("boss_0003_r02"));
 flag("extra61",journal.clean>=5);
 flag("extra57",journal.push>=1000);
 flag("extra64",value(u.HitBridgePier)===true);
 flag("extra68",[12,13,14].every(i=>(byRival.get("boss_00"+i+"_2")||0)>=2));
 flag("seven",[21,22,23,24,25,26,27].every(i=>cleared.has("boss_00"+i+"_2")));
 for(const [leader,ids] of [[43,[227]],[144,[328,326,321]],[247,[266,265]],[322,[137,135]]]){
   flag("pa"+leader,ids.every(i=>cleared.has("rival_"+String(i).padStart(4,"0"))))
 }
 if(u.SegmentSpeedTrapRecords){
    const records=field(u.SegmentSpeedTrapRecords,table).SegmentRecords;
    if(records)entries(records,()=>{
      const k=word(),r=table();
      if(k==="Name_Segment_02"&&r.BestRecords){
        const times=entries(r.BestRecords,()=>num(table().Time,false)).filter(t=>t>0);
        if(times.length){journal.ginza=Math.min(...times);flag("extra67",journal.ginza<=30)}
      }
    })
 }
 const dealer=optional(()=>readDealer(u))||null;
 const vehicle=optional(()=>readVehicle(u,dealer))||null;
 // This describes the last saved course. Refusals can survive a trip to the garage,
 // so they narrow this snapshot only and never override the current equipment.
 const course=optional(()=>{
   const core=field(root.race_core,table);
   const refused=new Set(entries(core.NotMeetTheBattleConditionRivals,word).map(s=>s.toLowerCase()));
   const onMap=entries(core.AppearanceRivalInfos,()=>{
     const key=word().toLowerCase(),tag=guideKey.get(key),info=table();
     if(!tag||tag[0]==="r"||cleared.has(key)||refused.has(key))return;
     return value(info.Situation)==="ERivalPlacedSituation::PutOut"?tag:undefined
   });
   return [...new Set(onMap.filter(Boolean))]
 })??null;
 return {version:1,mtime:Number.isFinite(mtime)?Math.floor(mtime):0,stage,order,stats,journal,flags,vehicle,course,dealer}
}
if(typeof module!=="undefined"&&module.exports)module.exports=parseTXRSave;
else window.parseTXRSave=parseTXRSave;
})();
