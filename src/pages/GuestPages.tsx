import { useText } from "@/hooks/useSite";
import { Link } from "react-router-dom";
import { Bed, Users, Bus, Tent, Zap, ShowerHead, Utensils, MapPin, CloudSun, Car, Phone } from "lucide-react";
import { PageHeader, PageBody, CallCard, ExternalLink, InternalLink } from "@/components/PageContent";
import { useSite } from "@/hooks/useSite";
import { PriceList } from "@/components/PriceList";
import { usePhoto } from "@/hooks/useSite";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import DirectionsSection from "@/components/DirectionsSection";

export const About = () => { const photo=usePhoto();const t=useText("Om stugbyn");return <div className="pt-20">
  <PageHeader title={t("Om Tänndalsvallen")} intro={t("En personlig stugby i Tänndalen, där fjällen finns alldeles utanför dörren.")} image={photo("sommar", 2)} imageAlt={t("Vy mot Hamrafjället")}/>
  <PageBody>
    <div className="grid md:grid-cols-[1.4fr_1fr] gap-10 max-w-5xl mx-auto">
      <div className="space-y-5 leading-relaxed text-muted-foreground">
        <h2 className="font-heading text-3xl font-semibold text-foreground">{t("Hit återvänder generationer")}</h2>
        <p>{t("Hos oss kan du bo året runt i en lugn, familjevänlig miljö i västra Härjedalen. Våra gäster har nära till skidåkning, vandring, fiske och fjällens natur, men kan lika gärna välja att ta dagen som den kommer.")}</p>
        <p>{t("Gunilla berättar om familjer som återvänt år efter år sedan 1950- och 1960-talen. Barn och barnbarn har vuxit upp här och kommit tillbaka med sina egna familjer. Det är den gemenskapen som präglar Tänndalsvallen.")}</p>
        <p>{t("Här finns stugor och lägenheter i flera storlekar. Barn är välkomna och grillhuset är en naturlig samlingsplats. Även fyrbenta familjemedlemmar får följa med.")}</p>
        <p className="font-heading italic text-primary text-lg">{t("Varmt välkommen till oss – Gunilla")}</p>
        <InternalLink to="/stugor">{t("Hitta ditt boende")}</InternalLink>
      </div>
      <img src={photo("grillhus")} alt={t("Lekplatsen och grillhuset på Tänndalsvallen")} className="w-full rounded-2xl object-cover self-start"/>
    </div>
    <div className="max-w-5xl mx-auto mt-12"><CallCard/></div>
  </PageBody>
</div>;};

export const Groups = () => { const photo=usePhoto();const t=useText("Gruppboende");return <div className="pt-20">
  <PageHeader title={t("Gruppboende")} intro={t("Res tillsammans till Tänndalsvallen – för familjeträffen, föreningen, träningslägret eller klubbresan.")} image={photo("rodfjallet")} imageAlt={t("Rödfjällets lägenhetshus vintertid")}/>
  <PageBody>
    <div className="grid md:grid-cols-3 gap-5 mb-10">
      {[{icon:Users,title:t("Upp till 31 gäster"),text:t("Rödfjället kan passa större sällskap.")},{icon:Bed,title:t("Sex lägenheter"),text:t("Fyra till sex bäddar per lägenhet, kombinationer med åtta eller tolv bäddar.")},{icon:Bus,title:t("Bussparkering"),text:t("För grupper som reser hit med buss finns parkeringsmöjlighet vid anläggningen.")}].map(x=><div key={x.title} className="bg-card border rounded-xl p-6"><x.icon className="h-6 w-6 text-accent mb-4"/><h2 className="font-heading text-xl font-semibold">{x.title}</h2><p className="text-sm text-muted-foreground mt-2 leading-relaxed">{x.text}</p></div>)}
    </div>
    <div className="grid md:grid-cols-2 gap-8 mb-10">
      <div><h2 className="font-heading text-2xl font-semibold mb-4">{t("Bo nära varandra")}</h2><p className="text-muted-foreground leading-relaxed mb-4">{t("Varje lägenhet har kök och badrum samt torkmöjligheter. Direkt i närheten finns längdspår, vandringsleder och vinteraktiviteter. Vi hjälper gärna till att planera hur sällskapet ska fördelas.")}</p><InternalLink to="/stuga/rodfjallet">{t("Se Rödfjället")}</InternalLink></div>
      <div className="rounded-xl border bg-secondary p-6"><h2 className="font-heading text-2xl font-semibold mb-3">{t("Andra alternativ")}</h2><p className="text-muted-foreground leading-relaxed mb-4">{t("Hamrastugan rymmer åtta gäster och Skoterstugan upp till tio. Kontakta oss för att kombinera boenden och få en offert.")}</p><InternalLink to="/stugor">{t("Alla boenden")}</InternalLink></div>
    </div><CallCard title={t("Offert för ert sällskap")} description={t("Berätta hur många ni är, vilka datum ni önskar och om ni kommer med buss. Vi hjälper er att hitta rätt kombination.")}/>
  </PageBody>
</div>;};

