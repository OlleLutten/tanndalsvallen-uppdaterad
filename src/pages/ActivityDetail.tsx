import { useText } from "@/hooks/useSite";
import { useSite } from "@/hooks/useSite";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { PageHeader, PageBody, CallCard, ExternalLink, InternalLink } from "@/components/PageContent";
import { usePhoto } from "@/hooks/useSite";
const ActivityDetail = () => { const photo=usePhoto();
 const t=useText("Aktivitetssidor");

  const {activities}=useSite();
  const {slug} = useParams();
  const activity = activities.find(a=>a.slug===slug);
  if(!activity) return <div className="pt-32 pb-24 text-center"><h1 className="font-heading text-3xl">{t("Aktiviteten hittades inte")}</h1><Link to="/aktiviteter" className="text-accent underline mt-4 inline-block">{t("Alla aktiviteter")}</Link></div>;
  return <div className="pt-20">
    <div className="container mx-auto px-6 pt-8"><Link to="/aktiviteter" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-2"><ArrowLeft className="h-4 w-4"/>{t(" Alla aktiviteter")}</Link></div>
    <PageHeader title={activity.title} intro={activity.intro} image={activity.image} imageAlt={activity.imageAlt}/>
    <PageBody>
      <div className="grid md:grid-cols-[1.65fr_1fr] gap-10 max-w-5xl mx-auto">
        <div className="space-y-7">
          {activity.sections.map(s=><section key={s.heading}><h2 className="font-heading text-2xl font-semibold mb-3">{s.heading}</h2><p className="text-muted-foreground leading-relaxed">{s.text}</p></section>)}
          {slug==="fiske" && <div className="grid sm:grid-cols-2 gap-4"><img src={photo("fiske",2)} alt={t("Fjällvatten i Tänndalen")} className="w-full rounded-xl aspect-[4/3] object-cover"/><img src={photo("fiske",3)} alt={t("Fjällfisk från den gamla webbplatsens fiskegalleri")} className="w-full rounded-xl aspect-[4/3] object-cover"/></div>}
          {slug==="utforsakning" && <p className="text-xs text-muted-foreground">{t("Bilden av utförsåkning är en illustrationsbild.")}</p>}
        </div>
        <aside className="space-y-5">
          {activity.resources && <div className="bg-card border rounded-2xl p-6"><h2 className="font-heading text-xl font-semibold mb-4">{t("Planera upplevelsen")}</h2><ul className="space-y-4 text-sm">{activity.resources.map(r=><li key={r.href}><ExternalLink href={r.href}>{r.label}</ExternalLink></li>)}</ul></div>}
          <div className="bg-secondary rounded-2xl p-6 space-y-4"><h2 className="font-heading text-xl font-semibold">{t("Inför ditt besök")}</h2><InternalLink to="/vader-vaglag">{t("Väder & väglag")}</InternalLink><br/><InternalLink to="/stugor">{t("Våra boenden")}</InternalLink><br/><InternalLink to="/bra-att-veta">{t("Vanliga frågor")}</InternalLink></div>
        </aside>
      </div>
      <div className="max-w-5xl mx-auto mt-12"><CallCard/></div>
    </PageBody>
  </div>;
};
export default ActivityDetail;
