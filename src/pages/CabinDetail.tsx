import { EditableImage,EditControl,cabinField } from "@/components/visual/VisualBindings";
import { Editable, contactField } from "@/components/visual/VisualBindings";
import { useText } from "@/hooks/useSite";
import { useSite } from "@/hooks/useSite";
import { useParams, Link, Navigate } from "react-router-dom";
import { ArrowLeft, Bed, Info, FileText, Phone, ChevronLeft, ChevronRight } from "lucide-react";
import type { ManagedCabin as Cabin } from "@/data/models";
import { PriceList } from "@/components/PriceList";
import BookingForm from "@/components/BookingForm";
import { useState } from "react";

const CabinGallery = ({ cabin }: { cabin: Cabin }) => {
 const t=useText("Boendesidor");

  const [selected, setSelected] = useState(0);
  const move = (offset: number) => setSelected(i => (i + offset + cabin.images.length) % cabin.images.length);
  return <div>
    <div className="relative rounded-2xl overflow-hidden bg-secondary mb-3">
      <EditableImage field={cabinField(cabin.slug,["images",selected],"Galleri – bild "+(selected+1),"image")} src={cabin.images[selected]} alt={`$<Editable field={cabinField(cabin.slug,["name"],"Boendets namn")}>{cabin.name.split(" – ")[0]}</Editable> – foto ${selected + 1} av ${cabin.images.length}`} className="w-full aspect-[4/3] object-contain" />
      {cabin.images.length > 1 && <>
        <button onClick={() => move(-1)} aria-label="Föregående bild" className="absolute top-1/2 -translate-y-1/2 left-3 bg-card/95 rounded-full p-2 shadow"><ChevronLeft className="h-5 w-5"/></button>
        <button onClick={() => move(1)} aria-label="Nästa bild" className="absolute top-1/2 -translate-y-1/2 right-3 bg-card/95 rounded-full p-2 shadow"><ChevronRight className="h-5 w-5"/></button>
      </>}
      <span className="absolute bottom-3 right-3 bg-primary/90 text-primary-foreground rounded-full px-3 py-1 text-xs">{selected+1}{t.edit(" / ")}{cabin.images.length}</span>
    </div>
    <div className="grid grid-cols-4 gap-3">
      {cabin.images.map((image,i) => <button key={i} type="button" aria-pressed={selected === i} aria-label={`Visa foto ${i+1}`} onClick={() => setSelected(i)} className={`rounded-lg border-2 overflow-hidden ${selected===i ? "border-accent" : "border-transparent opacity-75 hover:opacity-100"}`}><img src={image} alt="" className="h-16 md:h-24 w-full object-cover" /></button>)}
    </div>
    <p className="text-xs text-muted-foreground mt-3">{t.edit("Arkivbilder från stugbyn. Inredningen kan ha förändrats.")}</p>
    {cabin.plan && <a href={cabin.plan} target="_blank" rel="noreferrer" className="mt-6 flex items-center justify-between bg-card border rounded-xl p-4 hover:border-accent">
      <span className="flex items-center gap-3 font-medium"><FileText className="h-5 w-5 text-accent"/>{t.edit(" Se planritning")}</span>
      <span className="text-sm text-muted-foreground">{t.edit("PDF")}</span>
    </a>}
    <EditControl field={cabinField(cabin.slug,["plan"],"Planritning","pdf")}>Byt planritning</EditControl>
  </div>;
};
const CabinDetail = () => {
 const t=useText("Boendesidor");

  const {cabins,contact}=useSite();
  const {slug} = useParams<{slug:string}>();
  const cabin = cabins.find(c=>c.slug===slug);
  if (slug === "lillstugan") return <Navigate to="/stugor" replace/>;
  if (!cabin) return <div className="min-h-[65vh] flex flex-col items-center justify-center gap-4"><h1 className="font-heading text-2xl">{t.edit("Boendet hittades inte")}</h1><Link to="/stugor" className="text-accent underline">{t.edit("Tillbaka till alla boenden")}</Link></div>;
  return <div className="pt-24 pb-16">
    <div className="container mx-auto px-6">
      <Link to="/stugor" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 text-sm"><ArrowLeft className="h-4 w-4"/>{t.edit(" Alla boenden")}</Link>
      <div className="grid lg:grid-cols-2 gap-10 xl:gap-14 mb-10">
        <CabinGallery cabin={cabin} key={cabin.slug}/>
        <div className="space-y-7">
          <div>
            <p className="flex items-center gap-2 text-accent font-medium text-sm mb-3"><Bed className="h-4 w-4"/><Editable field={cabinField(cabin.slug,["bedLabel"],"Bäddbeskrivning")}>{cabin.bedLabel}</Editable></p>
            <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4"><Editable field={cabinField(cabin.slug,["name"],"Boendets namn")}>{cabin.name.split(" – ")[0]}</Editable></h1>
            <p className="text-muted-foreground leading-relaxed"><Editable field={cabinField(cabin.slug,["longDescription"],"Lång beskrivning")}>{cabin.longDescription}</Editable></p>
          </div>
          <div className="grid grid-cols-2 gap-3">{cabin.details.map((d,i) => <div key={i} className="bg-secondary rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase tracking-wide"><Editable field={cabinField(cabin.slug,["details",i,"label"],"Detalj – etikett")}>{d.label}</Editable></p><p className="font-semibold mt-1 text-sm"><Editable field={cabinField(cabin.slug,["details",i,"value"],"Detalj – värde")}>{d.value}</Editable></p></div>)}</div>
          <div><h2 className="font-heading text-xl font-semibold mb-3">{t.edit("Utrustning")}</h2><div className="flex flex-wrap gap-2">{cabin.amenities.map((a,i)=><span key={i} className="bg-secondary rounded-full px-3 py-1.5 text-sm"><Editable field={cabinField(cabin.slug,["amenities",i],"Utrustning")}>{a}</Editable></span>)}</div></div>
          <div><h2 className="font-heading text-xl font-semibold flex items-center gap-2 mb-3"><Info className="h-5 w-5 text-accent"/>{t.edit(" Bra att veta")}</h2><ul className="space-y-2 list-disc pl-5 text-sm text-muted-foreground leading-relaxed">{cabin.extras.map((e,i)=><li key={i}><Editable field={cabinField(cabin.slug,["extras",i],"Bra att veta")}>{e}</Editable></li>)}</ul><p className="mt-4 text-sm text-muted-foreground">{t.edit("Kontakta Gunilla för aktuella priser, linne, slutstädning och villkor. ")}<Link className="text-accent underline" to="/bra-att-veta">{t.edit("Vanliga frågor")}</Link></p></div>
          <PriceList prices={cabin.prices || []} editField={cabinField(cabin.slug,["prices"],"Prislista","prices")}/>
          <div id="bokning" className="bg-card rounded-2xl border p-6 space-y-4">
            {cabin.onlineBooking ? <BookingForm key={cabin.slug} cabinName={cabin.name} cabinSlug={cabin.slug} /> : <>
              <h2 className="font-heading text-2xl font-semibold">{t.edit("Boka din vistelse")}</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">{t.edit("Ring Gunilla för lediga datum och ett prisförslag för just ditt sällskap. Det går inte att se en tillgänglighetskalender för det här boendet ännu.")}</p>
              <a href={contact.tel} className="inline-flex justify-center items-center gap-2 w-full bg-accent text-accent-foreground rounded-lg px-5 py-3 font-semibold"><Phone className="h-4 w-4"/><Editable field={contactField("phone","Telefon")}>{contact.phone}</Editable></a>
            </>}
            {cabin.onlineBooking && <a className="text-sm inline-flex gap-2 items-center text-accent hover:underline" href={contact.tel}><Phone className="h-4 w-4"/>{t.edit(" Boka hellre per telefon: ")}<Editable field={contactField("phone","Telefon")}>{contact.phone}</Editable></a>}
          </div>
        </div>
      </div>
      {cabin.slug === "rodfjallet" && <Link className="inline-block bg-primary text-primary-foreground px-6 py-3 rounded-lg" to="/gruppboende">{t.edit("Se gruppboende")}</Link>}
    </div>
  </div>;
};
export default CabinDetail;