export const Caravan = () => {const t=useText("Husvagn");return <div className="pt-20">
  <PageHeader title={t("Husvagnsplatser")} intro={t("För dig som vill bo i egen husvagn och uppleva fjällen från Tänndalsvallen.")}/>
  <PageBody><div className="max-w-4xl mx-auto space-y-10">
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{[{icon:Tent,text:t("Husvagnsuppställning")},{icon:Zap,text:t("Elanslutning")},{icon:ShowerHead,text:t("Dusch och toalett")},{icon:Utensils,text:t("Diskbänk")}].map(x=><div key={x.text} className="bg-card border rounded-2xl p-6 text-center"><x.icon className="h-7 w-7 text-accent mx-auto mb-4"/><p className="font-medium text-sm">{x.text}</p></div>)}</div>
    <div className="bg-secondary rounded-2xl p-7"><h2 className="font-heading text-2xl font-semibold mb-3">{t("Inför din ankomst")}</h2><p className="text-muted-foreground leading-relaxed">{t("Kontakta Gunilla innan du reser för att kontrollera tillgänglighet, pris, el, storlek på plats och vilka serviceutrymmen som är öppna under din vistelse.")}</p></div>
    <CallCard title={t("Fråga om en husvagnsplats")} description={t("Ring för att kontrollera plats och aktuella villkor.")}/>
  </div></PageBody>
</div>;};

