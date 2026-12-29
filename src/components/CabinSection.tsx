import { Editable,EditableImage,cabinField } from "@/components/visual/VisualBindings";
import { useText } from "@/hooks/useSite";
import { useSite } from "@/hooks/useSite";
import { Bed, ArrowRight, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";


const CabinSection = () => {
 const t=useText("Boende");

const filters = [
  { label: t.edit("Alla boenden"), value: "all" },
  { label: t.edit("Stugor"), value: "stuga" },
  { label: t.edit("Lägenheter"), value: "lägenhet" },
  { label: t.edit("8+ bäddar"), value: "large" },
];

  const {cabins}=useSite();
  const [filter, setFilter] = useState("all");
  const visible = cabins.filter(c => filter === "all" || (filter === "large" ? c.beds >= 8 : c.kind === filter));
  return (
    <section id="stugor" className="py-12 md:py-16">
      <div className="container mx-auto px-6">
        <div className="flex flex-wrap gap-2 items-center mb-8" aria-label="Filtrera bland boenden">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground mr-1" />
          {filters.map(f => <button key={f.value} aria-pressed={filter === f.value} onClick={() => setFilter(f.value)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${filter === f.value ? "bg-primary text-primary-foreground border-primary" : "bg-card hover:bg-secondary"}`}>{f.label}</button>)}
          <span aria-live="polite" className="text-sm text-muted-foreground ml-auto">{visible.length}{t.edit(" boenden")}</span>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map(cabin => (
            <article key={cabin.slug} className="flex flex-col bg-card rounded-2xl overflow-hidden border border-border shadow-sm">
              <Link to={`/stuga/${cabin.slug}`} className="block overflow-hidden">
                <EditableImage field={cabinField(cabin.slug,["images",0],"Boendets omslagsbild","image")} src={cabin.image} alt={cabin.name} className="w-full aspect-[4/3] object-cover transition-transform duration-500 hover:scale-105" loading="lazy" />
              </Link>
              <div className="p-5 md:p-6 flex flex-col gap-3 flex-1">
                <p className="text-sm text-muted-foreground flex items-center gap-2"><Bed className="h-4 w-4 text-accent" /><Editable field={cabinField(cabin.slug,["bedLabel"],"Bäddbeskrivning")}>{cabin.bedLabel}</Editable></p>
                <h2 className="font-heading text-2xl font-semibold"><Editable field={cabinField(cabin.slug,["name"],"Boendets namn")}>{cabin.name.split(" – ")[0]}</Editable></h2>
                <p className="text-muted-foreground leading-relaxed text-sm"><Editable field={cabinField(cabin.slug,["description"],"Kort beskrivning")}>{cabin.description}</Editable></p>
                <div className="flex flex-wrap gap-2">{cabin.amenities.slice(0,3).map((a,i) => <span key={i} className="bg-secondary rounded-full px-3 py-1 text-xs"><Editable field={cabinField(cabin.slug,["amenities",i],"Utrustning")}>{a}</Editable></span>)}</div>
                <Link to={`/stuga/${cabin.slug}`} className="inline-flex items-center gap-2 text-accent font-semibold text-sm pt-3 mt-auto">{t.edit("Se boendet ")}<ArrowRight className="h-4 w-4" /></Link>
              </div>
            </article>
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-6 mt-10">
          <Link to="/gruppboende" className="bg-primary text-primary-foreground rounded-2xl p-7 hover:opacity-95"><h2 className="font-heading text-2xl font-semibold">{t.edit("Gruppboende")}</h2><p className="mt-2 text-sm text-primary-foreground/80">{t.edit("Rödfjällets lägenheter kan kombineras för större sällskap, klubbar och träningsgrupper.")}</p><span className="inline-flex gap-2 items-center mt-4 font-medium">{t.edit("Läs mer ")}<ArrowRight className="h-4 w-4"/></span></Link>
          <Link to="/husvagnsplatser" className="bg-secondary rounded-2xl p-7 border"><h2 className="font-heading text-2xl font-semibold">{t.edit("Husvagnsplatser")}</h2><p className="mt-2 text-sm text-muted-foreground">{t.edit("Ta med ditt eget boende till fjällen. Uppställning med el och serviceutrymmen.")}</p><span className="inline-flex items-center gap-2 mt-4 font-medium text-accent">{t.edit("Läs mer ")}<ArrowRight className="h-4 w-4"/></span></Link>
        </div>
      </div>
    </section>
  );
};
export default CabinSection;
