import { useText } from "@/hooks/useSite";
import { useSite } from "@/hooks/useSite";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight, Bed, PawPrint, Mountain, CalendarDays } from "lucide-react";
import HeroSection from "@/components/HeroSection";
import { usePhoto } from "@/hooks/useSite";
import { CallCard, InternalLink } from "@/components/PageContent";
const legacyLinks:Record<string,string>={"#stugor":"/stugor","#aktiviteter":"/aktiviteter","#hitta-hit":"/hitta-hit","#kontakt":"/kontakt","#om":"/om-oss"};
const Index=()=>{ const photo=usePhoto();
 const t=useText("Startsida");

  const {cabins}=useSite();
  const {hash}=useLocation();if(legacyLinks[hash])return <Navigate to={legacyLinks[hash]} replace/>;
  return <>
    <HeroSection/>
    <section className="bg-primary text-primary-foreground py-5"><div className="container mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-5">
      {[{icon:CalendarDays,text:t("Öppet året runt")},{icon:Bed,text:t("Stugor & lägenheter")},{icon:PawPrint,text:t("Husdjur välkomna")},{icon:Mountain,text:t("Skidspår och leder nära")}].map(x=><div key={x.text} className="flex items-center gap-2 text-sm"><x.icon className="h-5 w-5 shrink-0 text-primary-foreground/80"/><span>{x.text}</span></div>)}
    </div></section>
    <section className="container mx-auto px-6 py-16 md:py-20">
      <div className="flex flex-wrap justify-between items-end gap-5 mb-8"><div><h2 className="font-heading text-3xl md:text-4xl font-bold">{t("Hitta ditt fjällboende")}</h2><p className="text-muted-foreground mt-3 max-w-xl">{t("Välj bland timmerstugor, lägenheter och boenden för större sällskap.")}</p></div><InternalLink to="/stugor">{t("Alla boenden")}</InternalLink></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{cabins.filter(c=>["algen","berget","rodfjallet"].includes(c.slug)).map(c=><Link key={c.slug} to={`/stuga/${c.slug}`} className="rounded-2xl border bg-card overflow-hidden group"><img src={c.image} alt={c.name} className="aspect-[4/3] w-full object-cover group-hover:opacity-90"/><div className="p-6"><h3 className="font-heading text-2xl font-semibold">{c.name.split(" – ")[0]}</h3><p className="text-muted-foreground text-sm mt-2">{c.bedLabel}</p><p className="text-muted-foreground text-sm mt-3">{c.description}</p><span className="inline-flex items-center gap-2 text-accent font-semibold text-sm mt-4">{t("Se boendet ")}<ArrowRight className="h-4 w-4"/></span></div></Link>)}</div>
    </section>
    <section className="bg-secondary py-16"><div className="container mx-auto px-6">
      <h2 className="font-heading text-3xl md:text-4xl font-bold mb-8">{t("Fjällen i alla årstider")}</h2>
      <div className="grid md:grid-cols-2 gap-6">
        {[{title:t("Vinter i fjällen"),image:photo("vinter",1),text:t("Längdspår, utförsåkning och skoterturer."),to:"/aktiviteter/vinter"},{title:t("Sommar & höst"),image:photo("sommar",2),text:t("Vandringsleder, fjällfiske och naturupplevelser."),to:"/aktiviteter/sommar"}].map(a=><Link to={a.to} key={a.title} className="relative min-h-72 overflow-hidden rounded-2xl text-white"><img src={a.image} alt={a.title} className="absolute inset-0 w-full h-full object-cover"/><div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"/><div className="relative pt-40 px-6 pb-6"><h3 className="font-heading text-2xl font-semibold">{a.title}</h3><p className="text-white/90 text-sm mt-2">{a.text}</p><span className="inline-flex items-center gap-2 font-semibold mt-3">{t("Utforska ")}<ArrowRight className="h-4 w-4"/></span></div></Link>)}
      </div>
    </div></section>
    <section className="container mx-auto px-6 py-16 md:py-20"><div className="grid md:grid-cols-2 items-center gap-9 mb-12"><img className="rounded-2xl w-full object-cover" src={photo("grillhus")} alt={t("Grillhus och lekplats på Tänndalsvallen")}/><div><h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">{t("En plats att återvända till")}</h2><p className="text-muted-foreground leading-relaxed mb-5">{t("I Tänndalen, mitt i Funäsdalsfjällen, finns en lugn plats där familjer har tillbringat sin fjällsemester i generationer. Hos oss är det lika naturligt att upptäcka lederna som att koppla av i stugan.")}</p><InternalLink to="/om-oss">{t("Lär känna stugbyn")}</InternalLink></div></div><CallCard title={t("Välkommen till Tänndalsvallen")}/></section>
  </>;
};
export default Index;
