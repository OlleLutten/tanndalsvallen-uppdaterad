import { describe, expect, it, vi, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Cabins from "@/pages/Cabins";
import CabinSection from "@/components/CabinSection";
import CabinDetail from "@/pages/CabinDetail";
import Activities from "@/pages/Activities";
import ActivityDetail from "@/pages/ActivityDetail";
import Navbar from "@/components/Navbar";
import { About, Groups, Caravan, Prices, Faq, Directions, Weather, Gallery } from "@/pages/GuestPages";
import { activities } from "@/data/activities";
import { cabins } from "@/data/cabins";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";

vi.mock("@/components/BookingForm",()=>({default:({cabinName}:{cabinName:string})=><div>BookingForm: {cabinName}</div>}));
vi.mock("@/components/AccommodationInfo",()=>({default:()=>null}));
afterEach(cleanup);
const routeRender=(element:ReactNode, entry="/", route="/")=>render(<MemoryRouter initialEntries={[entry]}><Routes><Route path={route} element={element}/></Routes></MemoryRouter>);
describe("Public pages and interactions",()=>{
  it("renders and filters all accommodation cards",()=>{
    routeRender(<CabinSection/>);
    expect(screen.getAllByRole("article")).toHaveLength(9);
    fireEvent.click(screen.getByRole("button",{name:"Lägenheter"}));
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByRole("heading",{name:"Rödfjället"})).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button",{name:"8+ bäddar"}));
    expect(screen.getAllByRole("article")).toHaveLength(4);
  });
  it("renders every cabin detail and all local photos and PDFs",()=>{
    for(const c of cabins){
      const view=routeRender(<CabinDetail/>,`/stuga/${c.slug}`,"/stuga/:slug");
      expect(screen.getByRole("heading",{level:1})).toHaveTextContent(c.name.split(" – ")[0]);
      const link=screen.getByRole("link",{name:/Se planritning/});
      expect(link).toHaveAttribute("href",c.plan);
      for(const img of c.images) expect(existsSync(path.join(process.cwd(),"public",img))).toBe(true);
      expect(readFileSync(path.join(process.cwd(),"public",c.plan)).subarray(0,5).toString()).toBe("%PDF-");
      if(c.onlineBooking) expect(screen.getByText("BookingForm: "+c.name)).toBeInTheDocument();
      else expect(screen.getByRole("link",{name:"070-544 40 45"})).toHaveAttribute("href","tel:+46705444045");
      view.unmount();
    }
  });
  it("changes cabin gallery image",()=>{
    routeRender(<CabinDetail/>,"/stuga/berget","/stuga/:slug");
    fireEvent.click(screen.getByRole("button",{name:"Nästa bild"}));
    expect(screen.getByRole("img",{name:/foto 2 av 4/})).toHaveAttribute("src","/originalbilder/berget-2.jpg");
  });
  it("shows all activity articles and filters winter",()=>{
    routeRender(<Activities/>);
    expect(screen.getAllByText("Läs mer")).toHaveLength(7);
    fireEvent.click(screen.getByRole("button",{name:"Vinter"}));
    expect(screen.getAllByText("Läs mer")).toHaveLength(5);
  });
  it("renders all seven activity detail pages",()=>{
    for(const a of activities){
      const view=routeRender(<ActivityDetail/>,`/aktiviteter/${a.slug}`,"/aktiviteter/:slug");
      expect(screen.getByRole("heading",{level:1})).toHaveTextContent(a.title);
      view.unmount();
    }
  });
  it("renders the new guest pages",()=>{
    for(const [Component,title] of [[Cabins,"Stugor & lägenheter"],[About,"Om Tänndalsvallen"],[Groups,"Gruppboende"],[Caravan,"Husvagnsplatser"],[Prices,"Priser & bokning"],[Faq,"Bra att veta"],[Directions,"Hitta hit"],[Weather,"Väder & väglag"],[Gallery,"Bilder från Tänndalsvallen"]] as const){
      const v=routeRender(<Component/>);
      expect(screen.getByRole("heading",{level:1})).toHaveTextContent(title);
      v.unmount();
    }
  });
  it("opens the FAQ accordion and mobile menu",()=>{
    const faq=routeRender(<Faq/>);
    fireEvent.click(screen.getByRole("button",{name:"Är stugbyn öppen hela året?"}));
    expect(screen.getByText(/Ja, Tänndalsvallen erbjuder boende både sommar och vinter/)).toBeVisible();
    faq.unmount();
    routeRender(<Navbar/>);
    fireEvent.click(screen.getByRole("button",{name:"Öppna meny"}));
    const mobile=document.getElementById("mobile-navigation")!;
    expect(within(mobile).getByRole("link",{name:"Husvagnsplatser"})).toHaveAttribute("href","/husvagnsplatser");
    fireEvent.click(screen.getByRole("button",{name:"Stäng meny"}));
    expect(document.getElementById("mobile-navigation")).toBeNull();
  });
});
