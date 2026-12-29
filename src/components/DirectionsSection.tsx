import { useText } from "@/hooks/useSite";
import { useSite } from "@/hooks/useSite";
import { Car, Bus, Plane, Train } from "lucide-react";
import { ExternalLink } from "@/components/PageContent";

const DirectionsSection=()=> {
 const t=useText("Hitta hit");

const routes=[
 {icon:Car,title:t.edit("Med bil"),lines:[t.edit("Ungefärliga avstånd enligt den gamla webbplatsen: Stockholm 58 mil, Göteborg 68 mil och Sundsvall 30 mil."),t.edit("Från Stockholm går en väg via Gävle, Bollnäs, Ljusdal, Sveg och Funäsdalen till Tänndalen. Alternativt kör via Mora och Sveg."),t.edit("Från Göteborg: via Grums, Sunne och Malung, sedan Mora, Sveg och Funäsdalen. Alternativet via Sälen, Särna och väg 311 mot Tännäs kan vara kortare, men väglaget över fjället kan vara besvärligt under vintern. Kontrollera alltid trafikläget."),t.edit("I Tänndalen: efter skidbron, sväng mot Tänndalsvallen/Tänndalsliften. Fortsätt till Vallen. Den tidigare vägbeskrivningen anger ett brunt garage före liften och ett rött hus med portal mittemot, där Gunilla tar emot.")]},
 {icon:Bus,title:t.edit("Med buss"),lines:[t.edit("Härjedalingens direktbussar trafikerar Funäsfjällen från bland annat Stockholm och Uppsala. Kontakta respektive trafikbolag för aktuella avgångar, hållplatser och vidare resa till Tänndalen.")]},
 {icon:Train,title:t.edit("Med tåg"),lines:[t.edit("Res med tåg till exempelvis Östersund och kontrollera fortsatta bussförbindelser mot Funäsdalen.")]},
 {icon:Plane,title:t.edit("Med flyg"),lines:[t.edit("Røros i Norge och Östersund kan vara alternativ. Kontrollera flyglinjer, transfer och tidtabeller för ditt resedatum.")]}
];
 const {usefulLinks}=useSite(); return <section className="py-12 md:py-16">
 <div className="container mx-auto px-6 max-w-4xl"><h2 className="font-heading text-3xl font-semibold text-center mb-8">{t.edit("Resan till fjällen")}</h2>
  <div className="grid md:grid-cols-2 gap-5">{routes.map((r,i)=><div key={i} className={`bg-card border rounded-2xl p-6 ${i===0?"md:col-span-2":""}`}><div className="flex items-center gap-3 mb-4"><r.icon className="h-6 w-6 text-accent"/><h3 className="font-heading text-xl font-semibold">{r.title}</h3></div><div className="space-y-3">{r.lines.map((l,j)=><p key={j} className="text-sm text-muted-foreground leading-relaxed">{l}</p>)}</div></div>)}
   <div className="bg-secondary rounded-2xl p-6 self-stretch"><h3 className="font-heading text-xl font-semibold mb-4">{t.edit("Aktuell reseinformation")}</h3><div className="space-y-3 text-sm"><p><ExternalLink href={usefulLinks.travel}>{t.edit("Res till Funäsfjällen")}</ExternalLink></p><p><ExternalLink href={usefulLinks.traffic}>{t.edit("Trafikverket – trafikläge")}</ExternalLink></p></div></div>
  </div>
 </div>
 </section>; };
export default DirectionsSection;
