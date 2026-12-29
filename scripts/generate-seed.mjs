import {build} from "esbuild";
import {readFile, writeFile, unlink} from "node:fs/promises";
const temp = "server/.seed-generated.mjs";
await build({stdin:{contents:`import {cabins} from "./src/data/cabins"; import {activities} from "./src/data/activities"; import {contact,usefulLinks} from "./src/data/site"; import {skiResorts} from "./src/data/ski-resorts"; export default {cabins:cabins.map(c=>({...c,onlineBooking:false,prices:[],hidden:false})),activities,contact,usefulLinks,texts:{},photos:{},heroImage:"/originalbilder/startsida.jpg",otherPrices:[],skiResorts};`,resolveDir:process.cwd()},bundle:true,platform:"node",format:"esm",outfile:temp,tsconfig:"tsconfig.app.json"});
const seed = (await import("../"+temp)).default;
await writeFile("server/seed.json",JSON.stringify(seed,null,2)+"\n");
await unlink(temp);
