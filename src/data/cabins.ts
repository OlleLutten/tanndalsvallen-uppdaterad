export interface Cabin {
  slug: string;
  image: string;
  images: string[];
  name: string;
  description: string;
  longDescription: string;
  beds: number;
  bedLabel: string;
  kind: "stuga" | "lägenhet";
  amenities: string[];
  details: { label: string; value: string }[];
  extras: string[];
  plan: string;
  onlineBooking: boolean;
}
type Entry = Omit<Cabin, "image" | "images" | "plan" | "extras" | "onlineBooking"> & {
  photoCount: number;
  onlineBooking?: boolean;
  extras?: string[];
};

export const photo = (slug: string, n = 1) => `/originalbilder/${slug}-${n}.jpg`;
const commonExtras = [
  "Grillhus, sparkar, barnsängar, barnstolar och kombivagnar kan lånas i mån av tillgång.",
  "Under sommaren finns båt, kanot och flytvästar att låna i mån av tillgång.",
];
const baseEquipment = ["WC och dusch", "Kyl och frys", "Spis", "Mikrovågsugn", "Kaffe- och vattenkokare", "Radio och TV"];
const entry = ({ photoCount, extras = [], onlineBooking = false, ...rest }: Entry): Cabin => ({
  ...rest, onlineBooking, image: photo(rest.slug), images: Array.from({length: photoCount}, (_, i) => photo(rest.slug, i + 1)),
  plan: `/planritningar/${rest.slug}.pdf`,
  extras: [...extras, ...commonExtras],
  details: [...rest.details, { label: "Husdjur", value: "Välkomna" }, { label: "Rökning", value: "Rökfritt inomhus" }],
});

