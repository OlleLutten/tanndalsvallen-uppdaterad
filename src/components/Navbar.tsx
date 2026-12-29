import { useText } from "@/hooks/useSite";
import { useState, useEffect } from "react";
import { Mountain, Menu, X } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { menu, guestLinks } from "@/data/site";

const Navbar = () => {
 const t=useText("Meny");

  const [scrolled,setScrolled] = useState(false);
  const [mobileOpen,setMobileOpen] = useState(false);
  const {pathname} = useLocation();
  const solid = pathname!=="/" || scrolled || mobileOpen;
  useEffect(()=>{
    const onScroll=()=>setScrolled(window.scrollY>50);
    onScroll(); window.addEventListener("scroll",onScroll);
    return ()=>window.removeEventListener("scroll",onScroll);
  },[]);
  useEffect(()=>setMobileOpen(false),[pathname]);
  const active = (to:string) => pathname===to || (to==="/stugor" && (pathname.startsWith("/stuga/")||["/gruppboende","/husvagnsplatser"].includes(pathname))) || (to==="/aktiviteter" && pathname.startsWith("/aktiviteter/"));
  return <nav aria-label="Huvudmeny" className={`fixed inset-x-0 top-0 z-50 transition-all ${solid?"bg-card/95 backdrop-blur-md border-b border-border shadow-sm":"bg-transparent"}`}>
    <div className="container mx-auto flex items-center justify-between gap-5 py-4 px-6">
      <Link to="/" className={`flex shrink-0 items-center gap-2 ${solid?"text-primary":"text-primary-foreground"}`}><Mountain className="h-6 w-6"/><span className="font-heading text-lg font-bold">{t.edit("Tänndalsvallen")}</span></Link>
      <div className="hidden lg:flex items-center gap-5 xl:gap-7">
        {menu.map(l=><NavLink key={l.to} to={l.to} end={l.to==="/"} className={`text-sm font-medium whitespace-nowrap py-1 border-b-2 transition-colors ${solid?"text-foreground":"text-primary-foreground"} ${active(l.to)?"border-accent":"border-transparent hover:border-current"}`}>{t.edit(l.label)}</NavLink>)}
        <NavLink to="/priser" className="text-sm whitespace-nowrap rounded-lg bg-accent px-4 py-2.5 font-semibold text-accent-foreground">{t.edit("Boka boende")}</NavLink>
      </div>
      <button aria-label={mobileOpen?"Stäng meny":"Öppna meny"} aria-expanded={mobileOpen} aria-controls="mobile-navigation" className={`lg:hidden ${solid?"text-foreground":"text-primary-foreground"}`} onClick={()=>setMobileOpen(!mobileOpen)}>{mobileOpen?<X className="h-6 w-6"/>:<Menu className="h-6 w-6"/>}</button>
    </div>
    {mobileOpen&&<div id="mobile-navigation" className="lg:hidden bg-card border-t px-6 py-5 max-h-[85vh] overflow-y-auto">
      <div className="grid gap-3 pb-4">{menu.map(l=><Link key={l.to} to={l.to} onClick={()=>setMobileOpen(false)} className={`font-medium ${active(l.to)?"text-accent":"text-foreground"}`}>{t.edit(l.label)}</Link>)}</div>
      <div className="grid gap-3 border-t pt-4">{guestLinks.map(l=><Link key={l.to} to={l.to} onClick={()=>setMobileOpen(false)} className="text-sm text-muted-foreground">{t.edit(l.label)}</Link>)}</div>
      <Link to="/priser" className="block rounded-lg bg-accent text-accent-foreground text-center font-semibold py-3 mt-5">{t.edit("Boka boende")}</Link>
    </div>}
  </nav>;
};
export default Navbar;
