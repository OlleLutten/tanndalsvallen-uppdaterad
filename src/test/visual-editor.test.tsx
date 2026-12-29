import {afterEach,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen,waitFor,within} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {QueryClient,QueryClientProvider} from "@tanstack/react-query";
import {AuthProvider} from "@/hooks/useAuth";
import {SiteProvider,defaultSite} from "@/hooks/useSite";
import VisualEditor from "@/components/visual/VisualEditor";
import HeroSection from "@/components/HeroSection";
import SkiResortMap from "@/components/SkiResortMap";
import {project,fitMap,worldSize,visibleTiles} from "@/lib/map-projection";
import {skiResorts} from "@/data/ski-resorts";
import {writeField,diffSite} from "@/components/visual/draft";
const key="Startsida – toppbild:Tänndalsvallens Stugby";
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
function setup(authenticated:boolean){
 let published=structuredClone(defaultSite);
 const requests=vi.fn(async (path:string,init?:RequestInit)=>{
  let result:unknown;
  if(path==="/api/auth/session")result={authenticated,needsSetup:false,email:"owner@example.com"};
  else if(path==="/api/site"||path==="/api/admin/site")result=published;
  else if(path==="/api/admin/visual"){
   const patch=JSON.parse(String(init?.body));
   published={...published,...Object.fromEntries(Object.entries(patch.sections).map(([k,v])=>[k,(v as {after:unknown}).after]))};
   result=published;
  }else if(path==="/api/admin/upload")result={url:"/api/media/test-photo.jpg"};
  else throw Error(path);
  return new Response(JSON.stringify(result),{status:200,headers:{"Content-Type":"application/json"}});
 });
 vi.stubGlobal("fetch",requests);
 const qc=new QueryClient({defaultOptions:{queries:{retry:false}}});
 render(<QueryClientProvider client={qc}><SiteProvider><AuthProvider><MemoryRouter><VisualEditor><HeroSection/><SkiResortMap/></VisualEditor></MemoryRouter></AuthProvider></SiteProvider></QueryClientProvider>);
 return {requests,published:()=>published};
}
it("keeps all supplied ski resort coordinates and fits their projected markers",()=>{
 const points=skiResorts.map(r=>project(r.lat,r.lon));const {center,zoom}=fitMap(points,390,350);const world=worldSize(zoom);
 for(const p of points){expect(Math.abs((p.x-center.x)*world)).toBeLessThan(195);expect(Math.abs((p.y-center.y)*world)).toBeLessThan(175);}
 expect(skiResorts.map(r=>[r.minutes,r.kilometers])).toEqual([[0,0],[9,6.4],[20,15.3],[42,37.8]]);
 expect(points[3].y).toBeLessThan(points[0].y);
 expect(visibleTiles(center,zoom,390,350).length).toBeGreaterThan(0);
});
it("map and directions work for visitors, and editing controls are not shown",async()=>{
 setup(false);await waitFor(()=>expect(screen.getByRole("heading",{name:"Fjällen på nära håll"})).toBeInTheDocument());
 expect(screen.queryByRole("button",{name:"Redigera sidan"})).not.toBeInTheDocument();
 const marker=screen.getByRole("button",{name:"Ramundberget, 42 min, 37,8 km"});
 fireEvent.click(marker);
 expect(marker).toHaveAttribute("aria-pressed","true");
 expect(screen.getByRole("link",{name:"Visa vägbeskrivning"})).toHaveAttribute("href",expect.stringContaining("62.700080146155045"));
 fireEvent.click(screen.getByRole("button",{name:"Zooma in"}));fireEvent.click(screen.getByRole("button",{name:"Visa alla skidorter"}));
});
it("admin can select visible text, preview text and image, publish only on command, and add ski resorts",async()=>{
 const {requests,published}=setup(true);
 fireEvent.click(await screen.findByRole("button",{name:"Redigera sidan"}));
 const headline=await screen.findByRole("heading",{name:"Tänndalsvallens Stugby"});fireEvent.click(headline.querySelector("[data-visual-ref]")!);
 fireEvent.change(screen.getByRole("textbox",{name:"Redigera text"}),{target:{value:"Välkommen till fjällen!"}});
 expect(screen.getByRole("heading",{name:"Välkommen till fjällen!"})).toBeInTheDocument();
 expect(published().texts[key]).toBeUndefined();
 expect(requests.mock.calls.filter(([p])=>p==="/api/admin/visual")).toHaveLength(0);
 fireEvent.click(screen.getByRole("button",{name:"Byt toppbild"}));
 fireEvent.change(screen.getByLabelText("Ladda upp ersättningsfil"),{target:{files:[new File(["test"],"test.jpg",{type:"image/jpeg"})]}});
 await waitFor(()=>expect(screen.getByRole("img",{name:"Tänndalsvallens stugby i Funäsdalsfjällen"})).toHaveAttribute("src","/api/media/test-photo.jpg"));
 fireEvent.click(screen.getByRole("button",{name:/Redigera skidorter/}));
 fireEvent.click(screen.getByRole("button",{name:"Lägg till skidort"}));
 expect(screen.getAllByText("Ny skidort").length).toBeGreaterThan(0);
 expect(published().skiResorts.length).toBe(4);
 fireEvent.click(screen.getByRole("button",{name:"Publicera"}));
 await waitFor(()=>expect(screen.getByRole("button",{name:"Redigera sidan"})).toBeInTheDocument());
 expect(published().texts[key]).toBe("Välkommen till fjällen!");
 expect(published().heroImage).toBe("/api/media/test-photo.jpg");
 expect(published().skiResorts.length).toBe(5);
 expect(screen.queryByRole("button",{name:"Publicera"})).not.toBeInTheDocument();
});
it("draft patches preserve unrelated boenden and save a new image as the cover",()=>{
 const base=structuredClone(defaultSite),first=base.cabins[0];const changed=writeField(base,{kind:"cabin",slug:first.slug,path:["images",0],label:"Bild",format:"image"},"/api/media/new.jpg");
 expect(changed.cabins[0].image).toBe("/api/media/new.jpg");
 expect(base.cabins[0].image).not.toBe(changed.cabins[0].image);
 const patch=diffSite(base,changed);expect(patch.cabins.length).toBe(1);expect(Object.keys(patch.sections)).toHaveLength(0);
});