// Beskrivningar och fotografier hämtade från tanndalsvallen.se. Inga daterade priser
// används som aktuella. Namnen för de två befintliga bokningsobjekten behålls exakt.
export const cabins: Cabin[] = [
  entry({
    slug: "algen", name: "Älgen – 6 bäddar", kind: "stuga", beds: 6, bedLabel: "6 bäddar", photoCount: 4, onlineBooking: true,
    description: "Timmerstuga med tre sovrum, bastu och altan i söderläge.",
    longDescription: "Älgen är en timmerstuga på 60 m². Här finns tre sovrum med sammanlagt sex bäddar, en altan i söderläge och bastu. Efter en dag ute på fjället kan hela sällskapet koppla av tillsammans.",
    amenities: ["Bastu", "Altan i söderläge", ...baseEquipment],
    details: [{label:"Yta",value:"60 m²"},{label:"Sovrum",value:"3"}],
  }),
  entry({
    slug: "timmerstugan", name: "Timmerstugan – 5 bäddar", kind: "stuga", beds: 5, bedLabel: "5 bäddar", photoCount: 4, onlineBooking: true,
    description: "Klassisk timmerstuga, öppen spis och inga våningssängar. Cirka 200 m till skidbacken.",
    longDescription: "Timmerstugan har 60 m² med timmerväggar, takåsar och trägolv. Ett sovrum har dubbelsäng, det andra två enkelsängar; den femte bädden finns i vardagsrummet. Här finns både öppen spis, vedspis och elspis samt fjällutsikt.",
    amenities: ["Öppen spis", "Vedspis", ...baseEquipment],
    details: [{label:"Yta",value:"60 m²"},{label:"Sovrum",value:"2 + säng i vardagsrum"},{label:"Skidbacke",value:"Cirka 200 m"}],
    extras: ["Inga våningssängar."],
  }),
  entry({
    slug: "lillhamra", name: "Lillhamra – 4 bäddar", kind: "stuga", beds: 4, bedLabel: "4 bäddar", photoCount: 4,
    description: "Centralt i stugbyn, med två sovrum och kombinerat kök och allrum.",
    longDescription: "Lillhamra utgör en halva av Hamrastugan och rymmer fyra personer i två sovrum. Kök och allrum delar utrymme. Det är nära till byns grillhus och lekplats, ett bra alternativ för den lilla familjen.",
    amenities: baseEquipment,
    details: [{label:"Sovrum",value:"2"},{label:"Boende",value:"En del av Hamrastugan"}],
    extras: ["Hela stugan, Hamrastugan, kan hyras för åtta personer."],
  }),
  entry({
    slug: "storstugan", name: "Storstugan – 4+1 bäddar", kind: "stuga", beds: 5, bedLabel: "4 + 1 bäddar", photoCount: 3,
    description: "Två sovrum, bastu och ett läge alldeles vid Tänndalsliften.",
    longDescription: "Storstugan är nedre våningen i Skoterstugan. Den har två sovrum med plats för fyra personer och en extra bädd, ett allrum, kök, bastu och dusch. Läget är nära liften.",
    amenities: ["Bastu", "Ugn", ...baseEquipment],
    details: [{label:"Sovrum",value:"2"},{label:"Boende",value:"En våning av Skoterstugan"}],
  }),
  entry({
    slug: "rodfjallet", name: "Rödfjället – lägenheter", kind: "lägenhet", beds: 12, bedLabel: "4–6 bäddar / lägenhet", photoCount: 4,
    description: "Sex lägenheter med fjällutsikt; flera kan kombineras för större sällskap.",
    longDescription: "Rödfjället är ett radhus med sex lägenheter. Varje lägenhet har fyra till sex bäddar, eget kök och badrum. Lägenheter med gemensam ytterentré kan kombineras för åtta eller tolv bäddar. Hela huset uppges rymma upp till 31 gäster.",
    amenities: ["Wi-Fi", "Torkrum", ...baseEquipment],
    details: [{label:"Lägenheter",value:"6 (nr 7–12)"},{label:"Kombinerat boende",value:"8–12 bäddar"},{label:"Grupper",value:"Upp till 31 gäster"}],
    extras: ["Nr 7: 3+1 bäddar · nr 8: 2+3+1 · nr 9: 2+2 · nr 10: 3+2+1 · nr 11: 3+3 · nr 12: 3+1.", "Vid gruppresor eller önskemål om en viss lägenhet, ring Gunilla."],
  }),
  entry({
    slug: "berget", name: "Berget – 6 bäddar", kind: "stuga", beds: 6, bedLabel: "6 bäddar", photoCount: 4,
    description: "Tre sovrum, bastu och braskamin mellan skidbacken och liften.",
    longDescription: "Berget ligger mellan skidbacken och liften. Här finns sex bäddar fördelade på tre sovrum. Två toaletter, dusch och bastu samt diskmaskin och tvättmaskin gör det bekvämt även under en längre vistelse.",
    amenities: ["Bastu", "Braskamin", "Diskmaskin", "Tvättmaskin", "2 WC", ...baseEquipment],
    details: [{label:"Sovrum",value:"3"},{label:"Läge",value:"Vid skidbacken och liften"}],
  }),
  entry({
    slug: "hamrastugan", name: "Hamrastugan – 8 bäddar", kind: "stuga", beds: 8, bedLabel: "8 bäddar", photoCount: 4,
    description: "Två lägenheter med sammanlagt fyra sovrum, granne med lekplatsen och grillhuset.",
    longDescription: "Hamrastugan är boendet för två familjer eller ett större sällskap. Hela huset rymmer åtta bäddar i fyra sovrum, fördelade på två fyrbäddslägenheter med kök och allrum. En enskild halva heter Lillhamra.",
    amenities: ["Två lägenheter", ...baseEquipment],
    details: [{label:"Sovrum",value:"4"},{label:"Boende",value:"2 × 4 bäddar"}],
    extras: ["Lillhamra och Hamrastugan är samma byggnad; tillgängligheten måste samordnas."],
  }),
  entry({
    slug: "skoterstugan", name: "Skoterstugan – 8+2 bäddar", kind: "stuga", beds: 10, bedLabel: "8 + 2 bäddar", photoCount: 4,
    description: "Två våningar med separata ingångar, bastu och två allrum alldeles vid liften.",
    longDescription: "Skoterstugan har åtta ordinarie och två extra bäddar fördelade på fyra sovrum. Huset består av två våningar med eget allrum och separat ingång. Nedre våningen hyrs även ut som Storstugan.",
    amenities: ["Bastu", "Två allrum", "Ugn", ...baseEquipment],
    details: [{label:"Sovrum",value:"4"},{label:"Våningar",value:"2 med separata ingångar"}],
    extras: ["Skoterstugan och Storstugan överlappar; kontakta Gunilla för tillgänglighet."],
  }),
  entry({
    slug: "utsikten", name: "Utsikten – 8 bäddar", kind: "stuga", beds: 8, bedLabel: "8 bäddar", photoCount: 4,
    description: "Uppe i sluttningen med fjällutsikt, fyra sovrum, bastu och öppen spis.",
    longDescription: "Utsikten ligger en bit upp i slalombacken, med fina vyer mot fjällen. Stugan har fyra sovrum och åtta bäddar. Här finns bastu, öppen spis och ett kök med diskmaskin.",
    amenities: ["Bastu", "Öppen spis", "Diskmaskin", ...baseEquipment],
    details: [{label:"Sovrum",value:"4"},{label:"Läge",value:"En bit upp i skidbacken"}],
  }),
];

export const getCabinBySlug = (slug: string) => cabins.find(cabin => cabin.slug === slug);