export const Prices = () => {
 const t=useText("Priser och villkor");
 const {cabins,otherPrices}=useSite(); return <div className="pt-20">
  <PageHeader title={t("Priser & bokning")} intro={t("Priset beror på boende, datum och sällskap. Kontakta oss för aktuellt pris och vad som ingår.")}/>
  <PageBody>
    <div className="grid lg:grid-cols-[1.5fr_1fr] gap-8">
      <section><h2 className="font-heading text-2xl font-semibold mb-4">{t("Välj boende")}</h2><div className="rounded-xl border bg-card divide-y">
        {cabins.map(c=><Link className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-secondary" key={c.slug} to={`/stuga/${c.slug}`}><span><strong className="font-heading">{c.name.split(" – ")[0]}</strong><span className="block text-xs text-muted-foreground mt-1">{c.bedLabel}</span></span><span className="text-sm font-medium text-accent">{c.prices?.length ? t("Se prislista") : c.onlineBooking ? "Bokningsförfrågan" : "Se boende"}</span></Link>)}
        <Link to="/husvagnsplatser" className="flex justify-between gap-3 p-4 hover:bg-secondary"><strong className="font-heading">{t("Husvagn")}</strong><span className="text-sm text-accent">{t("Kontakta oss")}</span></Link>
      </div><PriceList prices={otherPrices} title={t("Övriga priser och tillägg")}/></section>
      <aside className="space-y-5"><div className="rounded-2xl bg-secondary p-6"><h2 className="font-heading text-2xl font-semibold mb-3">{t("Så går det till")}</h2><ol className="space-y-3 text-sm text-muted-foreground list-decimal pl-5"><li>{t("Välj ett boende som passar ditt sällskap.")}</li><li>{t("Ring Gunilla eller använd bokningsformuläret där det finns.")}</li><li>{t("Stäm av pris, betalning, ankomst och avbokningsvillkor.")}</li><li>{t("Invänta bekräftelse från stugvärden.")}</li></ol></div><div className="rounded-2xl border bg-card p-6"><h2 className="font-heading text-xl font-semibold mb-2">{t("Tillägg och önskemål")}</h2><p className="text-sm text-muted-foreground">{t("Fråga om kostnad för linne och slutstädning. Husdjur är välkomna; extra städavgift kan förekomma.")}</p><InternalLink to="/bra-att-veta">{t("Vanliga frågor")}</InternalLink></div><CallCard title={t("Ring och boka")}/></aside>
    </div>
  </PageBody>
</div>; };


export const Faq = () => {
 const t=useText("Vanliga frågor");

const questions = [
  [t("Är stugbyn öppen hela året?"), t("Ja, Tänndalsvallen erbjuder boende både sommar och vinter. Fråga oss om lediga datum.")],
  [t("Får jag ta med hund eller katt?"), t("Husdjur är välkomna. Ingen särskild avgift för själva vistelsen med husdjur angavs på den tidigare webbplatsen, men extra slutstädningsavgift kan förekomma. Bekräfta detta vid bokning.")],
  [t("Kan jag hyra sänglinne och beställa slutstädning?"), t("Ja, linne och slutstädning har erbjudits som tillägg. Kontakta Gunilla för aktuell kostnad och vad som ingår.")],
  [t("Vad finns att låna för barnfamiljer?"), t("Barnsängar, barnstolar, kombivagnar och sparkar samt grillhus finns enligt den tidigare boendeinformationen. Fråga vid bokningen så att vi kan bekräfta tillgången.")],
  [t("Finns båt eller kanot att låna?"), t("Under sommartid har gäster möjlighet att låna båt, kanot och flytvästar i mån av tillgång. Fråga Gunilla innan utflykten.")],
  [t("Är boendena rökfria?"), t("Ja, stugorna och lägenheterna är rökfria inomhus.")],
  [t("Finns Wi-Fi?"), t("Wi-Fi anges för Rödfjällets lägenheter. Kontrollera tillgången för övriga boenden med oss om det är viktigt för din vistelse.")],
  [t("När kan jag checka in och ut?"), t("Ankomst- och avresetider bestäms i samband med bokningen. Kontakta stugvärden om ni planerar att komma sent.")],
  [t("När är min bokning bekräftad?"), t("En bokningsförfrågan är inte en bekräftad bokning. Invänta svar från Gunilla. Stäm av villkor för betalning, avbokning och ändring direkt med stugvärden.")],
  [t("Kan större grupper komma med buss?"), t("Ja. Rödfjället kan passa större grupper och det finns möjlighet att parkera buss vid stugbyn. Kontakta oss för upplägg och offert.")],
];
return <div className="pt-20">
  <PageHeader title={t("Bra att veta")} intro={t("Praktisk information inför din fjällsemester.")}/>
  <PageBody><div className="max-w-3xl mx-auto space-y-10">
    <Accordion type="single" collapsible className="bg-card border rounded-2xl px-6">
      {questions.map(([q,a],i)=><AccordionItem key={q} value={`q-${i}`}><AccordionTrigger className="text-left font-semibold">{q}</AccordionTrigger><AccordionContent className="text-muted-foreground leading-relaxed">{a}</AccordionContent></AccordionItem>)}
    </Accordion>
    <CallCard title={t("Hittar du inte svaret?")}/>
  </div></PageBody>
</div>; };

export const Directions = () => {
 const t=useText("Hitta hit");
 const {contact}=useSite(); return <div className="pt-20">
  <PageHeader title={t("Hitta hit")} intro={t("Tänndalsvallen ligger i Tänndalen, i västra Härjedalen, nära gränsen till Norge.")}/>
  <div className="container mx-auto px-6"><div className="rounded-2xl bg-secondary border p-7 flex flex-wrap items-center gap-4 justify-between"><div className="flex items-start gap-3"><MapPin className="h-6 w-6 text-accent"/><div><h2 className="font-heading text-xl font-semibold">{t("Besöksadress")}</h2><p className="text-sm mt-1">{contact.address}</p></div></div><ExternalLink href={contact.map}>{t("Öppna i Google Maps")}</ExternalLink></div></div>
  <DirectionsSection/>
  <div className="container mx-auto px-6 pb-16"><div className="max-w-3xl mx-auto"><CallCard title={t("Svårt att hitta?")} description={t("Ring Gunilla om ni behöver hjälp med den sista biten fram till stugbyn.")}/><div className="mt-6"><InternalLink to="/vader-vaglag">{t("Kontrollera väder och väglag innan avresa")}</InternalLink></div></div></div>
</div>; };

export const Weather = () => { const photo=usePhoto();
 const t=useText("Väder och väglag");
 const {usefulLinks}=useSite(); return <div className="pt-20">
  <PageHeader title={t("Väder & väglag")} intro={t("Fjällväder kan ändras snabbt. Kontrollera aktuella förhållanden innan resan och innan du ger dig ut.")} image={photo("vinter",1)} imageAlt={t("Vinterspår nedanför Tänndalsvallen")}/>
  <PageBody><div className="grid md:grid-cols-3 gap-6 mb-10">
    {[{icon:CloudSun,title:t("Väder och varningar"),text:t("Se SMHI:s aktuella varningar och väderprognoser."),href:usefulLinks.weather,label:t("SMHI")},{icon:Car,title:t("Trafik och väglag"),text:t("Kontrollera vägar, trafikstörningar och vägväder."),href:usefulLinks.traffic,label:t("Trafikverket")},{icon:MapPin,title:t("Spår och liftar"),text:t("Se aktuellt läge för leder, skidspår och skidanläggningar."),href:usefulLinks.status,label:t("Funäsfjällen idag")}].map(x=><div key={x.title} className="rounded-2xl border bg-card p-6"><x.icon className="h-6 w-6 text-accent mb-4"/><h2 className="font-heading text-xl font-semibold">{x.title}</h2><p className="text-muted-foreground text-sm mt-3 mb-4">{x.text}</p><ExternalLink href={x.href}>{x.label}</ExternalLink></div>)}
    </div><div className="bg-secondary p-7 rounded-2xl mb-10"><h2 className="font-heading text-2xl font-semibold mb-3">{t("Inför fjällresan")}</h2><p className="leading-relaxed text-muted-foreground">{t("Planera efter aktuellt väder och väglag, ha lämplig vinterutrustning i bilen och varma kläder lätt tillgängliga. Anpassa resvägen om fjällvägarna är besvärliga. För fjällturer, välj en tur som passar väder och erfarenhet och berätta för någon vart ni ska.")}</p></div><InternalLink to="/hitta-hit">{t("Vägbeskrivning")}</InternalLink></PageBody>
</div>; };


export const Gallery = () => { const photo=usePhoto();
 const t=useText("Galleri");

const galleryExtras = [
  {src:photo("sommar",2),title:t("Hamrafjället"),to:"/aktiviteter/sommar",category:"Sommar & höst"},
  {src:photo("fiske",1),title:t("Tännån"),to:"/aktiviteter/fiske",category:"Sommar & höst"},
  {src:photo("fiske",2),title:t("Fjällvatten"),to:"/aktiviteter/fiske",category:"Sommar & höst"},
  {src:photo("vinter",1),title:t("Längdspåren vid Vallen"),to:"/aktiviteter/langdskidakning",category:"Vinter"},
  {src:photo("vinter",2),title:t("Skenörens topp"),to:"/aktiviteter/snoskoter",category:"Vinter"},
  {src:photo("grillhus"),title:t("Lekplats och grillhus"),to:"/aktiviteter/familj",category:"Boende"},
];
 const {cabins}=useSite(); const gallery=[...cabins.map(c=>({src:c.image,title:c.name.split(" – ")[0],to:`/stuga/${c.slug}`,category:"Boende"})),...galleryExtras]; return <div className="pt-20">
  <PageHeader title={t("Bilder från Tänndalsvallen")} intro={t("Foton från stugorna, fjällen och omgivningarna. Arkivbilder från Tänndalsvallen.")}/>
  <PageBody><div className="grid grid-cols-2 lg:grid-cols-3 gap-5">{gallery.map(g=><Link key={g.src+g.title} to={g.to} className="group rounded-xl overflow-hidden bg-card border"><img src={g.src} alt={g.title} loading="lazy" className="aspect-[4/3] w-full object-cover group-hover:opacity-90"/><div className="p-4"><p className="font-heading font-semibold">{g.title}</p><p className="text-xs text-muted-foreground mt-1">{g.category}</p></div></Link>)}</div></PageBody>
</div>; };
