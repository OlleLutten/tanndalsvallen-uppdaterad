import {useEffect,useState} from "react";
import {api} from "@/lib/api";
import type {Site,Booking} from "@/data/models";
import {Panel} from "@/components/AdminFields";
import {Link} from "react-router-dom";
export default function AdminDashboard(){
 const [site,setSite]=useState<Site|null>(null),[bookings,setBookings]=useState<Booking[]>([]),[error,setError]=useState("");
 useEffect(()=>{Promise.all([api<Site>("/admin/site"),api<Booking[]>("/admin/bookings")]).then(([s,b])=>{setSite(s);setBookings(b);}).catch(e=>setError(e.message));},[]);
 return <div className="max-w-5xl space-y-5"><h1 className="font-heading text-3xl font-semibold">Översikt</h1>{error&&<p className="text-destructive">{error}</p>}{!site&&!error?<p>Laddar…</p>:<><div className="grid sm:grid-cols-3 gap-4">{[{label:"Nya förfrågningar",value:bookings.filter(b=>b.status==="pending").length,to:"/admin/bookings"},{label:"Bekräftade bokningar",value:bookings.filter(b=>b.status==="confirmed").length,to:"/admin/bookings"},{label:"Publicerade boenden",value:site?.cabins.filter(c=>!c.hidden).length,to:"/admin/cabins"}].map(x=><Link key={x.label} to={x.to}><Panel><p className="text-sm text-muted-foreground">{x.label}</p><p className="font-heading text-3xl font-semibold text-primary">{x.value}</p></Panel></Link>)}</div><Panel><h2 className="font-heading text-xl font-semibold">Kom igång</h2><ol className="list-decimal pl-5 text-sm space-y-2"><li>Lägg in befintliga bokningar och blockerade datum.</li><li>Kontrollera priser, villkor och texter.</li><li>Gör en säkerhetskopia under Inställningar.</li></ol><p className="text-sm text-muted-foreground">Ändringar sparas lokalt och publiceras direkt. Inga uppgifter skickas till Lovable eller Supabase.</p></Panel></>}</div>;
}
