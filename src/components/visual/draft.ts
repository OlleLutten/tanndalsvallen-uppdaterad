import type {Site} from "@/data/models";
import type {EditField} from "./VisualBindings";
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
export function readField(site:Site,field:EditField):unknown{
 switch(field.kind){
  case "text":return site.texts[field.group+":"+field.original]??field.original;
  case "photo":return site.photos[field.key]||"/originalbilder/"+field.key+".jpg";
  case "hero":return site.heroImage;
  case "contact":return site.contact[field.key];
  case "link":return site.usefulLinks[field.key];
  case "resorts":return site.skiResorts;
  case "otherPrices":return site.otherPrices;
  case "cabin":case "activity":{
   const entity=(field.kind==="cabin"?site.cabins:site.activities).find(x=>x.slug===field.slug);
   return field.path.reduce((obj,key)=>obj?.[key],entity as unknown)??(field.format==="prices"?[]:"");
  }
 }
}
export function writeField(site:Site,field:EditField,value:unknown):Site{
 const next=structuredClone(site);
 switch(field.kind){
  case "text":next.texts[field.group+":"+field.original]=String(value);break;
  case "photo":next.photos[field.key]=String(value);break;
  case "hero":next.heroImage=String(value);break;
  case "contact":{
   next.contact[field.key]=String(value);
   if(field.key==="phone"){const digits=String(value).replace(/[^\d+]/g,"");next.contact.tel="tel:"+(digits.startsWith("0")?"+46"+digits.slice(1):digits);}
   break;
  }
  case "link":next.usefulLinks[field.key]=String(value);break;
  case "otherPrices":next.otherPrices=value as Site["otherPrices"];break;
  case "resorts":next.skiResorts=value as Site["skiResorts"];break;
  case "cabin":case "activity":{
   const entity=(field.kind==="cabin"?next.cabins:next.activities).find(x=>x.slug===field.slug);
   if(!entity)return site;
   let target=entity as unknown;
   for(const k of field.path.slice(0,-1)){target=target?.[k];if(!target)return site;}
   target[field.path[field.path.length-1]]=value;
   if("images" in entity)entity.image=entity.images[0];
   break;
  }
 }
 return next;
}
export function diffSite(base:Site,draft:Site){
 const sections:Record<string,{before:unknown;after:unknown}>={};
 for(const k of ["texts","photos","heroImage","contact","usefulLinks","otherPrices","skiResorts"] as const)if(!same(base[k],draft[k]))sections[k]={before:base[k],after:draft[k]};
 const entities=(kind:"cabins"|"activities")=>draft[kind].flatMap(after=>{const before=base[kind].find(x=>x.slug===after.slug);return before&&!same(before,after)?[{slug:after.slug,before,after}]:[];});
 return {sections,cabins:entities("cabins"),activities:entities("activities")};
}
export function changeCount(base:Site,draft:Site){const d=diffSite(base,draft);return Object.keys(d.sections).length+d.cabins.length+d.activities.length;}
