import type { Price } from "@/data/models";
export function PriceList({prices,title="Priser"}:{prices:Price[];title?:string}){
  if (!prices.length) return null;
  return <section className="mt-5 space-y-3"><h2 className="font-heading text-xl font-semibold">{title}</h2><div className="border rounded-xl bg-card divide-y">{prices.map((p,i)=><div key={i} className="p-4 flex flex-wrap gap-3 justify-between"><div><p className="font-medium">{p.label}</p>{p.note&&<p className="text-sm text-muted-foreground">{p.note}</p>}</div><p className="font-semibold text-primary">{p.amount} <span className="font-normal text-sm">{p.unit}</span></p></div>)}</div></section>;
}
