import {useState,type ReactNode} from "react";
import {Input} from "@/components/ui/input";
import {Textarea} from "@/components/ui/textarea";
import {Button} from "@/components/ui/button";
import {upload} from "@/lib/api";
import {useToast} from "@/hooks/use-toast";
import type {Price} from "@/data/models";
export const Panel=({children}:{children:ReactNode})=><div className="bg-card rounded-xl border p-5 space-y-4">{children}</div>;
export const Field=({label,value,onChange,area=false,type="text",required=false,disabled=false}:{label:string;value:string;onChange:(s:string)=>void;area?:boolean;type?:string;required?:boolean;disabled?:boolean})=><label className="block space-y-1.5 text-sm font-medium"><span>{label}</span>{area?<Textarea rows={Math.min(8,Math.max(3,Math.ceil(value.length/90)))} value={value} onChange={e=>onChange(e.target.value)} required={required}/>:<Input type={type} value={value} onChange={e=>onChange(e.target.value)} required={required} disabled={disabled}/>}</label>;
export function MediaField({label,value,onChange,pdf=false}:{label:string;value:string;onChange:(s:string)=>void;pdf?:boolean}){
 const [busy,setBusy]=useState(false),{toast}=useToast();
 return <div className="space-y-2"><p className="font-medium text-sm">{label}</p>{value&&(pdf?<a className="text-accent underline text-sm" href={value} target="_blank" rel="noreferrer">Öppna PDF</a>:<img src={value} alt={label} className="w-40 h-28 object-cover rounded-lg border"/>)}
 <div className="flex flex-wrap gap-2 items-center"><label className="text-sm cursor-pointer bg-secondary border rounded-md px-3 py-2">{busy?"Laddar upp…":"Välj fil"}<input aria-label={label} type="file" className="sr-only" disabled={busy} accept={pdf?"application/pdf":"image/jpeg,image/png,image/webp"} onChange={async e=>{const f=e.target.files?.[0];if(!f)return;setBusy(true);try{onChange(await upload(f));}catch(e){toast({title:"Kunde inte ladda upp",description:(e as Error).message,variant:"destructive"});}finally{setBusy(false);}}}/></label>{value&&<Button type="button" variant="outline" size="sm" onClick={()=>onChange("")}>Ta bort länk</Button>}</div>
 <p className="text-xs text-muted-foreground">Max 15 MB. {pdf?"PDF":"JPEG, PNG eller WebP"}.</p></div>;
}
export function PriceEditor({prices,onChange}:{prices:Price[];onChange:(p:Price[])=>void}){
 return <div className="space-y-3">{prices.map((p,i)=><div key={i} className="border rounded-lg p-3 space-y-3">
 <div className="grid sm:grid-cols-3 gap-3">{(["label","amount","unit"] as const).map((k,j)=><Field key={k} label={["Period / tjänst","Pris (t.ex. 4 500 kr)","Per (t.ex. vecka)"][j]} value={p[k]} required={k!=="unit"} onChange={v=>onChange(prices.map((x,n)=>n===i?{...x,[k]:v}:x))}/>)}</div>
 <Field label="Villkor eller datum" value={p.note} onChange={note=>onChange(prices.map((x,n)=>n===i?{...x,note}:x))}/><Button type="button" variant="outline" size="sm" onClick={()=>onChange(prices.filter((_,n)=>n!==i))}>Ta bort prisrad</Button>
 </div>)}<Button type="button" variant="outline" onClick={()=>onChange([...prices,{label:"",amount:"",unit:"",note:""}])}>+ Lägg till prisrad</Button></div>;
}
