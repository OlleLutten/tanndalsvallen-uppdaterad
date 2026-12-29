import { Editable, contactField } from "@/components/visual/VisualBindings";
import { useText } from "@/hooks/useSite";
import { useSite } from "@/hooks/useSite";
import { Mountain, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { menu, guestLinks } from "@/data/site";
const Footer = () => {
 const t=useText("Sidfot");
 const {contact}=useSite(); return (
  <footer className="bg-primary text-primary-foreground py-12">
    <div className="container mx-auto px-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] gap-10">
        <div className="space-y-4">
          <Link to="/" className="flex items-center gap-2"><Mountain className="h-6 w-6"/><span className="font-heading text-xl font-bold">{t.edit("Tänndalsvallens Stugby")}</span></Link>
          <p className="text-sm text-primary-foreground/75">{t.edit("Bo i Tänndalen mitt i Funäsdalsfjällen. Öppet året runt.")}</p>
          <a href={contact.tel} className="flex items-center gap-2 text-sm hover:underline"><Phone className="h-4 w-4"/>{t.edit(" Gunilla: ")}<Editable field={contactField("phone","Telefon")}>{contact.phone}</Editable></a>
          <a href={contact.map} target="_blank" rel="noreferrer" className="flex items-start gap-2 text-sm text-primary-foreground/80 hover:underline"><MapPin className="h-4 w-4 shrink-0"/><Editable field={contactField("address","Besöksadress")}>{contact.address}</Editable></a>
        </div>
        <div><h2 className="font-heading font-semibold text-base mb-4">{t.edit("Utforska")}</h2><ul className="space-y-2.5 text-sm text-primary-foreground/80">{menu.filter(l=>l.to!=="/").map(l=><li key={l.to}><Link className="hover:underline" to={l.to}>{t.edit(l.label)}</Link></li>)}</ul></div>
        <div><h2 className="font-heading font-semibold text-base mb-4">{t.edit("Inför besöket")}</h2><ul className="space-y-2.5 text-sm text-primary-foreground/80">{guestLinks.map(l=><li key={l.to}><Link className="hover:underline" to={l.to}>{t.edit(l.label)}</Link></li>)}</ul></div>
      </div>
      <p className="text-xs text-primary-foreground/60 mt-10 pt-5 border-t border-primary-foreground/20">{t.edit("© ")}{new Date().getFullYear()}{t.edit(" Tänndalsvallens Stugby · Funäsdalsfjällen, Härjedalen")}</p>
    </div>
  </footer>
); };
export default Footer;
