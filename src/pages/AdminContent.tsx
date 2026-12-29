import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type SiteContent = Database["public"]["Tables"]["site_content"]["Row"];

interface ContentSection {
  section_key: string;
  label: string;
  fields: { key: string; label: string; type: "text" | "textarea" }[];
}

const sections: ContentSection[] = [
  {
    section_key: "hero",
    label: "Hjältesektion",
    fields: [
      { key: "subtitle", label: "Underrubrik", type: "text" },
      { key: "heading", label: "Rubrik", type: "text" },
      { key: "description", label: "Beskrivning", type: "textarea" },
    ],
  },
  {
    section_key: "about",
    label: "Om vallen",
    fields: [
      { key: "heading", label: "Rubrik", type: "text" },
      { key: "paragraph1", label: "Stycke 1", type: "textarea" },
      { key: "paragraph2", label: "Stycke 2", type: "textarea" },
      { key: "paragraph3", label: "Stycke 3", type: "textarea" },
      { key: "signature", label: "Signatur", type: "text" },
    ],
  },
  {
    section_key: "contact",
    label: "Kontakt",
    fields: [
      { key: "name", label: "Kontaktperson", type: "text" },
      { key: "role", label: "Roll", type: "text" },
      { key: "phone", label: "Telefon", type: "text" },
      { key: "address", label: "Adress", type: "text" },
    ],
  },
];

const AdminContent = () => {
  const [data, setData] = useState<Record<string, Record<string, string>>>({});
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchContent = async () => {
      const { data: rows } = await supabase.from("site_content").select("*");
      const mapped: Record<string, Record<string, string>> = {};
      (rows || []).forEach((row) => {
        mapped[row.section_key] = (row.content as Record<string, string>) || {};
      });
      setData(mapped);
      setLoading(false);
    };
    fetchContent();
  }, []);

  const handleSave = async (sectionKey: string) => {
    const content = data[sectionKey] || {};
    const section = sections.find((s) => s.section_key === sectionKey);

    const { data: existing } = await supabase
      .from("site_content")
      .select("id")
      .eq("section_key", sectionKey)
      .maybeSingle();

    const payload = {
      section_key: sectionKey,
      title: section?.label || sectionKey,
      content: content as unknown as Database["public"]["Tables"]["site_content"]["Insert"]["content"],
    };

    if (existing) {
      await supabase.from("site_content").update(payload).eq("id", existing.id);
    } else {
      await supabase.from("site_content").insert(payload);
    }
    toast({ title: "Sparat!", description: `${section?.label} har uppdaterats.` });
  };

  const updateField = (sectionKey: string, fieldKey: string, value: string) => {
    setData((prev) => ({
      ...prev,
      [sectionKey]: { ...(prev[sectionKey] || {}), [fieldKey]: value },
    }));
  };

  if (loading) return <p className="text-muted-foreground">Laddar innehåll...</p>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground mb-6">Redigera innehåll</h1>
      <div className="space-y-8 max-w-2xl">
        {sections.map((section) => (
          <div key={section.section_key} className="bg-card rounded-xl p-6 shadow-sm border border-border space-y-4">
            <h2 className="font-heading text-lg font-semibold text-foreground">{section.label}</h2>
            {section.fields.map((field) => (
              <div key={field.key} className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">{field.label}</label>
                {field.type === "textarea" ? (
                  <Textarea
                    value={data[section.section_key]?.[field.key] || ""}
                    onChange={(e) => updateField(section.section_key, field.key, e.target.value)}
                    rows={3}
                  />
                ) : (
                  <Input
                    value={data[section.section_key]?.[field.key] || ""}
                    onChange={(e) => updateField(section.section_key, field.key, e.target.value)}
                  />
                )}
              </div>
            ))}
            <Button onClick={() => handleSave(section.section_key)}>Spara {section.label.toLowerCase()}</Button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminContent;
