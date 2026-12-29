import type { Price } from "@/data/models";
import type { ReactNode } from "react";
import {EditControl,type EditField} from "@/components/visual/VisualBindings";
export function PriceList({prices,title="Priser",editField}:{prices:Price[];title?:ReactNode;editField?:EditField}){
  if (!prices.length&&!editField) return null;
  return <section className={prices.length?"mt-5 space-y-3":""}>{prices.length>0&&<><h2 className="font-heading text-xl font-semibold">{title}</h2><div className="border rounded-xl bg-card divide-y">{prices.map((p,i)=><div key={i} className="p-4 flex flex-wrap gap-3 justify-between"><div><p className="font-medium">{p.label}</p>{p.note&&<p className="text-sm text-muted-foreground">{p.note}</p>}</div><p className="font-semibold text-primary">{p.amount} <span className="font-normal text-sm">{p.unit}</span></p></div>)}</div></>}{editField&&<EditControl field={editField}>{prices.length?"Redigera priser":"+ Lägg till priser"}</EditControl>}</section>;
}
