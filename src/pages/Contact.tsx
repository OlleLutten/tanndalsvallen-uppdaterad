import { useText } from "@/hooks/useSite";
import ContactSection from "@/components/ContactSection";
import { PageHeader, PageBody, InternalLink } from "@/components/PageContent";
const Contact = () => {const t=useText("Kontakt");return <div className="pt-20">
  <PageHeader title={t.edit("Kontakt")} intro={t.edit("Har du frågor om boende, datum eller aktiviteter? Ring gärna Gunilla så hjälper hon dig.")}/>
  <ContactSection/>
  <PageBody><div className="flex flex-wrap justify-center gap-8"><InternalLink to="/hitta-hit">{t.edit("Hitta hit")}</InternalLink><InternalLink to="/priser">{t.edit("Bokning och pris")}</InternalLink><InternalLink to="/bra-att-veta">{t.edit("Vanliga frågor")}</InternalLink></div></PageBody>
</div>;};
export default Contact;
