import { Editable, contactField } from "@/components/visual/VisualBindings";
import { useText } from "@/hooks/useSite";
import { useSite } from "@/hooks/useSite";
import { Phone, MapPin } from "lucide-react";
const ContactSection = () => {
 const t=useText("Kontakt");
 const {contact}=useSite(); return <section id="kontakt" className="py-12 bg-secondary">
  <div className="container mx-auto px-6 max-w-2xl">
    <div className="bg-card rounded-2xl p-8 shadow-sm text-center space-y-6">
      <div><h2 className="font-heading text-2xl font-semibold"><Editable field={contactField("name","Kontaktperson")}>{contact.name}</Editable></h2><p className="text-sm text-muted-foreground">{t.edit("Stugvärd")}</p></div>
      <a href={contact.tel} className="inline-flex items-center gap-3 text-xl font-semibold text-accent hover:underline"><Phone className="h-5 w-5"/><Editable field={contactField("phone","Telefon")}>{contact.phone}</Editable></a>
      <a href={contact.map} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:underline"><MapPin className="h-4 w-4 shrink-0"/><Editable field={contactField("address","Besöksadress")}>{contact.address}</Editable></a>
    </div>
  </div>
</section>; };
export default ContactSection;
