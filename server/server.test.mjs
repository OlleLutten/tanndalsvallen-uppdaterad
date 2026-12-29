import {test} from "node:test";
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdtempSync,rmSync,readFileSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {DatabaseSync} from "node:sqlite";
import {createServer} from "node:net";

test("local CMS/API: setup, authorization, publish, bookings, uploads, backup, persistence",async t=>{
  const dir=mkdtempSync(join(tmpdir(),"tv-test-"));
  const listener=createServer();await new Promise(r=>listener.listen(0,"127.0.0.1",r));const port=listener.address().port;await new Promise(r=>listener.close(r));
  const base="http://127.0.0.1:"+port;let child,cookie="",output="";
  async function start(){
    output="";child=spawn(process.execPath,["server/server.mjs"],{env:{...process.env,PORT:String(port),DATA_DIR:dir},stdio:["ignore","pipe","pipe"]});child.stdout.on("data",x=>output+=x.toString());child.stderr.on("data",x=>output+=x.toString());
    for(let i=0;i<100;i++){try{if((await fetch(base+"/api/healthz")).ok)return;}catch{}await new Promise(r=>setTimeout(r,40));}throw new Error(output);
  }
  async function stop(){if(child?.exitCode===null){child.kill("SIGTERM");await new Promise(r=>child.once("exit",r));}}
  t.after(async()=>{await stop();rmSync(dir,{recursive:true,force:true});});
  await start();
  async function request(p,method="GET",data,expected=200,options={}){
    const headers={Origin:base,...(cookie?{Cookie:cookie}:{}),...options.headers};
    let body;
    if(data instanceof Buffer){body=data;}else if(data!==undefined){headers["Content-Type"]="application/json";body=JSON.stringify(data);}
    const r=await fetch(base+"/api"+p,{method,headers,body});
    if(r.status!==expected)throw new Error(p+" expected "+expected+" got "+r.status+" "+await r.text());
    const set=r.headers.get("set-cookie");if(set)cookie=set.split(";")[0];
    return r.headers.get("content-type")?.includes("json")?r.json():Buffer.from(await r.arrayBuffer());
  }
  assert.equal((await request("/site")).cabins.length,9);
  assert.equal((await request("/auth/session")).needsSetup,true);
  await request("/admin/site","GET",undefined,401);
  await request("/admin/visual","PUT",{sections:{},cabins:[],activities:[]},401);
  await request("/admin/bookings","GET",undefined,401);
  await request("/auth/setup","POST",{code:"wrong",email:"owner@example.com",password:"long-unique-password"},403);
  const code=output.match(/engångskod för att skapa ett konto:\s*([\w-]+)/)?.[1];assert.ok(code);
  await request("/auth/setup","POST",{code,email:"owner@example.com",password:"long-unique-password"});
  assert.equal((await request("/auth/session")).authenticated,true);
  await request("/auth/setup","POST",{code,email:"owner@example.com",password:"long-unique-password"},409);
  const s=await request("/admin/site");assert.equal(s.cabins.every(c=>!c.onlineBooking),true);
  const algen={...s.cabins.find(c=>c.slug==="algen"),onlineBooking:true,description:"Ny text",prices:[{label:"Vinter",amount:"4 500 kr",unit:"vecka",note:"v. 8"}]};
  await request("/admin/cabins/algen","PUT",algen);
  await request("/admin/content","PUT",{texts:{"Startsida:test":"Ny text"},otherPrices:[{label:"Linne",amount:"200 kr",unit:"person",note:""}]});
  await request("/admin/content","PUT",{texts:{"x":"x"}} ,403,{headers:{Origin:"https://another.example"}});
  const published=await request("/site");assert.equal(published.cabins.find(c=>c.slug==="algen").prices[0].amount,"4 500 kr");assert.equal(published.texts["Startsida:test"],"Ny text");
  assert.deepEqual(published.skiResorts.map(r=>[r.name,r.minutes,r.kilometers]),[["Tänndalsvallen",0,0],["Tänndalen",9,6.4],["Funäsdalsberget",20,15.3],["Ramundberget",42,37.8]]);
  const oldSite=await request("/admin/site");
  const newResorts=[...oldSite.skiResorts,{id:"ny-skidort",name:"Testskidort",minutes:12,kilometers:10,lat:62.6,lon:12.4}];
  const before=oldSite.cabins.find(c=>c.slug==="algen");
  const visualChange={sections:{skiResorts:{before:oldSite.skiResorts,after:newResorts},texts:{before:oldSite.texts,after:{...oldSite.texts,"Startsida:rubrik":"Visuell rubrik"}}},cabins:[{slug:"algen",before,after:{...before,longDescription:"Visuell beskrivning"}}],activities:[]};
  const visualPublished=await request("/admin/visual","PUT",visualChange);
  assert.equal(visualPublished.skiResorts.length,5);
  assert.equal(visualPublished.texts["Startsida:rubrik"],"Visuell rubrik");
  assert.equal(visualPublished.cabins.find(c=>c.slug==="algen").longDescription,"Visuell beskrivning");
  await request("/admin/visual","PUT",visualChange,409); // a stale editor may not overwrite newer changes
  await request("/admin/visual","PUT",{sections:{texts:{before:visualPublished.texts,after:{broken:"must not publish"}},skiResorts:{before:newResorts,after:[{...newResorts[0],lat:100}]}},cabins:[],activities:[]},400);
  const stillPublished=await request("/site");
  assert.deepEqual(stillPublished.texts,visualPublished.texts);assert.deepEqual(stillPublished.skiResorts,newResorts);
  const guest={cabin_slug:"algen",guest_name:"Test Guest",email:"guest@example.com",phone:"123",message:"test",check_in:"2099-01-03",check_out:"2099-01-10",status:"confirmed",notes:"should not publish",price:"100"};
  await request("/bookings","POST",guest,201);
  let rows=await request("/admin/bookings");assert.equal(rows[0].status,"pending");assert.equal(rows[0].notes,"");assert.equal(rows[0].price,"");
  await request("/admin/bookings/"+rows[0].id,"PUT",{...rows[0],status:"confirmed"});
  const dates=await request("/availability?cabin=algen&from=2099-01-01&to=2099-02-01");
  assert.deepEqual(dates,[{check_in:guest.check_in,check_out:guest.check_out}]);
  await request("/bookings","POST",guest,409);
  await request("/bookings","POST",{...guest,check_in:"2099-01-10",check_out:"2099-01-12"},201);
  const manual={...guest,cabin_slug:"hamrastugan",status:"blocked"};
  await request("/admin/bookings","POST",manual,201);
  await request("/admin/bookings","POST",{...manual,cabin_slug:"lillhamra"},409);
  const img=readFileSync("public/originalbilder/algen-1.jpg");
  const uploaded=await request("/admin/upload","POST",img,201,{headers:{"Content-Type":"image/jpeg"}});
  assert.deepEqual(await request(uploaded.url.replace("/api","")),img);
  await request("/admin/upload","POST",Buffer.from("<html>bad</html>"),400,{headers:{"Content-Type":"image/jpeg"}});
  const snapshot=await request("/admin/backup");assert.equal(snapshot.subarray(0,15).toString(),"SQLite format 3");
  const snapshotFile=join(dir,"backup.sqlite");writeFileSync(snapshotFile,snapshot);const check=new DatabaseSync(snapshotFile);
  assert.equal(check.prepare("SELECT count(*) AS n FROM bookings").get().n,3);assert.equal(check.prepare("SELECT count(*) AS n FROM media").get().n,1);check.close();
  await request("/auth/logout","POST",{});
  await request("/admin/bookings","GET",undefined,401);
  await request("/auth/login","POST",{email:"owner@example.com",password:"wrong"},401);
  await stop();await start();
  assert.equal((await request("/auth/session")).needsSetup,false);
  await request("/auth/login","POST",{email:"owner@example.com",password:"long-unique-password"});
  assert.equal((await request("/admin/bookings")).length,3);
  assert.equal((await request("/site")).cabins.find(c=>c.slug==="algen").description,"Ny text");
  assert.equal((await request("/site")).skiResorts.length,5);
  await request("/admin/account","PUT",{email:"owner@example.com",currentPassword:"long-unique-password",password:"new-long-unique-password"});
  await request("/auth/logout","POST",{});
  await request("/auth/login","POST",{email:"owner@example.com",password:"new-long-unique-password"});
  assert.equal((await request("/admin/bookings")).length,3);
});
