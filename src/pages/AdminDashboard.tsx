import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { CalendarCheck, Home, Clock } from "lucide-react";

const AdminDashboard = () => {
  const [stats, setStats] = useState({ bookings: 0, pending: 0, cabins: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      const [{ count: bookings }, { count: pending }, { count: cabins }] = await Promise.all([
        supabase.from("bookings").select("*", { count: "exact", head: true }),
        supabase.from("bookings").select("*", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("cabins").select("*", { count: "exact", head: true }),
      ]);
      setStats({ bookings: bookings || 0, pending: pending || 0, cabins: cabins || 0 });
    };
    fetchStats();
  }, []);

  const cards = [
    { label: "Totala bokningar", value: stats.bookings, icon: CalendarCheck },
    { label: "Väntande", value: stats.pending, icon: Clock },
    { label: "Stugor", value: stats.cabins, icon: Home },
  ];

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground mb-6">Översikt</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {cards.map((card) => (
          <div key={card.label} className="bg-card rounded-xl p-6 shadow-sm border border-border">
            <div className="flex items-center gap-3 mb-2">
              <card.icon className="h-5 w-5 text-accent" />
              <span className="text-sm text-muted-foreground">{card.label}</span>
            </div>
            <p className="text-3xl font-bold text-foreground">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
