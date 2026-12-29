import http from "node:http";
import { isDeepStrictEqual } from "node:util";
import { DatabaseSync, backup } from "node:sqlite";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { readFileSync, mkdirSync, mkdtempSync, rmSync, createReadStream } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const dir=process.env.DATA_DIR || "/data";
mkdirSync(dir,{recursive:true,mode:0o700});
const db=new DatabaseSync(join(dir,"tanndalsvallen.sqlite"));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS site (id INTEGER PRIMARY KEY CHECK(id=1), doc TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS admin (id INTEGER PRIMARY KEY CHECK(id=1), email TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS bookings (id TEXT PRIMARY KEY, cabin_slug TEXT NOT NULL, cabin_name TEXT NOT NULL, guest_name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, message TEXT NOT NULL, notes TEXT NOT NULL, check_in TEXT NOT NULL, check_out TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('pending','confirmed','cancelled','blocked')), price TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS stays ON bookings(cabin_slug,status,check_in,check_out);
CREATE TABLE IF NOT EXISTS media (id TEXT PRIMARY KEY, mime TEXT NOT NULL, bytes BLOB NOT NULL);
`);
const seed=JSON.parse(readFileSync(new URL("./seed.json",import.meta.url),"utf8"));
db.prepare("INSERT OR IGNORE INTO site (id,doc) VALUES (1,?)").run(JSON.stringify(seed));
const getSite=()=>({...seed,...JSON.parse(db.prepare("SELECT doc FROM site WHERE id=1").get().doc)});
const saveSite=s=>db.prepare("UPDATE site SET doc=? WHERE id=1").run(JSON.stringify(s));
const getAdmin=()=>db.prepare("SELECT * FROM admin WHERE id=1").get();
const hash=v=>createHash("sha256").update(v).digest("hex");
const fail=(status,message)=>{throw Object.assign(new Error(message),{status});};
const assert=(ok,message="Ogiltiga uppgifter.")=>{if(!ok)fail(400,message);};
const string=(v,max=10000)=>{assert(typeof v==="string"&&v.length<=max);return v;};
const nonempty=(v,max=300)=>{const s=string(v,max).trim();assert(s.length>0,"Fyll i obligatoriska uppgifter.");return s;};
const array=(v,max=100)=>{assert(Array.isArray(v)&&v.length<=max);return v;};
const strings=v=>array(v).map(x=>string(x));
const obj=v=>{assert(v&&typeof v==="object"&&!Array.isArray(v));return v;};
const mail=v=>{v=nonempty(v,254).toLowerCase();assert(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),"Ange en giltig e-postadress.");return v;};
const password=v=>{v=string(v,256);assert(v.length>=12,"Lösenordet måste innehålla minst 12 tecken.");return v;};
const key=(p,s)=>scryptSync(p,s,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
function changeAdmin(email,pw){
  const salt=randomBytes(16).toString("hex");
  db.prepare("INSERT INTO admin VALUES(1,?,?,?) ON CONFLICT(id) DO UPDATE SET email=excluded.email,salt=excluded.salt,hash=excluded.hash").run(email,salt,key(pw,salt).toString("hex"));
  db.exec("DELETE FROM sessions");
}
let setupCode;
if(!getAdmin()){
  setupCode=randomBytes(24).toString("base64url");
  console.log("Första installationen: öppna /admin och använd denna engångskod för att skapa ett konto:\n"+setupCode);
}
const cookies=req=>Object.fromEntries((req.headers.cookie||"").split(";").map(x=>x.trim().split("=")).filter(x=>x.length===2));
function authorized(req){const token=cookies(req).tv_session;if(!token||!/^[a-f0-9]{64}$/.test(token))return false;return !!db.prepare("SELECT 1 FROM sessions WHERE token=? AND expires>?").get(hash(token),Date.now());}
function sessionCookie(req,res,token,maxAge){
  const secure=process.env.COOKIE_SECURE==="true"||req.headers["x-forwarded-proto"]==="https";
  res.setHeader("Set-Cookie",`tv_session=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure?"; Secure":""}`);
}
function login(req,res){
  const token=randomBytes(32).toString("hex"), seconds=12*3600;
  db.exec("DELETE FROM sessions WHERE expires < "+Date.now());
  db.prepare("INSERT INTO sessions VALUES (?,?)").run(hash(token),Date.now()+seconds*1000);
  sessionCookie(req,res,token,seconds);
}
const rate=new Map();
function limit(req,name,max,windowMs) {
  // Reverse proxy replaces this header; direct API is not published.
  const ip=(req.headers["x-client-ip"]||req.socket.remoteAddress||"").toString().slice(0,128);
  const k=name+":"+ip, now=Date.now();
  if(rate.size>10000)for(const [x,v] of rate)if(v.until<=now)rate.delete(x);
  if(rate.size>20000)fail(429,"För många försök. Vänta en stund.");
  let bucket=rate.get(k);
  if(!bucket||bucket.until<=now){bucket={count:0,until:now+windowMs};rate.set(k,bucket);}
  if(++bucket.count>max)fail(429,"För många försök. Vänta en stund.");
}
async function body(req,max=1024*1024){
  const chunks=[];let n=0;
  for await(const part of req){n+=part.length;if(n>max)fail(413,"Filen eller uppgifterna är för stora.");chunks.push(part);}
  return Buffer.concat(chunks);
}
async function json(req){
  assert((req.headers["content-type"]||"").split(";")[0]==="application/json","JSON krävs.");
  try{return obj(JSON.parse((await body(req)).toString("utf8")));}catch(e){if(e.status)throw e;fail(400,"Ogiltig JSON.");}
}
function send(res,data,status=200){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});res.end(JSON.stringify(data));}
function link(v,allowEmpty=false){
  v=string(v,2048);
  if(allowEmpty&&v==="")return v;
  assert(/^\/(originalbilder|planritningar|api\/media)\/[a-zA-Z0-9_.-]+$/.test(v)||/^https:\/\//i.test(v),"Ange en HTTPS-adress eller en uppladdad fil.");
  return v;
}
const fileRef=(v,empty=false)=>{v=link(v,empty);assert(!v||v.startsWith("/"),"Ladda upp filen till webbplatsen.");return v;};
function prices(v){return array(v,100).map(p=>({label:nonempty(p.label,200),amount:nonempty(p.amount,100),unit:string(p.unit,100),note:string(p.note,1000)}));}
function cabin(v){
  v=obj(v);const slug=nonempty(v.slug,80);
  assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug),"Använd små bokstäver a–z, siffror och bindestreck i webbadressen.");
  const images=array(v.images,50).map(i=>fileRef(i));assert(images.length>0,"Lägg till minst en bild.");
  assert(Number.isInteger(v.beds)&&v.beds>=1&&v.beds<=1000);
  assert(["stuga","lägenhet"].includes(v.kind));
  return {slug,name:nonempty(v.name),description:string(v.description),longDescription:string(v.longDescription),beds:v.beds,bedLabel:nonempty(v.bedLabel),kind:v.kind,
    amenities:strings(v.amenities),details:array(v.details).map(x=>({label:nonempty(x.label),value:string(x.value)})),extras:strings(v.extras),images,image:images[0],plan:fileRef(v.plan,true),
    onlineBooking:v.onlineBooking===true,hidden:v.hidden===true,prices:prices(v.prices||[])};
}
function activity(v){
  assert(["Vinter","Sommar & höst","Året runt"].includes(v.season));
  assert(typeof v.slug==="string"&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.slug));
  return {slug:v.slug,title:nonempty(v.title),intro:string(v.intro),season:v.season,image:fileRef(v.image),imageAlt:string(v.imageAlt,500),
    sections:array(v.sections,50).map(x=>({heading:nonempty(x.heading),text:string(x.text)})),
    resources:array(v.resources||[],50).map(x=>({label:nonempty(x.label),href:link(x.href)}))};
}
function validateResorts(value){
  const resorts=array(value,40).map(r=>{
    r=obj(r);const id=nonempty(r.id,100),name=nonempty(r.name,150);
    assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id),"Ogiltigt id för skidort.");
    assert(Number.isInteger(r.minutes)&&r.minutes>=0&&r.minutes<=10080,"Ange en giltig restid i hela minuter.");
    assert(typeof r.kilometers==="number"&&Number.isFinite(r.kilometers)&&r.kilometers>=0&&r.kilometers<=20000,"Ange ett giltigt köravstånd.");
    assert(typeof r.lat==="number"&&Number.isFinite(r.lat)&&Math.abs(r.lat)<=85&&typeof r.lon==="number"&&Number.isFinite(r.lon)&&Math.abs(r.lon)<=180,"Kontrollera kartans koordinater.");
    return {id,name,minutes:r.minutes,kilometers:r.kilometers,lat:r.lat,lon:r.lon};
  });
  assert(resorts.length>0&&resorts[0].id==="tanndalsvallen"&&resorts[0].minutes===0&&resorts[0].kilometers===0,"Tänndalsvallen måste vara första platsen med 0 min och 0 km.");
  assert(new Set(resorts.map(r=>r.id)).size===resorts.length,"Dubbla skidorter.");
  return resorts;
}
function applyContent(s,v){
  if(v.texts!==undefined){const t=obj(v.texts);assert(Object.keys(t).length<=1000);s.texts=Object.fromEntries(Object.entries(t).map(([k,val])=>[string(k,2000),string(val,10000)]));}
  if(v.contact!==undefined){const c=obj(v.contact),phone=nonempty(c.phone,80);assert(/^[+\d\s()-]+$/.test(phone),"Ange ett telefonnummer.");const digits=phone.replace(/[^\d+]/g,"");s.contact={name:nonempty(c.name),phone,tel:"tel:"+(digits.startsWith("0")?"+46"+digits.slice(1):digits),address:nonempty(c.address,500),map:link(c.map)};}
  if(v.heroImage!==undefined)s.heroImage=fileRef(v.heroImage);
  if(v.photos!==undefined){const photos=obj(v.photos);assert(Object.keys(photos).length<=100);s.photos=Object.fromEntries(Object.entries(photos).map(([k,val])=>[string(k,100),fileRef(val)]));}
  if(v.otherPrices!==undefined)s.otherPrices=prices(v.otherPrices);
  if(v.usefulLinks!==undefined)s.usefulLinks=Object.fromEntries(Object.keys(seed.usefulLinks).map(k=>[k,link(v.usefulLinks[k])]));
  if(v.skiResorts!==undefined)s.skiResorts=validateResorts(v.skiResorts);

}
function saveVisual(v){
  const sections=obj(v.sections),allowed=["texts","photos","heroImage","contact","usefulLinks","otherPrices","skiResorts"];
  assert(Object.keys(sections).every(k=>allowed.includes(k)),"Ogiltigt innehållsfält.");
  const conflict=()=>fail(409,"Innehållet har ändrats från en annan redigering. Dina ändringar är inte publicerade. Kopiera det du vill behålla och öppna redigeringsläget på nytt.");
  db.exec("BEGIN IMMEDIATE");
  try{
    const s=getSite(),patch={};
    for(const [k,change] of Object.entries(sections)){
      obj(change);assert(Object.hasOwn(change,"before")&&Object.hasOwn(change,"after"));
      if(!isDeepStrictEqual(s[k],change.before))conflict();
      patch[k]=change.after;
    }
    applyContent(s,patch);
    for(const [name,validator] of [["cabins",cabin],["activities",activity]]){
      const changes=array(v[name],100);
      assert(new Set(changes.map(c=>c.slug)).size===changes.length,"Dubbla ändringar.");
      for(const change of changes){
        obj(change);const i=s[name].findIndex(x=>x.slug===change.slug);
        if(i<0||!isDeepStrictEqual(s[name][i],change.before))conflict();
        const updated=validator(change.after);assert(updated.slug===change.slug,"Webbadressen får inte ändras här.");
        s[name][i]=updated;
      }
    }
    saveSite(s);db.exec("COMMIT");
    return {...s,cabins:s.cabins.filter(x=>!x.hidden)};
  }catch(e){db.exec("ROLLBACK");throw e;}
}
function date(v){assert(typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v+"T00:00:00Z").toISOString().slice(0,10)===v,"Ogiltigt datum.");return v;}
const today=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Stockholm",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
function related(slug){
  if(["lillhamra","hamrastugan"].includes(slug))return ["lillhamra","hamrastugan"];
  if(["storstugan","skoterstugan"].includes(slug))return ["storstugan","skoterstugan"];
  return [slug];
}
function occupied(slug,from,to,exclude=""){
  const slugs=related(slug);
  return db.prepare(`SELECT check_in,check_out FROM bookings WHERE cabin_slug IN (${slugs.map(()=>"?").join(",")}) AND status IN ('confirmed','blocked') AND check_in<? AND check_out>? AND id<>? ORDER BY check_in`).all(...slugs,to,from,exclude);
}
function booking(v,isAdmin=false,id){
  const c=getSite().cabins.find(x=>x.slug===v.cabin_slug);assert(c&& (isAdmin||(!c.hidden&&c.onlineBooking)),"Boendet kan inte bokas online.");
  const from=date(v.check_in),to=date(v.check_out);assert(from<to,"Utcheckningen måste infalla efter incheckningen.");
  if(!isAdmin)assert(from>=today(),"Ange datum från idag och framåt.");
  const status=isAdmin?v.status:"pending";
  assert(["pending","confirmed","cancelled","blocked"].includes(status));
  const result={id:id||randomUUID(),cabin_slug:c.slug,cabin_name:c.name,guest_name:status==="blocked"?string(v.guest_name||"Blockerad",200):nonempty(v.guest_name,200),
    email:isAdmin?string(v.email||"",254):mail(v.email),phone:string(v.phone||"",100),message:string(v.message||"",4000),
    notes:isAdmin?string(v.notes||"",8000):"",check_in:from,check_out:to,status,price:isAdmin?string(v.price||"",100):"",created_at:new Date().toISOString()};
  if(!isAdmin||["confirmed","blocked"].includes(status))if(occupied(c.slug,from,to,id).length)fail(409,"Datumen överlappar en bekräftad bokning eller blockering.");
  return result;
}
const bookingFields=["id","cabin_slug","cabin_name","guest_name","email","phone","message","notes","check_in","check_out","status","price","created_at"];
function saveBooking(v,isAdmin,id){
  db.exec("BEGIN IMMEDIATE");
  try{
    const old=id?db.prepare("SELECT * FROM bookings WHERE id=?").get(id):null;
    if(id&&!old)fail(404,"Bokningen finns inte.");
    const b=booking(v,isAdmin,id);if(old)b.created_at=old.created_at;
    db.prepare(`INSERT INTO bookings(${bookingFields.join(",")}) VALUES(${bookingFields.map(()=>"?").join(",")}) ON CONFLICT(id) DO UPDATE SET ${bookingFields.slice(1).map(k=>k+"=excluded."+k).join(",")}`).run(...bookingFields.map(k=>b[k]));
    db.exec("COMMIT");return b;
  }catch(e){db.exec("ROLLBACK");throw e;}
}
function mediaType(buf,mime){if(mime==="image/jpeg"&&buf[0]===255&&buf[1]===216&&buf[2]===255)return "jpg";
  if(mime==="image/png"&&buf.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return "png";
  if(mime==="image/webp"&&buf.subarray(0,4).toString()==="RIFF"&&buf.subarray(8,12).toString()==="WEBP")return "webp";
  if(mime==="application/pdf"&&buf.subarray(0,5).toString()==="%PDF-")return "pdf";
  fail(400,"Tillåtna filer: JPEG, PNG, WebP och PDF.");}
const server=http.createServer(async(req,res)=>{
  try{
    const u=new URL(req.url,"http://internal"),p=u.pathname.replace(/^\/api(?=\/)/,""),m=req.method;
    if(!["GET","HEAD"].includes(m)){
      const origin=req.headers.origin;
      let same=false;try{same=!!origin&&new URL(origin).host===req.headers.host&&["http:","https:"].includes(new URL(origin).protocol);}catch{}
      if(!same)fail(403,"Förfrågan måste komma från samma webbplats.");
    }
    if(p==="/healthz"&&m==="GET"){db.prepare("SELECT 1").get();return send(res,{ok:true});}
    if(p==="/site"&&m==="GET"){const s=getSite();return send(res,{...s,cabins:s.cabins.filter(x=>!x.hidden)});}
    if(p==="/auth/session"&&m==="GET")return send(res,{authenticated:authorized(req),needsSetup:!getAdmin(),email:authorized(req)?getAdmin()?.email:undefined});
    if(p==="/auth/setup"&&m==="POST"){
      limit(req,"auth",8,15*60*1000);const v=await json(req);
      if(getAdmin()||!setupCode)fail(409,"Administratören har redan skapats.");
      if(typeof v.code!=="string"||!timingSafeEqual(Buffer.from(hash(v.code)),Buffer.from(hash(setupCode))))fail(403,"Fel engångskod.");
      changeAdmin(mail(v.email),password(v.password));setupCode=undefined;login(req,res);return send(res,{ok:true});
    }
    if(p==="/auth/login"&&m==="POST"){
      limit(req,"auth",8,15*60*1000);const v=await json(req),a=getAdmin();
      const email=string(v.email,254).trim().toLowerCase(),pw=string(v.password,256);
      const candidate=key(pw,a?.salt||"0000000000000000");
      if(!a||!timingSafeEqual(candidate,Buffer.from(a.hash,"hex"))||email!==a.email)fail(401,"Fel e-post eller lösenord.");
      login(req,res);return send(res,{ok:true});
    }
    if(p==="/auth/logout"&&m==="POST"){const token=cookies(req).tv_session;if(token)db.prepare("DELETE FROM sessions WHERE token=?").run(hash(token));sessionCookie(req,res,"",0);return send(res,{ok:true});}
    if(p==="/availability"&&m==="GET"){
      const slug=u.searchParams.get("cabin"),c=getSite().cabins.find(x=>x.slug===slug&&!x.hidden&&x.onlineBooking);
      if(!c)fail(404,"Tillgänglighet saknas.");
      const from=date(u.searchParams.get("from")),to=date(u.searchParams.get("to"));assert(from<to);
      return send(res,occupied(slug,from,to));
    }
    if(p==="/bookings"&&m==="POST"){limit(req,"booking",10,60*60*1000);const v=await json(req);saveBooking(v,false);return send(res,{ok:true},201);}
    if(/^\/media\/[a-f0-9-]+\.(jpg|png|webp|pdf)$/.test(p)&&["GET","HEAD"].includes(m)){
      const row=db.prepare("SELECT mime,bytes FROM media WHERE id=?").get(p.slice(7));if(!row)fail(404,"Filen finns inte.");
      res.writeHead(200,{"Content-Type":row.mime,"Content-Length":row.bytes.length,"Cache-Control":"public,max-age=31536000,immutable","X-Content-Type-Options":"nosniff","Content-Security-Policy":"sandbox; default-src 'none'"});return res.end(m==="HEAD"?undefined:Buffer.from(row.bytes));
    }
    if(!p.startsWith("/admin/"))fail(404,"Sidan finns inte.");
    if(!authorized(req))fail(401,"Logga in igen.");
    if(p==="/admin/site"&&m==="GET")return send(res,getSite());
    if(p==="/admin/cabins"&&m==="POST"){
      const v=cabin(await json(req)),s=getSite();if(s.cabins.some(x=>x.slug===v.slug))fail(409,"Webbadressen används redan.");
      s.cabins.push(v);saveSite(s);return send(res,v,201);
    }
    if(p.startsWith("/admin/cabins/")&&m==="PUT"){
      const slug=p.slice(14),v=cabin(await json(req)),s=getSite(),i=s.cabins.findIndex(x=>x.slug===slug);
      assert(i>=0&&v.slug===slug,"Webbadressen för ett befintligt boende kan inte bytas.");s.cabins[i]=v;saveSite(s);return send(res,v);
    }
    if(p==="/admin/activities"&&m==="PUT"){
      const v=await json(req),s=getSite();s.activities=array(v.activities,100).map(activity);
      assert(new Set(s.activities.map(x=>x.slug)).size===s.activities.length,"Dubbla webbadresser.");saveSite(s);return send(res,{ok:true});
    }
    if(p==="/admin/visual"&&m==="PUT")return send(res,saveVisual(await json(req)));
    if(p==="/admin/content"&&m==="PUT"){
      const v=await json(req),s=getSite();
      applyContent(s,v);
      saveSite(s);return send(res,{ok:true});
    }
    if(p==="/admin/upload"&&m==="POST"){const buf=await body(req,15*1024*1024),mime=req.headers["content-type"];const ext=mediaType(buf,mime),id=randomUUID()+"."+ext;
      db.prepare("INSERT INTO media VALUES (?,?,?)").run(id,mime,buf);return send(res,{url:"/api/media/"+id},201);}
    if(p==="/admin/bookings"){
      if(m==="GET")return send(res,db.prepare("SELECT * FROM bookings ORDER BY created_at DESC").all());
      if(m==="POST")return send(res,saveBooking(await json(req),true),201);
    }
    if(p.startsWith("/admin/bookings/")){
      const id=p.slice(16);
      if(m==="PUT")return send(res,saveBooking(await json(req),true,id));
      if(m==="DELETE"){db.prepare("DELETE FROM bookings WHERE id=?").run(id);return send(res,{ok:true});}
    }
    if(p==="/admin/account"&&m==="PUT"){
      limit(req,"auth",8,15*60*1000);const v=await json(req),a=getAdmin();
      if(!timingSafeEqual(key(string(v.currentPassword,256),a.salt),Buffer.from(a.hash,"hex")))fail(403,"Fel nuvarande lösenord.");
      changeAdmin(mail(v.email),password(v.password));login(req,res);return send(res,{ok:true});
    }
    if(p==="/admin/backup"&&m==="GET"){
      const temp=mkdtempSync(join(tmpdir(),"tv-backup-")),file=join(temp,"tanndalsvallen.sqlite");
      try{await backup(db,file);res.writeHead(200,{"Content-Type":"application/octet-stream","Content-Disposition":'attachment; filename="tanndalsvallen.sqlite"',"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});const stream=createReadStream(file);stream.on("error",()=>res.destroy());res.on("close",()=>{stream.destroy();rmSync(temp,{recursive:true,force:true});});stream.pipe(res);return;}catch(e){rmSync(temp,{recursive:true,force:true});throw e;}
    }
    fail(404,"Sidan finns inte.");
  }catch(e){if(!e.status)console.error("API error",e.message);if(!res.headersSent)send(res,{error:e.status?e.message:"Ett serverfel inträffade."},e.status||500);else res.destroy();}
});
server.requestTimeout=30000;server.headersTimeout=15000;
server.listen(Number(process.env.PORT||3000),"0.0.0.0",()=>console.log("Tänndalsvallen API redo."));
for(const signal of ["SIGTERM","SIGINT"])process.on(signal,()=>server.close(()=>{db.close();process.exit(0);}));
