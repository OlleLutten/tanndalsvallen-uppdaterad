import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, GripVertical, ImagePlus, X } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type CabinRow = Database["public"]["Tables"]["cabins"]["Row"];

interface CabinForm {
  id?: string;
  slug: string;
  name: string;
  description: string;
  long_description: string;
  beds: number;
  amenities: string[];
  details: { label: string; value: string }[];
  extras: string[];
  images: string[];
  display_order: number;
}

const emptyCabin: CabinForm = {
  slug: "",
  name: "",
  description: "",
  long_description: "",
  beds: 2,
  amenities: [],
  details: [],
  extras: [],
  images: [],
  display_order: 0,
};

const rowToCabinForm = (row: CabinRow): CabinForm => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  description: row.description,
  long_description: row.long_description,
  beds: row.beds,
  amenities: (row.amenities as string[]) || [],
  details: (row.details as { label: string; value: string }[]) || [],
  extras: (row.extras as string[]) || [],
  images: (row.images as string[]) || [],
  display_order: row.display_order,
});

const AdminCabins = () => {
  const [cabins, setCabins] = useState<CabinForm[]>([]);
  const [editing, setEditing] = useState<CabinForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const fetchCabins = async () => {
    const { data } = await supabase.from("cabins").select("*").order("display_order");
    if (data) setCabins(data.map(rowToCabinForm));
    setLoading(false);
  };

  useEffect(() => { fetchCabins(); }, []);

  const handleSave = async () => {
    if (!editing) return;
    const payload = {
      slug: editing.slug,
      name: editing.name,
      description: editing.description,
      long_description: editing.long_description,
      beds: editing.beds,
      amenities: editing.amenities as unknown as Database["public"]["Tables"]["cabins"]["Insert"]["amenities"],
      details: editing.details as unknown as Database["public"]["Tables"]["cabins"]["Insert"]["details"],
      extras: editing.extras as unknown as Database["public"]["Tables"]["cabins"]["Insert"]["extras"],
      images: editing.images as unknown as Database["public"]["Tables"]["cabins"]["Insert"]["images"],
      display_order: editing.display_order,
    };

    if (editing.id) {
      const { error } = await supabase.from("cabins").update(payload).eq("id", editing.id);
      if (error) { toast({ title: "Fel", description: error.message, variant: "destructive" }); return; }
    } else {
      const { error } = await supabase.from("cabins").insert(payload);
      if (error) { toast({ title: "Fel", description: error.message, variant: "destructive" }); return; }
    }
    toast({ title: "Sparat!" });
    setEditing(null);
    fetchCabins();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Ta bort stugan?")) return;
    await supabase.from("cabins").delete().eq("id", id);
    fetchCabins();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !editing) return;
    setUploading(true);
    const newImages = [...editing.images];
    for (const file of Array.from(e.target.files)) {
      const ext = file.name.split(".").pop();
      const path = `${editing.slug || "new"}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("cabin-images").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("cabin-images").getPublicUrl(path);
        newImages.push(data.publicUrl);
      }
    }
    setEditing({ ...editing, images: newImages });
    setUploading(false);
  };

  const removeImage = (index: number) => {
    if (!editing) return;
    setEditing({ ...editing, images: editing.images.filter((_, i) => i !== index) });
  };

  if (loading) return <p className="text-muted-foreground">Laddar stugor...</p>;

  if (editing) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-heading text-2xl font-bold text-foreground">
            {editing.id ? "Redigera stuga" : "Ny stuga"}
          </h1>
          <Button variant="outline" onClick={() => setEditing(null)}>Avbryt</Button>
        </div>
        <div className="bg-card rounded-xl p-6 shadow-sm border border-border space-y-5 max-w-2xl">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Namn</label>
              <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Slug (URL)</label>
              <Input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Kort beskrivning</label>
            <Textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={2} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Lång beskrivning</label>
            <Textarea value={editing.long_description} onChange={(e) => setEditing({ ...editing, long_description: e.target.value })} rows={4} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Antal bäddar</label>
              <Input type="number" value={editing.beds} onChange={(e) => setEditing({ ...editing, beds: parseInt(e.target.value) || 0 })} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Sorteringsordning</label>
              <Input type="number" value={editing.display_order} onChange={(e) => setEditing({ ...editing, display_order: parseInt(e.target.value) || 0 })} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Utrustning (kommaseparerad)</label>
            <Input
              value={editing.amenities.join(", ")}
              onChange={(e) => setEditing({ ...editing, amenities: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
              placeholder="WC/dusch, Bastu, TV"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Extras (en per rad)</label>
            <Textarea
              value={editing.extras.join("\n")}
              onChange={(e) => setEditing({ ...editing, extras: e.target.value.split("\n").filter(Boolean) })}
              rows={3}
              placeholder="Fritt tillgång till grillhus..."
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Detaljer</label>
            {editing.details.map((d, i) => (
              <div key={i} className="flex gap-2 items-center">
                <Input
                  value={d.label}
                  onChange={(e) => {
                    const details = [...editing.details];
                    details[i] = { ...details[i], label: e.target.value };
                    setEditing({ ...editing, details });
                  }}
                  placeholder="Etikett"
                  className="w-1/3"
                />
                <Input
                  value={d.value}
                  onChange={(e) => {
                    const details = [...editing.details];
                    details[i] = { ...details[i], value: e.target.value };
                    setEditing({ ...editing, details });
                  }}
                  placeholder="Värde"
                />
                <Button variant="ghost" size="icon" onClick={() => {
                  setEditing({ ...editing, details: editing.details.filter((_, j) => j !== i) });
                }}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => setEditing({ ...editing, details: [...editing.details, { label: "", value: "" }] })}>
              <Plus className="h-4 w-4 mr-1" /> Lägg till detalj
            </Button>
          </div>

          {/* Images */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Bilder</label>
            <div className="flex flex-wrap gap-3">
              {editing.images.map((img, i) => (
                <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden group">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <button
                    onClick={() => removeImage(i)}
                    className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              <label className="w-24 h-24 rounded-lg border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-accent transition-colors">
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
                <ImagePlus className="h-6 w-6 text-muted-foreground" />
              </label>
            </div>
            {uploading && <p className="text-sm text-muted-foreground">Laddar upp...</p>}
          </div>

          <Button onClick={handleSave} className="w-full">Spara stuga</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">Stugor</h1>
        <Button onClick={() => setEditing({ ...emptyCabin })}>
          <Plus className="h-4 w-4 mr-2" /> Ny stuga
        </Button>
      </div>
      {cabins.length === 0 ? (
        <p className="text-muted-foreground">Inga stugor i databasen. Lägg till en!</p>
      ) : (
        <div className="space-y-3">
          {cabins.map((cabin) => (
            <div key={cabin.id} className="bg-card rounded-xl p-5 shadow-sm border border-border flex items-center justify-between">
              <div className="flex items-center gap-4">
                <GripVertical className="h-4 w-4 text-muted-foreground" />
                {cabin.images.length > 0 && (
                  <img src={cabin.images[0]} alt="" className="w-16 h-12 object-cover rounded-lg" />
                )}
                <div>
                  <h3 className="font-semibold text-foreground">{cabin.name}</h3>
                  <p className="text-sm text-muted-foreground">{cabin.beds} bäddar · /{cabin.slug}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditing(cabin)}>Redigera</Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(cabin.id!)}>Ta bort</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCabins;
