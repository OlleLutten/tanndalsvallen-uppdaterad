import {useEffect,useState} from "react";
import {api} from "@/lib/api";
import {useRefreshSite} from "@/hooks/useSite";
import type {Site} from "@/data/models";
import type {Activity} from "@/data/activities";
import {Field,MediaField,Panel} from "@/components/AdminFields";
import {Button} from "@/components/ui/button";
import {useToast} from "@/hooks/use-toast";
export default function AdminActivities(){
 const [items,setItems]=useState<Activity[]>([]),[index,setIndex]=useState(-1),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const {toast}=useToast(),refresh=useRefreshSite();
 useEffect(()=>{api<Site>("/admin/site").then(s=>setItems(s.activities)).catch(e=>setError(e.message));},[]);
 const a=items[index];const change=<K extends keyof Activity>(k:K,v:Activity[K])=>setItems(s=>s.map((x,i)=>i===index?{...x,[k]:v}:x));
 async function save(){setBusy(true);try{await api("/admin/activities","PUT",{activities:items});await refresh();toast({title:"Aktiviteterna sparade"});setError("");}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 return <div className="max-w-4xl space-y-5"><h1 className="font-heading text-3xl font-semibold">Aktiviteter</h1>{error&&<p role="alert" className="text-destructive">{error}</p>}<Panel><div className="flex flex-wrap gap-2">{items.map((x,i)=><Button key={x.slug} variant={index===i?"default":"outline"} onClick={()=>setIndex(i)}>{x.title}</Button>)}</div></Panel>
 {a&&<Panel><Field label="Rubrik" value={a.title} onChange={v=>change("title",v)}/><Field label="Ingress" area value={a.intro} onChange={v=>change("intro",v)}/><label className="text-sm">Årstid<select className="block border rounded-md bg-background p-2" value={a.season} onChange={e=>change("season",e.target.value as Activity["season"])}>{["Vinter","Sommar & höst","Året runt"].map(s=><option key={s}>{s}</option>)}</select></label><MediaField label="Aktivitetsbild" value={a.image} onChange={v=>{if(v)change("image",v);}}/><Field label="Bildbeskrivning" value={a.imageAlt} onChange={v=>change("imageAlt",v)}/>
 <h2 className="font-heading text-xl font-semibold">Avsnitt</h2>{a.sections.map((s,i)=><div className="border-t pt-3 space-y-3" key={i}><Field label="Rubrik" value={s.heading} onChange={heading=>change("sections",a.sections.map((x,j)=>i===j?{...x,heading}:x))}/><Field label="Text" area value={s.text} onChange={text=>change("sections",a.sections.map((x,j)=>i===j?{...x,text}:x))}/><Button variant="outline" size="sm" onClick={()=>change("sections",a.sections.filter((_,j)=>i!==j))}>Ta bort avsnitt</Button></div>)}<Button variant="outline" onClick={()=>change("sections",[...a.sections,{heading:"",text:""}])}>+ Avsnitt</Button>
 <h2 className="font-heading text-xl font-semibold">Länkar</h2>{(a.resources||[]).map((r,i)=><div className="border-t pt-3 space-y-3" key={i}><Field label="Länktext" value={r.label} onChange={label=>change("resources",(a.resources||[]).map((x,j)=>i===j?{...x,label}:x))}/><Field label="HTTPS-adress" value={r.href} onChange={href=>change("resources",(a.resources||[]).map((x,j)=>i===j?{...x,href}:x))}/><Button variant="outline" size="sm" onClick={()=>change("resources",(a.resources||[]).filter((_,j)=>i!==j))}>Ta bort länk</Button></div>)}<Button variant="outline" onClick={()=>change("resources",[...(a.resources||[]),{label:"",href:""}])}>+ Länk</Button><div><Button disabled={busy} onClick={save}>Spara och publicera</Button></div></Panel>}</div>;
}
