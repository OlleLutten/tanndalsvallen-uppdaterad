export type SkiResort = { id: string; name: string; minutes: number; kilometers: number; lat: number; lon: number };

// Driving estimates and coordinates provided by the site owner. First row is the origin.
export const skiResorts: SkiResort[] = [
  {id:"tanndalsvallen",name:"Tänndalsvallen",minutes:0,kilometers:0,lat:62.53970715813778,lon:12.305722934277238},
  {id:"tanndalen",name:"Tänndalen",minutes:9,kilometers:6.4,lat:62.565912394761966,lon:12.23877149563297},
  {id:"funasdalsberget",name:"Funäsdalsberget",minutes:20,kilometers:15.3,lat:62.54624901047186,lon:12.553626421840917},
  {id:"ramundberget",name:"Ramundberget",minutes:42,kilometers:37.8,lat:62.700080146155045,lon:12.389605455142723}
];
