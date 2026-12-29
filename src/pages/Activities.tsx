import { useText } from "@/hooks/useSite";
import { useSite } from "@/hooks/useSite";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import { PageHeader, PageBody, ExternalLink, CallCard } from "@/components/PageContent";

const Activities = ({ initialSeason = "Alla" }: {initialSeason?: string}) => {
 const t=useText("Aktiviteter – översikt");

  const {activities,usefulLinks}=useSite();
  const [season,setSeason] = useState(initialSeason);
  useEffect(() => setSeason(initialSeason), [initialSeason]);
  const visible = activities.filter(a=>season==="Alla"||a.season===season||a.season==="Året runt");
  const filters = ["Alla","Vinter","Sommar & höst","Året runt"];
  return <div className="pt-20">
    <PageHeader title={initialSeason === "Vinter" ? t("Vinter i fjällen") : t("Upplev fjällen året runt")} intro={initialSeason === "Vinter" ? t("Skidåkning, snöskoter och vinterupplevelser nära stugbyn.") : t("Skidåkning, vandring, fiske och tid för varandra – allt med Tänndalsvallen som utgångspunkt.")}/>
    <div className="container mx-auto px-6">
      <div className="flex flex-wrap gap-2 justify-center" aria-label="Filtrera aktiviteter efter årstid">{filters.map(f=><button key={f} onClick={()=>setSeason(f)} aria-pressed={season===f} className={`px-5 py-2 rounded-full border text-sm font-medium ${season===f?"bg-primary text-primary-foreground border-primary":"bg-card hover:bg-secondary"}`}>{f}</button>)}</div>
    </div>
    <PageBody>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map(a=><Link key={a.slug} to={`/aktiviteter/${a.slug}`} className="group bg-card border rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-hidden"><img src={a.image} alt={a.imageAlt} loading="lazy" className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-500"/></div>
          <div className="p-6"><p className="text-xs text-accent font-medium mb-2">{a.season}</p><h2 className="font-heading text-2xl font-semibold mb-3">{a.title}</h2><p className="text-sm text-muted-foreground leading-relaxed">{a.intro}</p><span className="flex items-center gap-2 text-accent text-sm font-semibold mt-5">{t("Läs mer ")}<ArrowRight className="h-4 w-4"/></span></div>
        </Link>)}
      </div>
      <div className="my-12 bg-secondary border p-7 rounded-2xl space-y-4">
        <h2 className="font-heading text-2xl font-semibold">{t("Nära till aktiviteterna")}</h2>
        <div className="flex flex-wrap gap-2">{[t("Skidlift – vid stugbyn"),t("Längdspår – vid stugbyn"),t("Vandringsled – vid stugbyn"),t("Skoterled – vid stugbyn"),t("Skiduthyrning – cirka 1,5 km"),t("Restaurang – cirka 2–3 km"),t("Elljusspår – cirka 2 km")].map(x=><span key={x} className="flex items-center gap-1.5 bg-card border px-3 py-2 rounded-full text-sm"><MapPin className="h-3.5 w-3.5 text-accent"/>{x}</span>)}</div>
        <p className="text-xs text-muted-foreground">{t("Avstånd enligt den tidigare stugbyinformationen; kontrollera aktuella tjänsters öppettider före besök.")}</p>
        <ExternalLink href={usefulLinks.status}>{t("Se aktuell spår-, led- och liftstatus")}</ExternalLink>
      </div>
      <CallCard title={t("Hitta ditt boende inför fjällsemestern")}/>
    </PageBody>
  </div>;
};
export default Activities;
