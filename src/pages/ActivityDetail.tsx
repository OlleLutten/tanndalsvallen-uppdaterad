import {Editable,EditableImage,activityField,photoField} from "@/components/visual/VisualBindings";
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
  if(!activity) return <div className="pt-32 pb-24 text-center"><h1 className="font-heading text-3xl">{t.edit("Aktiviteten hittades inte")}</h1><Link to="/aktiviteter" className="text-accent underline mt-4 inline-block">{t.edit("Alla aktiviteter")}</Link></div>;
  return <div className="pt-20">
    <div className="container mx-auto px-6 pt-8"><Link to="/aktiviteter" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-2"><ArrowLeft className="h-4 w-4"/>{t.edit(" Alla aktiviteter")}</Link></div>
    <PageHeader title={<Editable field={activityField(activity.slug,["title"],"Aktivitetens rubrik")}>{activity.title}</Editable>} intro={<Editable field={activityField(activity.slug,["intro"],"Ingress")}>{activity.intro}</Editable>} image={activity.image} imageField={activityField(activity.slug,["image"],"Aktivitetsbild","image")} imageAlt={activity.imageAlt}/>
    <PageBody>
      <div className="grid md:grid-cols-[1.65fr_1fr] gap-10 max-w-5xl mx-auto">
        <div className="space-y-7">
          {activity.sections.map((s,i)=><section key={i}><h2 className="font-heading text-2xl font-semibold mb-3"><Editable field={activityField(activity.slug,["sections",i,"heading"],"Avsnittets rubrik")}>{s.heading}</Editable></h2><p className="text-muted-foreground leading-relaxed"><Editable field={activityField(activity.slug,["sections",i,"text"],"Avsnittets text")}>{s.text}</Editable></p></section>)}
          {slug==="fiske" && <div className="grid sm:grid-cols-2 gap-4"><EditableImage field={photoField("fiske",2,"Fjällvatten")} src={photo("fiske",2)} alt={t("Fjällvatten i Tänndalen")} className="w-full rounded-xl aspect-[4/3] object-cover"/><EditableImage field={photoField("fiske",3,"Fjällfisk")} src={photo("fiske",3)} alt={t("Fjällfisk från den gamla webbplatsens fiskegalleri")} className="w-full rounded-xl aspect-[4/3] object-cover"/></div>}
          {slug==="utforsakning" && <p className="text-xs text-muted-foreground">{t.edit("Bilden av utförsåkning är en illustrationsbild.")}</p>}
        </div>
        <aside className="space-y-5">
          {activity.resources && <div className="bg-card border rounded-2xl p-6"><h2 className="font-heading text-xl font-semibold mb-4">{t.edit("Planera upplevelsen")}</h2><ul className="space-y-4 text-sm">{activity.resources.map((r,i)=><li key={i}><ExternalLink href={r.href}><Editable field={activityField(activity.slug,["resources",i,"label"],"Länktext")}>{r.label}</Editable></ExternalLink></li>)}</ul></div>}
          <div className="bg-secondary rounded-2xl p-6 space-y-4"><h2 className="font-heading text-xl font-semibold">{t.edit("Inför ditt besök")}</h2><InternalLink to="/vader-vaglag">{t.edit("Väder & väglag")}</InternalLink><br/><InternalLink to="/stugor">{t.edit("Våra boenden")}</InternalLink><br/><InternalLink to="/bra-att-veta">{t.edit("Vanliga frågor")}</InternalLink></div>
        </aside>
      </div>
      <div className="max-w-5xl mx-auto mt-12"><CallCard/></div>
    </PageBody>
  </div>;
};
export default ActivityDetail;
