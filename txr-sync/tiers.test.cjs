"use strict";
// node txr-sync/tiers.test.cjs
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const describe=require("./vehicles.js");
const guide=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const targets=new Map();
for(const line of guide.split(/\r?\n/).filter(l=>l.startsWith('{"id":'))){
  const obj=JSON.parse(line.replace(/,$/,""));
  const k="lead" in obj?"r":"branch" in obj?"b":"w";
  targets.set(k+obj.id,{...obj,k});
}
assert.equal(targets.size,176);
const api=Function("targets",guide.match(/^function clean.+/m)[0]+"\n"+
  guide.slice(guide.indexOf("const tierCars="),guide.indexOf("function drawDuel("))+
  "return {tierGrade,tierRoster,tierFilter,tierColumns,tierSetup,tierRatio,tierPicks,tierStageLevel,tierShop,tierDealer,clean}")(targets);
const {tierRoster,tierGrade,tierFilter,tierColumns,tierRatio,tierSetup}=api;
const bh="ZN6CuBH",dr="EA21RCuDR";
const atStage2=tierRoster(api.tierStageLevel[2]);
const select=(cars,id)=>cars.find(c=>c.id===id);
const customs=cars=>cars.filter(c=>c.fixed);
const allFixed=customs(atStage2);
assert.equal(atStage2.length,162);
assert.equal(new Set(atStage2.map(c=>c.id)).size,atStage2.length);
assert.equal(allFixed.length,77);
assert.equal(allFixed.filter(c=>c.guest).length,6);
assert.equal(select(atStage2,"EA21R").ps,82);
assert.equal(select(atStage2,"ZN6").ps,220);
for(const [id,ps,kg,ratio,metric,ref] of [[bh,239,1213,197,314.48,"B-003"],[dr,110,675,163,314.21,"W-009"]]){
  const car=select(atStage2,id);
  assert.deepEqual([car.ps,car.kg,tierRatio(car),car.metric],[ps,kg,ratio,metric]);
  assert.ok(tierSetup(car).includes(ref));
}
assert.equal(select(atStage2,dr).unlock.lv,10);
assert.match(tierSetup(select(atStage2,dr)),/Power Unit Lv\. 6.*Nitro Lv\. 1/);
assert.match(tierSetup(select(atStage2,bh)),/Power Unit Lv\. 1.*Nitro Normal/);
for(const c of atStage2){
  if(c.guest||c.stockOnly){
    assert.equal(tierGrade(c,"balance"),"—");
    continue;
  }
  assert.ok(c.stage>=1&&c.stage<=6,c.id);
  const saved=describe({id:c.id,swapped:false});
  assert.equal(saved.drive,c.drive,c.id);
  assert.equal(saved.custom,!!c.fixed,c.id);
  if(c.fixed)assert.equal(c.tune,Object.values(saved.tune).join(""),c.id);
}
for(const picks of Object.values(api.tierPicks)){
  for(const id of picks.split(" "))assert.ok(select(atStage2,id),id);
}
for(let level=0;level<=9;level++){
  const all=tierRoster(level);
  assert.deepEqual(customs(all),allFixed);
  for(const c of all)for(const col of tierColumns){
    const grade=tierGrade(c,col);
    if((c.guest||c.stockOnly)&&col!=="accel")assert.equal(grade,"—");
    else assert.ok(Number.isFinite(c[col])&&/^[SABCD]$/.test(grade),c.id+" "+col);
  }
}
const stage=tierFilter(atStage2,"current",2,"both","",bh);
assert.equal(stage.length,59);
assert.ok(select(stage,bh)&&select(stage,dr)&&select(stage,"SE3PCuMA")&&select(stage,"EA21R"));
assert.ok(!select(stage,"S30CuUN")&&!select(stage,"LFA10"));
assert.equal(tierFilter(atStage2,"all",2,"custom","",bh).length,77);
assert.equal(tierFilter(atStage2,"all",2,"normal","",bh).length,85);
assert.deepEqual(tierFilter(atStage2,"all",2,"both","cappuccino",bh).map(c=>c.id),["EA21R",dr]);
for(const [id,[name]] of api.tierDealer){
  const found=tierFilter(atStage2,"all",2,"both",api.clean(name),bh);
  assert.ok(select(found,id),"Dealer search "+id);
}
for(const q of ["Savanna","Infini","RX-7","FC3S","Mazda RX-7"])
  assert.ok(select(tierFilter(atStage2,"all",2,"both",api.clean(q),bh),"FC3S"));
const fake={dealer:{models:["ND5RC","LA400KCuTD",bh],owned:[bh],power:3,capacity:10,discount:7,bp:83},
  stats:{cash:7000000,cars:1},order:["b3","b7","b12","b13"]};
const offered=save=>{
  const info=api.tierShop(save);
  return tierFilter(tierRoster(info.power,info),"buy",2,"both","",bh);
};
const choices=offered(fake);
assert.equal(select(choices,"SE3P").ps,295);
assert.equal(select(choices,"SE3P").offer.cp,2771400);
assert.equal(select(choices,"SE3P").offer.bp,37);
assert.equal(select(choices,"FC3S").offer.bp,83);
assert.deepEqual(select(choices,"FC3S").offer.path,["SE3P","FC3S"]);
assert.equal(select(choices,"LA400KCuTD").offer.bp,0);
assert.ok(!select(choices,"SE3PCuMA")&&!select(choices,bh));
assert.ok(!select(offered({...fake,order:["b3"]}),"SE3P"));
assert.ok(!select(offered({...fake,stats:{cash:2771399,cars:1}}),"SE3P"));
assert.ok(!select(offered({...fake,dealer:{...fake.dealer,bp:82}}),"FC3S"));
assert.equal(offered({...fake,dealer:{...fake.dealer,capacity:1}}).length,0);
assert.equal(api.tierShop({stats:{cash:0}}),null);
assert.equal(tierFilter(atStage2,"buy",2,"both","",bh).length,0);
console.log("Passed: 85 regular, 71 fixed, 6 DLC, trims, stage, custom presets, PU 0–9 and purchase requirements.");
