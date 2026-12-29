import { ArrowUpRight, Phone, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useSite, useText } from "@/hooks/useSite";
import type { ReactNode } from "react";
import { Editable,EditableImage,contactField,type EditField } from "@/components/visual/VisualBindings";

export const PageHeader = ({title, intro, image, imageAlt,imageField}: {title:ReactNode;intro?:ReactNode;image?:string;imageAlt?:string;imageField?:EditField}) => (
  <header className={image ? "container mx-auto px-6 pt-10 md:pt-14" : "container mx-auto px-6 py-12 md:py-16 text-center max-w-3xl"}>
    <div className={image ? "grid md:grid-cols-2 items-center bg-secondary rounded-3xl overflow-hidden" : ""}>
      <div className={image ? "p-8 md:p-12" : ""}>
        <h1 className="font-heading text-4xl md:text-5xl font-bold leading-tight">{title}</h1>
        {intro && <p className="text-muted-foreground leading-relaxed mt-4 text-base md:text-lg">{intro}</p>}
      </div>
      {image && (imageField?<EditableImage field={imageField} src={image} alt={imageAlt || (typeof title==="string"?title:"")} className="w-full h-64 md:h-96 object-cover"/>:<img src={image} alt={imageAlt || (typeof title==="string"?title:"")} className="w-full h-64 md:h-96 object-cover"/>)}
    </div>
  </header>
);
export const PageBody = ({children}: {children:ReactNode}) => <section className="container mx-auto px-6 py-12 md:py-16">{children}</section>;
export const CallCard = ({ title, description }: {title?:ReactNode;description?:ReactNode}) => { const {contact}=useSite(); const t=useText("Kontaktkort"); return <aside className="rounded-2xl bg-primary text-primary-foreground p-7 md:p-9 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
  <div><h2 className="font-heading text-2xl font-semibold">{title??t.edit("Planera din vistelse")}</h2><p className="text-primary-foreground/80 text-sm max-w-xl mt-2 leading-relaxed">{description??t.edit("Ring Gunilla för lediga datum, aktuella priser och hjälp att välja boende.")}</p></div>
  <a href={contact.tel} className="rounded-lg bg-accent px-6 py-3 text-accent-foreground font-semibold inline-flex items-center justify-center gap-2 shrink-0"><Phone className="h-4 w-4"/><Editable field={contactField("phone","Telefon")}>{contact.phone}</Editable></a>
</aside>; };
export const ExternalLink = ({href,children}: {href:string;children:ReactNode}) => <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-accent font-semibold hover:underline underline-offset-4">{children}<ArrowUpRight className="h-4 w-4 shrink-0"/></a>;
export const InternalLink = ({to,children}: {to:string;children:ReactNode}) => <Link to={to} className="inline-flex items-center gap-2 text-accent font-semibold hover:underline underline-offset-4">{children}<ArrowRight className="h-4 w-4 shrink-0"/></Link>;
