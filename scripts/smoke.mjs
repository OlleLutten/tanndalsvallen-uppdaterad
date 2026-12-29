import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const base = process.env.SMOKE_URL || "http://127.0.0.1:4173";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args:["--no-sandbox"] });
const page = await browser.newPage({viewport:{width:1440,height:960}});
const errors=[];
page.on("pageerror", e=>errors.push(String(e)));
// Offline/staged mode: no real guest booking, external tracking or production data access.
await page.route("**/*",route=>{
  const url=route.request().url();
  if (url.startsWith(base) || url.startsWith("data:")) return route.continue();
  if (url.includes("get_cabin_occupied_dates")) return route.fulfill({json:[]});
  return route.abort();
});
const cabins=["algen","timmerstugan","lillhamra","storstugan","rodfjallet","berget","hamrastugan","skoterstugan","utsikten"];
const activities=["utforsakning","langdskidakning","snoskoter","sommar","fiske","familj","liftstugan"];
const paths=["/","/stugor","/aktiviteter","/om-oss","/gruppboende","/husvagnsplatser","/priser","/bra-att-veta","/hitta-hit","/vader-vaglag","/galleri","/kontakt",...cabins.map(s=>"/stuga/"+s),...activities.map(s=>"/aktiviteter/"+s)];
try{
  for(const path of paths){
    await page.goto(base+path);
    await page.locator("main h1").waitFor();
    assert.ok(!(await page.locator("main h1").first().innerText()).includes("hittades inte"),path);
    // Eagerly verify lazy image sources via naturalWidth after loading them.
    const broken=await page.locator("main img").evaluateAll(async images=>{
      await Promise.all(images.map(i=>{i.loading="eager";return i.decode().catch(()=>null)}));
      return images.filter(i=>!i.naturalWidth).map(i=>i.src);
    });
    assert.deepEqual(broken,[],path+" broken images");
    assert.ok(await page.locator("body").evaluate(b=>b.scrollWidth<=window.innerWidth+1),path+" horizontal overflow");
    if(path.startsWith("/stuga/")){
      const pdf=await page.getByRole("link",{name:/Se planritning/}).getAttribute("href");
      const response=await page.request.get(base+pdf);
      assert.equal(response.status(),200);
      assert.ok((await response.body()).subarray(0,5).toString()==="%PDF-",path+" PDF");
    }
    console.log("OK",path);
  }
  await page.goto(base+"/stugor");
  await page.getByRole("button",{name:"Lägenheter",exact:true}).click();
  assert.equal(await page.locator("#stugor article").count(),1);
  await page.getByRole("button",{name:"Alla boenden",exact:true}).click();
  assert.equal(await page.locator("#stugor article").count(),9);
  await page.goto(base+"/stuga/berget");
  await page.getByRole("button",{name:"Nästa bild"}).click();
  assert.match(await page.locator("main img").first().getAttribute("src"),/berget-2.jpg$/);
  await page.goto(base+"/bra-att-veta");
  await page.getByRole("button",{name:"Är stugbyn öppen hela året?"}).click();
  assert.ok(await page.getByText("Ja, Tänndalsvallen erbjuder boende både sommar och vinter.",{exact:false}).isVisible());
  await page.goto(base+"/aktiviteter");
  await page.getByRole("button",{name:"Vinter",exact:true}).click();
  assert.equal(await page.locator('main a[href^="/aktiviteter/"]').count(),5);
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+"/");
  await page.getByRole("button",{name:"Öppna meny"}).click();
  await page.locator("#mobile-navigation").getByRole("link",{name:"Husvagnsplatser"}).click();
  await page.waitForURL("**/husvagnsplatser");
  assert.ok(await page.getByRole("heading",{name:"Husvagnsplatser",exact:true}).isVisible());
  for(const path of ["/","/stugor","/stuga/algen","/stuga/rodfjallet","/aktiviteter","/priser","/bra-att-veta","/hitta-hit","/galleri"]){
    await page.goto(base+path);
    await page.locator("main h1").waitFor();
    assert.ok(await page.locator("body").evaluate(b=>b.scrollWidth<=window.innerWidth+1),path+" mobile overflow");
  }
  assert.deepEqual(errors,[]);
  console.log("All desktop routes, PDFs and mobile interactions passed.");
} finally { await browser.close(); }
