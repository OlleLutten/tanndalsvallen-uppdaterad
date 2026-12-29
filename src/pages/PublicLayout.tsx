import VisualEditor from "@/components/visual/VisualEditor";
import { useSite } from "@/hooks/useSite";
import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
const titles:Record<string,string>={
  "/stugor":"Stugor & lägenheter","/aktiviteter":"Aktiviteter","/aktiviteter/vinter":"Vinter i fjällen","/om-oss":"Om oss","/kontakt":"Kontakt","/hitta-hit":"Hitta hit","/gruppboende":"Gruppboende","/husvagnsplatser":"Husvagnsplatser","/priser":"Priser & bokning","/bra-att-veta":"Bra att veta","/galleri":"Galleri","/vader-vaglag":"Väder & väglag",
};
const PublicLayout = () => {
  const {cabins,activities}=useSite();
  const { pathname } = useLocation();
  useEffect(()=>{window.scrollTo(0,0);},[pathname]);
  useEffect(() => {
    const title = titles[pathname] || cabins.find(c=>pathname===`/stuga/${c.slug}`)?.name || activities.find(a=>pathname===`/aktiviteter/${a.slug}`)?.title;
    document.title = title ? `${title} | Tänndalsvallens Stugby` : "Tänndalsvallens Stugby – Fjällsemester i Tänndalen";
  }, [pathname,cabins,activities]);
  return <VisualEditor><div className="min-h-screen flex flex-col"><Navbar/><main className="flex-1"><Outlet/></main><Footer/></div></VisualEditor>;
};
export default PublicLayout;
