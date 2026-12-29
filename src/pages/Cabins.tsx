import { useText } from "@/hooks/useSite";
import AccommodationInfo from "@/components/AccommodationInfo";
import CabinSection from "@/components/CabinSection";
import { Link } from "react-router-dom";

const Cabins = () => {const t=useText("Boende");return <div className="pt-20">
  <header className="container mx-auto px-6 pt-12 text-center max-w-3xl">
    <h1 className="font-heading text-4xl md:text-5xl font-bold">{t.edit("Stugor & lägenheter")}</h1>
    <p className="text-muted-foreground mt-4">{t.edit("Välj mellan timmerstugor och lägenheter med fjällutsikt. Här finns boenden för både små och stora sällskap.")}</p>
    <Link className="inline-block text-accent underline underline-offset-4 text-sm mt-4" to="/priser">{t.edit("Så går bokningen till")}</Link>
  </header>
  <CabinSection /><AccommodationInfo />
</div>;};
export default Cabins;
