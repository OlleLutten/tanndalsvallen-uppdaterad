import ContactSection from "@/components/ContactSection";
import { PageHeader, PageBody, InternalLink } from "@/components/PageContent";
const Contact = () => <div className="pt-20">
  <PageHeader title="Kontakt" intro="Har du frågor om boende, datum eller aktiviteter? Ring gärna Gunilla så hjälper hon dig."/>
  <ContactSection/>
  <PageBody><div className="flex flex-wrap justify-center gap-8"><InternalLink to="/hitta-hit">Hitta hit</InternalLink><InternalLink to="/priser">Bokning och pris</InternalLink><InternalLink to="/bra-att-veta">Vanliga frågor</InternalLink></div></PageBody>
</div>;
export default Contact;
