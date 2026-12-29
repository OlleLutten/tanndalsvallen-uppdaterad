import type {SkiResort} from "@/data/ski-resorts";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Plus,Trash2} from "lucide-react";
export function ResortEditor({resorts,onChange}:{resorts:SkiResort[];onChange:(r:SkiResort[])=>void}){
 function update(i:number,k:keyof SkiResort,v:string|number){onChange(resorts.map((x,j)=>i===j?{...x,[k]:v}:x));}
 return <div className="space-y-4">
  <p className="text-xs text-muted-foreground">Första platsen är stugbyn. Ange bilens uppskattade restid och köravstånd från denna, samt kartans koordinater i decimalgrader. Kartan uppdateras direkt.</p>
  {resorts.map((r,i)=><div className="rounded-xl border bg-card p-3 space-y-3" key={r.id}>
   <div className="flex items-center justify-between"><span className="text-xs font-semibold text-muted-foreground">{i===0?"Utgångspunkt":"Skidort "+i}</span>{i>0&&<Button type="button" size="icon" variant="ghost" aria-label={"Ta bort "+r.name} onClick={()=>onChange(resorts.filter((_,j)=>i!==j))}><Trash2 className="h-4 w-4"/></Button>}</div>
   <label className="block text-xs font-medium">Namn<Input value={r.name} onChange={e=>update(i,"name",e.target.value)}/></label>
   <div className="grid grid-cols-2 gap-2">
    {(["minutes","kilometers","lat","lon"] as const).map((k,j)=><label className="text-xs font-medium" key={k}>{["Restid (min)","Köravstånd (km)","Latitud","Longitud"][j]}<Input type="number" step={k==="minutes"?"1":"any"} disabled={i===0&&j<2} value={Number.isFinite(r[k])?r[k]:""} onChange={e=>update(i,k,e.target.value===""?NaN:Number(e.target.value))}/></label>)}
   </div>
  </div>)}
  <Button type="button" variant="outline" className="w-full" disabled={resorts.length>=40} onClick={()=>onChange([...resorts,{id:"ort-"+(crypto.randomUUID?.().replace(/-/g,"").slice(0,12)||Date.now().toString(36)+Math.random().toString(36).slice(2,7)),name:"Ny skidort",minutes:0,kilometers:0,lat:resorts[0]?.lat||62.54,lon:resorts[0]?.lon||12.31}])}><Plus className="h-4 w-4 mr-2"/> Lägg till skidort</Button>
 </div>;
}
