import { useState } from "react";
import { format, startOfDay } from "date-fns";
import { useCabinAvailability } from "@/hooks/useCabinAvailability";
import { isOccupiedNight, isValidStay, overlapsOccupiedStay } from "@/lib/availability";
import { sv } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import AvailabilityDay from "@/components/AvailabilityDay";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface BookingFormProps {
  cabinName: string;
}

const BookingForm = ({ cabinName }: BookingFormProps) => {
  const [checkIn, setCheckIn] = useState<Date>();
  const [checkOut, setCheckOut] = useState<Date>();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();
  const availability = useCabinAvailability(cabinName);
  const occupied = availability.data ?? [];
  const [dateError, setDateError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (!checkIn || !checkOut || !isValidStay(checkIn, checkOut, occupied)) {
      setDateError("Välj en ledig period med utcheckning efter incheckning.");
      return;
    }
    setSubmitting(true);
    setDateError("");
    try {
    const fresh = await availability.refetch();
    if (fresh.error || !fresh.data) throw new Error("Availability unavailable");
    if (!isValidStay(checkIn, checkOut, fresh.data)) {
      setDateError("Datumen är inte längre lediga. Välj en annan period.");
      return;
    }

    const { error } = await supabase.from("bookings").insert({
      cabin_name: cabinName,
      guest_name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      message: message.trim(),
      check_in: checkIn ? format(checkIn, "yyyy-MM-dd") : null,
      check_out: checkOut ? format(checkOut, "yyyy-MM-dd") : null,
    });

    if (error) {
      if (error.code === "23P01") {
        await availability.refetch();
        setDateError("Datumen är inte längre lediga. Välj en annan period.");
      } else {
        toast({ title: "Fel", description: "Kunde inte skicka förfrågan. Försök igen.", variant: "destructive" });
      }
    } else {
      toast({
        title: "Förfrågan skickad!",
        description: `Tack ${name}, vi återkommer så snart vi kan angående ${cabinName}.`,
      });
      setCheckIn(undefined);
      setCheckOut(undefined);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    }
    } catch {
      toast({ title: "Kunde inte kontrollera lediga datum", description: "Försök igen eller kontakta Gunilla.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const today = startOfDay(new Date());

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h3 className="font-heading text-xl font-semibold text-foreground">
        Skicka bokningsförfrågan
      </h3>

      <p className="text-sm text-muted-foreground">Välj in- och utcheckning. Förfrågan blir en bokning först när Gunilla bekräftar den.</p>
      {availability.isPending ? <p role="status" className="text-sm text-muted-foreground">Laddar lediga datum...</p> : availability.isError ? <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm"><p>Lediga datum kunde inte hämtas. Försök igen eller kontakta Gunilla.</p><Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => availability.refetch()}>Försök igen</Button></div> : <div className="flex items-center gap-2 text-sm text-muted-foreground"><span aria-hidden="true" className="h-3 w-3 rounded-sm bg-destructive/20 border border-destructive/40" />Markerade datum är upptagna (bekräftade bokningar).</div>}
      {dateError && <p role="alert" className="text-sm text-destructive">{dateError}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="booking-check-in" className="text-sm font-medium text-foreground font-body">Incheckning</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="booking-check-in"
                disabled={!availability.isSuccess || availability.isFetching || submitting}
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal font-body",
                  !checkIn && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {checkIn ? format(checkIn, "d MMM yyyy", { locale: sv }) : "Välj datum"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={checkIn}
                onSelect={(date) => { setCheckIn(date); setCheckOut(undefined); setDateError(""); }}
                components={{ Day: AvailabilityDay }}
                labels={{ labelNext: () => "Nästa månad", labelPrevious: () => "Föregående månad" }}
                locale={sv}
                toMonth={availability.to}
                modifiers={{ occupied: (date) => isOccupiedNight(date, occupied) }}
                modifiersClassNames={{ occupied: "!bg-destructive/15 !text-destructive line-through !opacity-100" }}
                disabled={(date) => date < today || date > availability.to || isOccupiedNight(date, occupied)}
                initialFocus
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="booking-check-out" className="text-sm font-medium text-foreground font-body">Utcheckning</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="booking-check-out"
                disabled={!checkIn || !availability.isSuccess || availability.isFetching || submitting}
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal font-body",
                  !checkOut && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {checkOut ? format(checkOut, "d MMM yyyy", { locale: sv }) : "Välj datum"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={checkOut}
                onSelect={(date) => { setCheckOut(date); setDateError(""); }}
                components={{ Day: AvailabilityDay }}
                labels={{ labelNext: () => "Nästa månad", labelPrevious: () => "Föregående månad" }}
                locale={sv}
                defaultMonth={checkIn}
                toMonth={availability.to}
                modifiers={{ occupied: (date) => isOccupiedNight(date, occupied) }}
                modifiersClassNames={{ occupied: "!bg-destructive/15 !text-destructive line-through !opacity-100" }}
                disabled={(date) => !checkIn || date <= checkIn || date > availability.to || overlapsOccupiedStay(checkIn, date, occupied)}
                initialFocus
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Du kan anlända när en annan gäst checkar ut, och checka ut när nästa gäst anländer. För datum längre fram, kontakta Gunilla.</p>

      <div className="space-y-1.5">
        <label htmlFor="booking-name" className="text-sm font-medium text-foreground font-body">Namn</label>
        <Input id="booking-name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Ditt namn" className="font-body" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="booking-email" className="text-sm font-medium text-foreground font-body">E-post</label>
          <Input type="email" id="booking-email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="din@epost.se" className="font-body" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="booking-phone" className="text-sm font-medium text-foreground font-body">Telefon</label>
          <Input type="tel" id="booking-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="070-123 45 67" className="font-body" />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="booking-message" className="text-sm font-medium text-foreground font-body">Meddelande</label>
        <Textarea id="booking-message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Berätta gärna om ert sällskap och eventuella önskemål..." rows={4} className="font-body" />
      </div>

      <p className="text-xs text-muted-foreground">Dina kontaktuppgifter och önskade datum skickas till stugbyn för att hantera förfrågan. Kontakta Gunilla om du har frågor om hur uppgifterna hanteras.</p>

      <Button type="submit" disabled={submitting || !availability.isSuccess || availability.isFetching || !checkIn || !checkOut} className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-body font-semibold">
        {submitting ? "Skickar..." : "Skicka förfrågan"}
      </Button>
    </form>
  );
};

export default BookingForm;
