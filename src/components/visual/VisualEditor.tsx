import {useEffect,useMemo,useRef,useState,type ReactNode} from "react";
import {useLocation,Link} from "react-router-dom";
import {useQueryClient} from "@tanstack/react-query";
import {Check,Eye,ImagePlus,MousePointer2,Pencil,Save,Settings,Undo2,X} from "lucide-react";
import {useAuth} from "@/hooks/useAuth";
import {useSite,SitePreviewProvider} from "@/hooks/useSite";
import {api,upload} from "@/lib/api";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Textarea} from "@/components/ui/textarea";
import {PriceEditor} from "@/components/AdminFields";
import type {Site,Price} from "@/data/models";
import textFields from "@/data/text-fields.json";
import {VisualModeContext,type EditField,textField,photoField,cabinField,activityField,contactField} from "./VisualBindings";
import {readField,writeField,diffSite,changeCount} from "./draft";
import {ResortEditor} from "./ResortEditor";
const groups:Record<string,string[]>={
 "/":["Startsida","Startsida – toppbild","Skidortskarta"],"/stugor":["Boende","Utrustning"],"/aktiviteter":["Aktiviteter – översikt"],"/aktiviteter/vinter":["Aktiviteter – översikt"],
 "/om-oss":["Om stugbyn"],"/gruppboende":["Gruppboende"],"/husvagnsplatser":["Husvagn"],"/priser":["Priser och villkor"],"/bra-att-veta":["Vanliga frågor"],"/hitta-hit":["Hitta hit","Resa hit"],"/vader-vaglag":["Väder och väglag"],"/galleri":["Galleri"],"/kontakt":["Kontakt"]
};
const photoKeys:Record<string,[string,number,string][]>={"/":[["vinter",1,"Vinterbild"],["sommar",2,"Sommarbild"],["grillhus",1,"Grillhus"]],"/om-oss":[["sommar",2,"Hamrafjället"],["grillhus",1,"Grillhus"]],"/gruppboende":[["rodfjallet",1,"Rödfjället"]],"/vader-vaglag":[["vinter",1,"Vinterbild"]],"/galleri":[["sommar",2,"Hamrafjället"],["fiske",1,"Tännån"],["fiske",2,"Fjällvatten"],["vinter",1,"Längdspåren"],["vinter",2,"Skenörens topp"],["grillhus",1,"Grillhus"]]};
function labelFor(f:EditField){return f.label||(f.kind==="text"?f.original:f.kind==="photo"?f.key:"Startsidesbild");}
function pageFields(site:Site,path:string):EditField[]{
 const selectedGroups=[...(groups[path]|| (path.startsWith("/stuga/")?["Boendesidor","Bokningsformulär"]:path.startsWith("/aktiviteter/")?["Aktivitetssidor"]:[])), "Kontaktkort","Meny","Sidfot"];
 const out:EditField[]=[];
 if(path==="/")out.push({kind:"hero",label:"Startsidesbild"},{kind:"resorts",label:"Skidorter och bilavstånd"});
 if(path==="/priser")out.push({kind:"otherPrices",label:"Övriga priser och tillägg"});
 for(const p of photoKeys[path]||[])out.push(photoField(...p));
 const c=site.cabins.find(x=>path==="/stuga/"+x.slug);
 if(c){
  out.push(cabinField(c.slug,["name"],"Boendets namn"),cabinField(c.slug,["bedLabel"],"Bäddbeskrivning"),cabinField(c.slug,["description"],"Kort beskrivning"),cabinField(c.slug,["longDescription"],"Lång beskrivning"),cabinField(c.slug,["prices"],"Prislista","prices"),cabinField(c.slug,["plan"],"Planritning","pdf"));
  c.images.forEach((_,i)=>out.push(cabinField(c.slug,["images",i],"Bild "+(i+1),"image")));
  c.amenities.forEach((_,i)=>out.push(cabinField(c.slug,["amenities",i],"Utrustning "+(i+1))));
  c.extras.forEach((_,i)=>out.push(cabinField(c.slug,["extras",i],"Bra att veta "+(i+1))));
  c.details.forEach((_,i)=>{out.push(cabinField(c.slug,["details",i,"label"],"Detalj "+(i+1)+" – etikett"),cabinField(c.slug,["details",i,"value"],"Detalj "+(i+1)+" – värde"));});
 }
 const a=site.activities.find(x=>path==="/aktiviteter/"+x.slug);
 if(a){out.push(activityField(a.slug,["title"],"Aktivitetens rubrik"),activityField(a.slug,["intro"],"Ingress"),activityField(a.slug,["image"],"Aktivitetsbild","image"),activityField(a.slug,["imageAlt"],"Bildbeskrivning"));
 a.sections.forEach((_,i)=>out.push(activityField(a.slug,["sections",i,"heading"],"Avsnitt "+(i+1)+" – rubrik"),activityField(a.slug,["sections",i,"text"],"Avsnitt "+(i+1)+" – text")));
 (a.resources||[]).forEach((_,i)=>out.push(activityField(a.slug,["resources",i,"label"],"Länk "+(i+1)+" – etikett"),activityField(a.slug,["resources",i,"href"],"Länk "+(i+1)+" – adress")));}
 out.push(contactField("name","Kontaktperson"),contactField("phone","Telefon"),contactField("address","Besöksadress"),contactField("map","Kartlänk"));
 for(const group of selectedGroups)for(const original of (textFields[group]||[]))out.push(textField(group,original));
 return out;
}
export default function VisualEditor({children}:{children:ReactNode}){
 const auth=useAuth(),site=useSite(),qc=useQueryClient(),{pathname}=useLocation();
 const [base,setBase]=useState<Site|null>(null),[draft,setDraft]=useState<Site|null>(null),[selected,setSelected]=useState<EditField|null>(null),[panel,setPanel]=useState(false),[search,setSearch]=useState(""),[busy,setBusy]=useState(false),[uploading,setUploading]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[preview,setPreview]=useState(false);
 const active=!!draft&&!!base&&auth.isAdmin;
 const editActive=active&&!preview;
 const dirty=active?changeCount(base!,draft!):0;
 const previewSite=useMemo(()=>draft?{...draft,cabins:draft.cabins.filter(c=>!c.hidden)}:site,[draft,site]);
 const fields=useMemo(()=>active?pageFields(draft!,pathname):[],[active,draft,pathname]);
 const value=selected&&draft?readField(draft,selected):null;
 const fileInput=useRef<HTMLInputElement>(null);
 useEffect(()=>{setSelected(null);setSearch("");},[pathname]);
 useEffect(()=>{if(!auth.isAdmin){setBase(null);setDraft(null);setPanel(false);}},[auth.isAdmin]);
 useEffect(()=>{if(!dirty)return;const guard=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue="";};window.addEventListener("beforeunload",guard);return()=>window.removeEventListener("beforeunload",guard);},[dirty]);
 async function start(){setBusy(true);setError("");setNotice("");try{const current=await api<Site>("/admin/site");setBase(current);setDraft(structuredClone(current));setSelected(null);setPanel(true);setPreview(false);}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 function select(field:EditField){if(!editActive||busy||uploading)return;setSelected(field);setPanel(true);setSearch("");}
 function update(field:EditField,v:unknown){setDraft(d=>d?writeField(d,field,v):d);}
 function finish(){setBase(null);setDraft(null);setSelected(null);setPanel(false);setPreview(false);setError("");}
 async function save(){
  if(!base||!draft)return;
  setBusy(true);setError("");
  try{
   const saved=await api<Site>("/admin/visual","PUT",diffSite(base,draft));
   qc.setQueryData(["site"],saved);
   finish();setNotice("Ändringarna är sparade och publicerade.");
  }catch(e){setError((e as Error).message);setPanel(true);}finally{setBusy(false);}
 }
 function cancel(){if(dirty&&!window.confirm("Kasta alla osparade ändringar?"))return;finish();setNotice("Redigeringen avslutades utan att publiceras.");}
 const fileKind=selected&&(selected.kind==="hero"||selected.kind==="photo"||(selected.kind==="cabin"||selected.kind==="activity")&&["image","pdf"].includes(selected.format||""));
 const isPdf=selected?.kind==="cabin"&&selected.format==="pdf";
 const isPrices=selected&&(selected.kind==="otherPrices"||(selected.kind==="cabin"&&selected.format==="prices"));
 const chooseFile=async(f:File)=>{if(!selected)return;const target=selected;setUploading(true);setError("");try{update(target,await upload(f));}catch(e){setError((e as Error).message);}finally{setUploading(false);}};
 return <VisualModeContext.Provider value={{active:editActive,select}}>
  <SitePreviewProvider site={active?previewSite:site}>
    <div className={editActive?"visual-editing":""} onClickCapture={e=>{
      if(!active)return;
      const element=e.target instanceof Element?e.target:null;
      const bound=editActive?element?.closest<HTMLElement>("[data-visual-ref]"):null;
      if(bound){e.preventDefault();e.stopPropagation();try{select(JSON.parse(bound.dataset.visualRef!));}catch{}return;}
      if(element?.closest("form button[type=submit],form input[type=submit]")){e.preventDefault();e.stopPropagation();}
      const a=element?.closest("a");if(a&&(!a.href.startsWith(window.location.origin+"/")||a.pathname.startsWith("/admin")||a.target==="_blank")){e.preventDefault();e.stopPropagation();}
    }} onSubmitCapture={e=>{if(active){e.preventDefault();e.stopPropagation();}}} onKeyDownCapture={e=>{
      if(!editActive||!["Enter"," "].includes(e.key))return;const el=e.target instanceof HTMLElement?e.target.closest<HTMLElement>("[data-visual-ref]"):null;if(el){e.preventDefault();e.stopPropagation();select(JSON.parse(el.dataset.visualRef!));}
    }}>
     {children}
     {active&&<div className="h-24" aria-hidden="true"/>}
    </div>
  </SitePreviewProvider>
  {auth.isAdmin&&!active&&<div className="fixed bottom-5 right-4 sm:right-6 z-[90] flex flex-col items-end gap-2">
   {(notice||error)&&<p role="status" className="max-w-xs rounded-xl border bg-card p-3 text-sm shadow-lg">{error||notice}<button className="ml-2" aria-label="Stäng meddelande" onClick={()=>{setNotice("");setError("");}}>×</button></p>}
   <Button onClick={start} disabled={busy} className="rounded-full h-12 px-5 shadow-xl gap-2"><Pencil className="h-4 w-4"/>{busy?"Öppnar…":"Redigera sidan"}</Button>
  </div>}
  {active&&<>
   <div className="fixed inset-x-0 bottom-0 z-[100] bg-card/95 backdrop-blur border-t shadow-[0_-8px_28px_rgba(0,0,0,.1)]">
    <div className="container mx-auto px-3 py-3 flex flex-wrap items-center justify-between gap-2">
     <div className="flex items-center gap-2 text-sm"><span className="rounded-full bg-primary text-primary-foreground p-2"><Pencil className="w-4 h-4"/></span><div><strong>{preview?"Förhandsvisning":"Redigeringsläge"}</strong><p className="text-xs text-muted-foreground">{dirty?"Osparade ändringar":"Inga osparade ändringar"}</p></div></div>
     <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={()=>{setPreview(p=>!p);setPanel(preview);}}><Eye className="h-4 w-4 mr-1"/>{preview?"Redigera":"Förhandsvisa"}</Button>{!preview&&<Button variant="outline" size="sm" onClick={()=>{setPanel(p=>!p);setSelected(null);}}>Sidans fält</Button>}<Button variant="ghost" size="sm" disabled={busy||uploading} onClick={cancel}>Avbryt</Button><Button size="sm" onClick={save} disabled={!dirty||busy||uploading}><Save className="h-4 w-4 mr-1"/>{busy?"Sparar…":"Publicera"}</Button></div>
    </div>
    {error&&<p role="alert" className="px-4 pb-2 text-sm text-destructive">{error}</p>}
   </div>
   {panel&&!preview&&<aside aria-label="Visuell redigerare" className="fixed bottom-28 sm:bottom-20 right-2 sm:right-5 z-[99] w-[calc(100%-1rem)] sm:w-[390px] max-h-[60vh] sm:max-h-[72vh] flex flex-col rounded-2xl border bg-card shadow-2xl overflow-hidden">
    <div className="p-3.5 border-b flex items-center justify-between"><div className="flex items-center gap-2"><MousePointer2 className="h-4 w-4 text-accent"/><strong className="text-sm">{selected?"Redigera markerat":"Redigera sidan"}</strong></div><div className="flex gap-1">{selected&&<Button size="sm" variant="ghost" onClick={()=>setSelected(null)}>Alla fält</Button>}<Button size="icon" variant="ghost" aria-label="Dölj redigeraren" onClick={()=>setPanel(false)}><X className="h-4 w-4"/></Button></div></div>
    <div className="overflow-y-auto overscroll-contain p-4 space-y-3">
    {!selected?<><p className="text-sm text-muted-foreground">Klicka på text eller bild i sidan, eller välj ett fält nedan. Ändringar visas direkt.</p><Input aria-label="Sök på sidan" placeholder="Sök bland sidans texter och bilder" value={search} onChange={e=>setSearch(e.target.value)}/><div className="divide-y border rounded-xl max-h-80 overflow-y-auto">{fields.filter(f=>(labelFor(f)+" "+String(readField(draft!,f))).toLowerCase().includes(search.toLowerCase())).map((f,i)=><button type="button" className="w-full text-left px-3 py-2.5 hover:bg-secondary" key={i} onClick={()=>select(f)}><p className="font-medium text-sm line-clamp-2">{labelFor(f)}</p>{f.kind==="text"&&<p className="text-xs text-muted-foreground">{f.group}</p>}</button>)}</div><Link to="/admin" onClick={e=>{if(dirty&&!confirm("Lämna redigeringsläget och kasta osparade ändringar?"))e.preventDefault();}} className="text-sm text-accent flex items-center gap-2"><Settings className="h-4 w-4"/> Öppna administrationen</Link></>:
    <><p className="text-xs font-medium text-muted-foreground">{selected.kind==="text"?selected.group:labelFor(selected)}</p>
     {selected.kind==="resorts"?<ResortEditor resorts={draft!.skiResorts} onChange={v=>update(selected,v)}/>:
     isPrices?<PriceEditor prices={(value||[]) as Price[]} onChange={v=>update(selected,v)}/>:
     fileKind?<div className="space-y-3">{value&&(isPdf?<a href={String(value)} target="_blank" rel="noreferrer" className="underline text-sm">Öppna planritning</a>:<img src={String(value)} alt="Förhandsvisning" className="aspect-video w-full object-contain bg-secondary rounded-lg"/>)}
      <input ref={fileInput} type="file" accept={isPdf?"application/pdf":"image/jpeg,image/png,image/webp"} className="sr-only" aria-label="Ladda upp ersättningsfil" disabled={uploading||busy} onChange={e=>{const f=e.target.files?.[0];if(f)chooseFile(f);e.target.value="";}}/>
      <Button variant="outline" disabled={uploading||busy} onClick={()=>fileInput.current?.click()} className="w-full"><ImagePlus className="h-4 w-4 mr-2"/>{uploading?"Laddar upp…":isPdf?"Välj ny PDF":"Välj ny bild"}</Button><p className="text-xs text-muted-foreground">Max 15 MB. Ändringen syns bara för dig tills du publicerar.</p></div>:
     <label className="block text-sm font-medium space-y-2"><span>{selected.kind==="text"?"Text":labelFor(selected)}</span><Textarea aria-label="Redigera text" autoFocus key={JSON.stringify(selected)} rows={Math.min(9,Math.max(3,Math.ceil(String(value??"").length/45)))} value={String(value??"")} disabled={busy} onChange={e=>update(selected,e.target.value)}/></label>}
     {selected.kind!=="resorts"&&<Button variant="ghost" size="sm" disabled={busy||uploading} onClick={()=>update(selected,readField(base!,selected))}><Undo2 className="h-4 w-4 mr-1"/> Återställ från publicerad sida</Button>}
     <p className="text-xs flex gap-1.5 items-center text-muted-foreground"><Check className="h-3.5 w-3.5 text-accent"/> Förhandsvisningen uppdateras direkt.</p>
    </>}
    </div>
   </aside>}
  </>}
 </VisualModeContext.Provider>;
}
