import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { sv } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type Booking = Database["public"]["Tables"]["bookings"]["Row"];

const statusLabels: Record<string, string> = {
  pending: "Väntande",
  confirmed: "Bekräftad",
  cancelled: "Avbokad",
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const AdminBookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchBookings = async () => {
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) setBookings(data);
    setLoading(false);
  };

  useEffect(() => { fetchBookings(); }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) {
      toast({ title: "Fel", description: "Kunde inte uppdatera status.", variant: "destructive" });
    } else {
      toast({ title: "Uppdaterad", description: `Status ändrad till ${statusLabels[status]}.` });
      fetchBookings();
    }
  };

  const deleteBooking = async (id: string) => {
    if (!confirm("Vill du ta bort denna bokning?")) return;
    await supabase.from("bookings").delete().eq("id", id);
    fetchBookings();
  };

  if (loading) return <p className="text-muted-foreground">Laddar bokningar...</p>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground mb-6">Bokningar</h1>
      {bookings.length === 0 ? (
        <p className="text-muted-foreground">Inga bokningar ännu.</p>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="font-semibold text-foreground">{b.guest_name}</h3>
                  <p className="text-sm text-muted-foreground">{b.email} · {b.phone}</p>
                  <p className="text-sm text-muted-foreground">
                    Stuga: <strong>{b.cabin_name || "–"}</strong>
                  </p>
                  {b.check_in && b.check_out && (
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(b.check_in), "d MMM yyyy", { locale: sv })} – {format(new Date(b.check_out), "d MMM yyyy", { locale: sv })}
                    </p>
                  )}
                  {b.message && <p className="text-sm text-muted-foreground mt-2 italic">"{b.message}"</p>}
                  <p className="text-xs text-muted-foreground">
                    Skapad: {format(new Date(b.created_at), "d MMM yyyy HH:mm", { locale: sv })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Select value={b.status} onValueChange={(v) => updateStatus(b.id, v)}>
                    <SelectTrigger className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Väntande</SelectItem>
                      <SelectItem value="confirmed">Bekräftad</SelectItem>
                      <SelectItem value="cancelled">Avbokad</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="destructive" size="sm" onClick={() => deleteBooking(b.id)}>
                    Ta bort
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
