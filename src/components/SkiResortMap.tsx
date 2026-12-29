import {useEffect,useMemo,useRef,useState} from "react";
import {ArrowUpRight,Car,Clock,LocateFixed,MapPin,Minus,MountainSnow,Plus} from "lucide-react";
import {useSite,useText} from "@/hooks/useSite";
import {project,fitMap,visibleTiles,worldSize,type Point} from "@/lib/map-projection";
import {useVisualMode} from "@/components/visual/VisualBindings";
const distance=(n:number)=>n.toLocaleString("sv-SE",{maximumFractionDigits:2});
export default function SkiResortMap(){
 const {skiResorts}=useSite(),t=useText("Skidortskarta");
 const visual=useVisualMode(),mapRef=useRef<HTMLDivElement>(null),sectionRef=useRef<HTMLElement>(null);
 const [size,setSize]=useState({width:720,height:460}),[seen,setSeen]=useState(false),[selected,setSelected]=useState(skiResorts[0]?.id),[failed,setFailed]=useState(new Set<string>());
 const points=useMemo(()=>skiResorts.filter(r=>Number.isFinite(r.lat)&&Number.isFinite(r.lon)&&Number.isFinite(r.minutes)&&Number.isFinite(r.kilometers)).map(r=>({...r,point:project(r.lat,r.lon)})),[skiResorts]);
 const pointKey=points.map(p=>p.lat+":"+p.lon).join("|");
 const [view,setView]=useState(()=>fitMap(points.length?points.map(p=>p.point):[project(62.54,12.31)],720,460));
 const drag=useRef<{x:number;y:number;center:Point;id:number}|null>(null);
 useEffect(()=>{
  const el=mapRef.current;if(!el)return;
  if(typeof ResizeObserver==="undefined")return;
  const obs=new ResizeObserver(([entry])=>{if(entry.contentRect.width>0&&entry.contentRect.height>0)setSize({width:entry.contentRect.width,height:entry.contentRect.height});});obs.observe(el);return()=>obs.disconnect();
 },[]);
 useEffect(()=>{
  if(!sectionRef.current)return;
  if(typeof IntersectionObserver==="undefined"){setSeen(true);return;}
  const io=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setSeen(true);io.disconnect();}}, {threshold:0});io.observe(sectionRef.current);return()=>io.disconnect();
 },[]);
 function fit(){if(points.length)setView(fitMap(points.map(p=>p.point),size.width,size.height));}
 useEffect(()=>{fit();},[size.width,size.height,pointKey]);
 const tileList=useMemo(()=>visibleTiles(view.center,view.zoom,size.width,size.height),[view,size]);
 const resort=points.find(p=>p.id===selected)||points[0],origin=points[0];
 function choose(id:string){setSelected(id);const p=points.find(x=>x.id===id);if(!p)return;const w=worldSize(view.zoom);if(Math.abs((p.point.x-view.center.x)*w)>size.width/2-52||Math.abs((p.point.y-view.center.y)*w)>size.height/2-52)setView(v=>({...v,center:p.point}));}
 const adjust=(delta:number)=>setView(v=>({...v,zoom:Math.min(17,Math.max(3,v.zoom+delta))}));
 const route=resort&&origin?(resort.id===origin.id?"https://www.google.com/maps/search/?api=1&query="+origin.lat+","+origin.lon:"https://www.google.com/maps/dir/?api=1&origin="+origin.lat+","+origin.lon+"&destination="+resort.lat+","+resort.lon+"&travelmode=driving"):"";
 if(!origin)return null;
 return <section ref={sectionRef} className="container mx-auto px-6 py-16 md:py-20" aria-labelledby="skidorter-heading">
  <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
   <div><p className="text-sm font-semibold text-accent uppercase tracking-widest flex items-center gap-2 mb-3"><MountainSnow className="w-5 h-5"/>{t.edit("Skidåkning i Funäsfjällen")}</p><h2 id="skidorter-heading" className="font-heading text-3xl md:text-4xl font-bold">{t.edit("Fjällen på nära håll")}</h2><p className="text-muted-foreground mt-3 max-w-2xl">{t.edit("Bo på Tänndalsvallen och upptäck områdets skidorter. Här ser du hur långt du har till backarna med bil.")}</p></div>
   {visual.active&&<button type="button" className="rounded-lg border bg-card px-4 py-2 text-sm font-medium" onClick={()=>visual.select({kind:"resorts",label:"Skidorter och bilavstånd"})}>+ Redigera skidorter</button>}
  </div>
  <div className="grid lg:grid-cols-[minmax(0,1.65fr)_minmax(290px,1fr)] overflow-hidden rounded-3xl border bg-card shadow-sm">
   <div ref={mapRef} role="region" aria-label="Karta över skidorterna" className="relative min-h-[350px] sm:min-h-[450px] lg:min-h-[510px] isolate overflow-hidden bg-[#e6ede7] cursor-grab active:cursor-grabbing"
    style={{touchAction:"none",backgroundImage:"linear-gradient(90deg,rgba(57,85,69,.09) 1px,transparent 1px),linear-gradient(rgba(57,85,69,.09) 1px,transparent 1px)",backgroundSize:"48px 48px"}}
    onPointerDown={e=>{if((e.target as Element).closest("button,a,[data-visual-ref]"))return;drag.current={x:e.clientX,y:e.clientY,center:view.center,id:e.pointerId};e.currentTarget.setPointerCapture?.(e.pointerId);}}
    onPointerMove={e=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;const w=worldSize(view.zoom);setView(v=>({...v,center:{x:d.center.x-(e.clientX-d.x)/w,y:Math.max(.0001,Math.min(.9999,d.center.y-(e.clientY-d.y)/w))}}));}}
    onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}}>
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none opacity-90" style={{filter:"saturate(.64) contrast(.96)"}}>
     {seen&&tileList.map(tile=><img key={tile.id} src={`https://tile.openstreetmap.org/${view.zoom}/${tile.x}/${tile.y}.png`} alt="" draggable={false} referrerPolicy="strict-origin-when-cross-origin" width="256" height="256" style={{position:"absolute",left:tile.left,top:tile.top,width:256,height:256,visibility:failed.has(tile.id)?"hidden":"visible",maxWidth:"none"}} onError={()=>setFailed(s=>new Set(s).add(tile.id))} onLoad={()=>setFailed(s=>{if(!s.has(tile.id))return s;const next=new Set(s);next.delete(tile.id);return next;})}/>)}
    </div>
    <div className="absolute top-3 left-3 bg-card/95 backdrop-blur rounded-xl shadow-sm border px-3 py-2 text-xs font-medium flex items-center gap-2"><span className="rounded-full bg-primary w-2 h-2"/>{t.edit("Ditt boende som utgångspunkt")}</div>
    <div className="absolute top-3 right-3 z-20 flex flex-col gap-1">
     <div className="rounded-xl border bg-card shadow-sm overflow-hidden flex flex-col divide-y"><button type="button" aria-label="Zooma in" disabled={view.zoom>=17} onClick={()=>adjust(1)} className="p-3 hover:bg-secondary"><Plus className="h-4 w-4"/></button><button type="button" aria-label="Zooma ut" disabled={view.zoom<=3} onClick={()=>adjust(-1)} className="p-3 hover:bg-secondary"><Minus className="h-4 w-4"/></button></div>
     <button type="button" aria-label="Visa alla skidorter" onClick={fit} className="p-3 rounded-xl bg-card border shadow-sm hover:bg-secondary"><LocateFixed className="h-4 w-4"/></button>
    </div>
    {points.map((r,i)=>{
     const w=worldSize(view.zoom),x=(r.point.x-view.center.x)*w+size.width/2,y=(r.point.y-view.center.y)*w+size.height/2;
     if(x < -25||y < -25||x > size.width+25||y>size.height+25)return null;
     const active=r.id===resort.id;
     return <button type="button" key={r.id} aria-label={r.name+", "+r.minutes+" min, "+distance(r.kilometers)+" km"} aria-pressed={active} onClick={()=>choose(r.id)} style={{left:x,top:y,zIndex:active?12:5}} className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
      <span className={`absolute bottom-full mb-1 px-2.5 py-1 rounded-lg shadow-sm whitespace-nowrap text-[11px] sm:text-xs font-semibold border ${active||i===0?"bg-primary text-primary-foreground border-primary":"bg-card/95 text-foreground"} ${active?"":"max-sm:hidden"}`}>{r.name}</span>
      <span className={`h-10 w-10 rounded-full flex items-center justify-center shadow-md border-[3px] border-white transition-transform group-hover:scale-110 ${i===0?"bg-primary text-primary-foreground":active?"bg-accent text-accent-foreground":"bg-card text-primary"}`}>{i===0?<MapPin className="h-5 w-5"/>:<MountainSnow className="h-5 w-5"/>}</span>
     </button>;
    })}
    {seen&&tileList.length>0&&tileList.filter(v=>failed.has(v.id)).length===tileList.length&&<div className="absolute bottom-8 left-3 rounded-md bg-card/95 p-2 text-xs max-w-[70%]">{t.edit("Kartbakgrunden kunde inte läsas in. Skidorternas positioner visas ändå.")}</div>}
    <div className="absolute bottom-0 right-0 bg-white/90 text-[10px] text-slate-700 px-2 py-1 z-20"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a></div>
   </div>
   <div className="p-5 sm:p-7 flex flex-col gap-5">
    <div><h3 className="font-heading text-xl font-semibold">{t.edit("Skidorter från Tänndalsvallen")}</h3><p className="text-xs text-muted-foreground mt-1 flex gap-1.5 items-center"><Car className="h-4 w-4"/>{t.edit("Ungefärlig restid med bil")}</p></div>
    <div className="space-y-2 flex-1 max-h-[450px] overflow-y-auto pr-1">{points.map((r,i)=><button type="button" key={r.id} aria-pressed={r.id===resort.id} onClick={()=>choose(r.id)} className={`w-full rounded-xl border p-3.5 text-left flex items-center gap-3 transition-colors ${r.id===resort.id?"border-primary bg-secondary shadow-sm":"hover:bg-secondary/50 border-border"}`}>
      <span className={`rounded-lg w-10 h-10 shrink-0 flex items-center justify-center ${i===0?"bg-primary text-primary-foreground":"bg-secondary text-primary"}`}>{i===0?<MapPin className="h-5 w-5"/>:<MountainSnow className="h-5 w-5"/>}</span>
      <span className="min-w-0 flex-1"><span className="block font-semibold text-sm">{r.name}</span><span className="block text-xs text-muted-foreground mt-0.5">{i===0?t("Här bor du")+" · 0 km":distance(r.kilometers)+" km"}</span></span>
      <span className="shrink-0 flex items-center gap-1.5 font-semibold text-sm text-primary"><Clock className="h-4 w-4"/>{r.minutes} min</span>
    </button>)}</div>
    <a className="rounded-xl border border-primary text-primary text-sm font-semibold px-4 py-3 inline-flex justify-center items-center gap-2 hover:bg-secondary" href={route} target="_blank" rel="noreferrer">{resort.id===origin.id?t.edit("Visa läget på kartan"):t.edit("Visa vägbeskrivning")}<ArrowUpRight className="w-4 h-4"/></a>
    <p className="text-xs text-muted-foreground leading-relaxed">{t.edit("Restider och köravstånd är uppskattningar. Väder och vägförhållanden påverkar restiden.")}</p>
   </div>
  </div>
 </section>;
}
