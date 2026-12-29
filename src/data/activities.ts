import { photo } from "@/data/cabins";
import { usefulLinks } from "@/data/site";
const skiingImage = "/originalbilder/skidakning.jpg";

export type Activity = {
  slug: string;
  title: string;
  season: "Vinter" | "Sommar & höst" | "Året runt";
  image: string;
  imageAlt: string;
  intro: string;
  sections: {heading:string;text:string}[];
  resources?: {label:string;href:string}[];
};
export const activities: Activity[] = [
  {
    slug:"utforsakning", title:"Utförsåkning", season:"Vinter", image:skiingImage, imageAlt:"Illustrationsbild av utförsåkning i fjällen",
    intro:"Åk skidor i Tänndalsliftens backar alldeles vid stugbyn, eller upptäck resten av Funäsfjällen.",
    sections:[
      {heading:"Tänndalsliften",text:"Den äldre stugbyinformationen beskriver två nedfarter, med en längsta nedfart på cirka 725 meter och 114 meters fallhöjd. Här finns möjligheter för såväl yngre skidåkare som mer erfarna. Se aktuell information om liftar och vilka nedfarter som är öppna."},
      {heading:"Utforska hela skidområdet",text:"Med områdets gemensamma Fjällpass Alpint kan du upptäcka skidanläggningar runt Funäsfjällen. Kontrollera liftkort och aktuella priser hos liftoperatören."},
      {heading:"Skiduthyrning & skidskola",text:"Skiduthyrning finns i Tänndalen. För skidskola, utrustning och bokning rekommenderar vi att du kontrollerar utbud inför resan."}
    ],
    resources:[{label:"Tänndalsvallen – liftinformation",href:usefulLinks.ski},{label:"Fjällpass Alpint",href:usefulLinks.skiPass},{label:"Öppna liftar och backar",href:usefulLinks.status}],
  },
  {
    slug:"langdskidakning",title:"Längdskidåkning",season:"Vinter",image:photo("vinter",1),imageAlt:"Nordic Ski-spåren nedanför Tänndalsvallen med Hamrafjället i bakgrunden",
    intro:"Kliv ut från stugan och anslut till Funäsfjällens längdspår för klassisk stil och skate.",
    sections:[
      {heading:"Spår från stugbyn",text:"Funäsfjällens längdsystem omfattar omkring 30 mil preparerade spår. Du kan välja mellan skyddade spår i skog och längre turer över kalfjället när väder och snöläge tillåter."},
      {heading:"Utflyktsmål",text:"Andersborg, Malmbäckstugan och Ösjöstugan är uppskattade turmål i området. För längre fjällturer finns leder i riktning mot bland annat Helags och Rogen. Planera längd och svårighetsgrad utifrån erfarenhet, väder och aktuell spårstatus."},
      {heading:"Spårkort",text:"Kontrollera aktuellt spårkort, leder och preparering hos Funäsfjällen innan du åker."}
    ],
    resources:[{label:"Fjällpass Längd",href:usefulLinks.crossCountry},{label:"Spår och leder",href:usefulLinks.trails}],
  },
  {
    slug:"snoskoter",title:"Snöskoter",season:"Vinter",image:photo("vinter",2),imageAlt:"Utsikt från Skenörens topp",
    intro:"Stugbyn ligger i direkt anslutning till skoterleder. Parkering för snöskoter finns vid boendet enligt stugbyns tidigare information.",
    sections:[
      {heading:"Upptäck fjällen",text:"Funäsfjällen och Storsjö/Ljungdalen har ett sammanhängande nätverk med cirka 610 kilometer leder. Kontrollera aktuellt ledbevis, tillgängliga leder, regler och eventuella avstängningar före din utflykt."},
      {heading:"Turer och uthyrning",text:"Skoteruthyrare och guider finns i området. Den tidigare stugbyinformationen anger också möjlighet att förbeställa kortare turer med skoter och kälke för familjen. Ring Gunilla för att kontrollera om detta erbjuds under din vistelse."},
      {heading:"Planera turen",text:"Anpassa turen efter väder och erfarenhet, håll dig till tillåtna leder och ta reda på aktuella regler och väderförhållanden."}
    ],
    resources:[{label:"Skoterleder och ledbevis",href:usefulLinks.snowmobile},{label:"Aktuell ledstatus",href:usefulLinks.status}],
  },
  {
    slug:"sommar",title:"Sommar & höst",season:"Sommar & höst",image:photo("sommar",2),imageAlt:"Hamrafjället från fjällparkeringen i Tänndalen",
    intro:"Lugna fjällsjöar, vandringsleder och färgsprakande höstfjäll – Tänndalsvallen är ett boende även när snön smält.",
    sections:[
      {heading:"Vandra och njut av naturen",text:"Från stugbyn når du leder både genom fjällbjörkskogen och upp på kalfjället. På Hamrafjällets sydsida finns ett naturreservat med rik växtlighet, bland annat orkidéer. Under sensommaren och hösten finns möjlighet att plocka bär och svamp."},
      {heading:"Fjällupplevelser",text:"I området finns möjligheter till cykling, ridning, klättring, guidade naturupplevelser och golf. Håll utkik efter ren och älg och visa hänsyn till djurlivet."},
      {heading:"Båt och kultur",text:"Fråga oss om lånemöjligheter för båt, kanot, flytväst och cykel. Fjällmuseet i Funäsdalen och den historiska staden Røros i Norge är också fina utflyktsmål."}
    ],
    resources:[{label:"Vandrings- och cykelleder",href:usefulLinks.trails},{label:"Upptäck Funäsfjällen",href:"https://funasfjallen.se/"}],
  },
  {
    slug:"fiske",title:"Fiske i fjällen",season:"Sommar & höst",image:photo("fiske",1),imageAlt:"Tännån med fjäll i bakgrunden",
    intro:"Från Tännån till de stilla fjällsjöarna väntar många fiskevatten med bland annat öring, röding och harr.",
    sections:[
      {heading:"Fiskevatten nära stugorna",text:"Tännån och Tänndalssjön är fiskevatten som lyfts fram i stugbyns gamla bildgalleri. Området erbjuder möjligheter för olika typer av fiske och erfarenhetsnivåer."},
      {heading:"Båt och kanot",text:"Under sommartid kan gäster fråga om möjlighet att låna båt, kanot och flytväst. Kontrollera först vilka fiskeregler som gäller för vattnet du vill besöka."},
      {heading:"Fiskekort",text:"Köp rätt fiskekort och kontrollera aktuella regler, tillåtna metoder, fredningstider och om båtfiske är tillåtet där du planerar att fiska."}
    ],
    resources:[{label:"Fiskepass och fiskeregler",href:usefulLinks.fishing}],
  },
  {
    slug:"familj",title:"Lekplats & grillhus",season:"Året runt",image:photo("grillhus"),imageAlt:"Utomhuslekplats och grillhus i stugbyn",
    intro:"Nära naturen finns utrymme för lek, gemenskap och en stund vid elden.",
    sections:[
      {heading:"Grillhuset – störröset",text:"Stugbyns gemensamma grillhus har en eldstad i mitten. Här kan gäster samlas efter en dag i backen eller under en sommarkväll. Lånas i mån av tillgång. Följ stugvärdens instruktioner för eldning."},
      {heading:"För de små",text:"På anläggningen finns en lekplats och enligt den tidigare stugbyinformationen möjlighet att låna bland annat barnsängar, barnstolar och kombivagnar. Fråga oss vad som finns tillgängligt."},
      {heading:"Utflykter tillsammans",text:"Oavsett årstid finns kortare turer i närheten och möjlighet att anpassa vistelsen efter hela familjen."}
    ],
  },
  {
    slug:"liftstugan",title:"Liftstugan & servering",season:"Vinter",image:photo("liftstugan"),imageAlt:"Äldre foto av Liftstugan vintertid",
    intro:"Vid Tänndalsliften finns möjligheter till en paus under skiddagen.",
    sections:[
      {heading:"En paus vid backen",text:"Liftstugan finns fotograferad på den tidigare webbplatsen som servering. Eftersom sidan saknar öppettider och meny hänvisar vi till aktuell information från skidanläggningen. Kontrollera vad som är öppet inför besöket."},
    ],
    resources:[{label:"Aktuell information om Tänndalsvallen",href:usefulLinks.ski},{label:"Funäsfjällen idag",href:usefulLinks.status}],
  },
];
