import {createContext,useContext,type ReactNode,type ImgHTMLAttributes} from "react";
export type EditField =
 | {kind:"text";group:string;original:string;label?:string}
 | {kind:"photo";key:string;label?:string}
 | {kind:"hero";label?:string}
 | {kind:"contact";key:"name"|"phone"|"address"|"map";label?:string}
 | {kind:"link";key:string;label?:string}
 | {kind:"cabin"|"activity";slug:string;path:(string|number)[];label:string;format?:"text"|"image"|"pdf"|"prices"}
 | {kind:"otherPrices"|"resorts";label:string};
type VisualMode={active:boolean;select:(field:EditField)=>void};
export const VisualModeContext=createContext<VisualMode>({active:false,select:()=>{}});
export const useVisualMode=()=>useContext(VisualModeContext);
export const textField=(group:string,original:string):EditField=>({kind:"text",group,original});
export const photoField=(slug:string,n=1,label?:string):EditField=>({kind:"photo",key:slug+"-"+n,label});
export const cabinField=(slug:string,path:(string|number)[],label:string,format?:"text"|"image"|"pdf"|"prices"):EditField=>({kind:"cabin",slug,path,label,format});
export const activityField=(slug:string,path:(string|number)[],label:string,format?:"text"|"image"|"pdf"):EditField=>({kind:"activity",slug,path,label,format});
export const contactField=(key:"name"|"phone"|"address"|"map",label?:string):EditField=>({kind:"contact",key,label});
export function Editable({field,children}:{field:EditField;children:ReactNode}){
 const {active}=useVisualMode();
 if(!active)return <>{children}</>;
 return <span data-visual-ref={JSON.stringify(field)} tabIndex={0} className="visual-editable">{children===null||children===undefined||children===""?<span className="text-xs italic">[Tomt fält]</span>:children}</span>;
}
export function EditableImage({field,...props}:ImgHTMLAttributes<HTMLImageElement>&{field:EditField}){
 const {active}=useVisualMode();
 return <img {...props} {...(active?{"data-visual-ref":JSON.stringify(field),tabIndex:0,className:(props.className||"")+" visual-editable visual-editable-image"}:{})}/>;
}
export function EditControl({field,children,className}:{field:EditField;children:ReactNode;className?:string}){
 const mode=useVisualMode();
 return mode.active?<button type="button" className={className||"rounded-md border bg-card px-3 py-2 text-sm text-foreground"} onClick={()=>mode.select(field)}>{children}</button>:null;
}
