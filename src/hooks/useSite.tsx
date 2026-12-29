import { createContext, useContext, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { cabins, photo } from "@/data/cabins";
import { activities } from "@/data/activities";
import { contact, usefulLinks } from "@/data/site";
import type { Site } from "@/data/models";
import { skiResorts } from "@/data/ski-resorts";
import { Editable, textField } from "@/components/visual/VisualBindings";
export const defaultSite: Site = { cabins, activities, contact, usefulLinks, texts:{}, photos:{}, heroImage:"/originalbilder/startsida.jpg", otherPrices:[], skiResorts };
const Context = createContext<Site>(defaultSite);
export function SiteProvider({children}:{children:ReactNode}) {
  const query = useQuery({queryKey:["site"], queryFn:()=>api<Site>("/site"), staleTime:0, refetchOnWindowFocus:true, retry:1});
  return <Context.Provider value={query.data || defaultSite}>{query.isError&&<div role="alert" className="fixed bottom-0 inset-x-0 z-[100] bg-primary text-primary-foreground p-3 text-center text-sm">Uppdaterat innehåll kunde inte hämtas. Ladda om sidan eller kontakta stugbyn.</div>}{children}</Context.Provider>;
}
export function SitePreviewProvider({site,children}:{site:Site;children:ReactNode}){return <Context.Provider value={site}>{children}</Context.Provider>;}
export function useSite() { return useContext(Context); }
export function usePhoto(){const {photos}=useSite();return (slug:string,n=1)=>photos?.[slug+"-"+n]||photo(slug,n);}
export function useText(group:string) {
  const {texts}=useSite();
  const read=(value:string)=>texts[group+":"+value] ?? value;
  return Object.assign(read,{edit:(value:string)=><Editable field={textField(group,value)}>{read(value)}</Editable>});
}
export function useRefreshSite() {
  const qc=useQueryClient();
  return ()=>qc.invalidateQueries({queryKey:["site"]});
}
