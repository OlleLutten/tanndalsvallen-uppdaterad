# Uppdaterad webbplats – Tänndalsvallens Stugby

> Historik från den ursprungliga innehållsleveransen. Administrationen använder numera den lokala SQLite-backenden; se [PORTAINER.md](PORTAINER.md) för aktuella instruktioner. Tidigare anmärkningar om Supabase, statiska publika texter, bun-låsfil och testsiffror gäller den äldre versionen.

Den här versionen bygger vidare på det ZIP-projekt som skickades in. React, Vite, Tailwind, den gemensamma publika layouten och Supabase-administrationen finns kvar.

## Nytt innehåll

- Nio boendealternativ: Älgen, Timmerstugan, Lillhamra, Storstugan, Rödfjället, Berget, Hamrastugan, Skoterstugan och Utsikten. Filtrering och egna detaljsidor.
- Gruppboende, husvagnsplatser, om stugbyn, vägbeskrivning, väder och väglag, priser och bokning, vanliga frågor samt galleri.
- Sju aktivitetssidor: utförsåkning, längdskidåkning, snöskoter, sommar och höst, fiske, lekplats/grillhus, Liftstugan/servering.
- Originalfoton och planritningar från den gamla webbplatsens boendesidor ligger i public/originalbilder och public/planritningar – de fungerar även om gamla webbplatsens URL:er senare försvinner.
- Korrekt telefonnummer: Gunilla Eriksson, 070-544 40 45. Adress: Tänndalsvallen 618, 840 98 Tänndalen.
- Mobilmeny, sidtitlar, sidfot, SEO-grundinformation och omdirigeringar för äldre HTML-adresser.

## Källor, kontrollerade 29 december 2026

Primärkälla: https://tanndalsvallen.se/
- Om oss: https://tanndalsvallen.se/html/__tanndalsvallen.html
- Boendeöversikt: https://tanndalsvallen.se/html/boende.html
- Lillhamra, Storstugan, Rödfjället, Timmerstugan, Älgen, Berget, Hamrastugan, Skoterstugan, Utsikten: respektive namngiven boendesida i menyn.
- Gruppboende: https://tanndalsvallen.se/html/gruppboende.html
- Husvagn: https://tanndalsvallen.se/html/husvagnsplatser.html
- Aktiviteter: https://tanndalsvallen.se/html/aktiviteter.html och de sju undersidorna.
- Vägbeskrivning: https://tanndalsvallen.se/html/vagbeskrivning.html
- Väder/väglag: https://tanndalsvallen.se/html/vader___vaglag.html

Kompletterande aktuella regionala källor – länkar i nya webbplatsen:
- https://funasfjallen.se/funasfjallen-idag/
- https://funasfjallen.se/skidanlaggningar/tanndalsvallen/
- https://funasfjallen.se/fjallpass-langd/
- https://funasfjallen.se/upplevelser/skoterleder/
- https://funasfjallen.se/appen-spar-leder-funasfjallen/
- https://boka.funasfjallen.se/sv/funasfjallen-fiskepass
- https://funasfjallen.se/resa-hit/
- https://www.tanndalen.com/skidaakning/liftkort
- https://www.trafikverket.se/resa-och-trafik/trafikinformation/
- https://www.smhi.se/vader/prognoser-och-varningar/varningar-och-meddelanden

## Att kontrollera med Gunilla före lansering

- Gamla prislistor anger 2013–2014. De har inte kopierats som aktuella priser. Kontrollera veckopriser, säsongspriser, bytesdagar, linne, slutstädning, eventuella husdjursrelaterade städavgifter och boknings-/avbokningsvillkor.
- Bekräfta att alla boenden fortfarande hyrs ut och att utrustning, bäddar, Wi-Fi, serviceutrymmen och planritningar är aktuella. Rödfjällets gamla översikt anger upp till 31 bäddar, men individuella lägenhetsangivelser summerar inte tydligt till det; kontrollera före gruppbokning.
- Bekräfta vilka lånesaker och eventuella turer som erbjuds, samt att uppställningsplatserna för husvagn fortfarande finns tillgängliga.
- De gamla bilderna kan visa äldre inredning, och tidigare projektets stora startsidesbild och skidillustration behålls. De hämtade boendefotona och ritningarna är original från tidigare webbplats; kontrollera även bildrättigheter innan publicering. Inga nya bilder av personer valdes avsiktligt.
- Liftstugans sida hade bara ett foto, inte öppettider/meny. Nya sidan hänvisar till aktuell regional information i stället för att utlova en verksamhet.
- Det tidigare projektet hade en stuga med namnet Lillstugan som inte återfanns i den gamla webbplatsens meny. Den har inte lagts in som ett separat uthyrningsobjekt. Den gamla projektrutten går till boendeöversikten. Inga bokningsrader har ändrats eller raderats.
- Den befintliga kalendern i projektet gör uppslag på exakta boendenamn. De två verifierade, ursprungliga namnen för Älgen och Timmerstugan är oförändrade. Nya boendealternativ använder tills vidare telefonförfrågan så att kalendern inte felaktigt visar ledigt när t.ex. Lillhamra/Hamrastugan, Storstugan/Skoterstugan eller Rödfjällets lägenheter och kombinationer överlappar. För att aktivera fler kalendrar behöver uthyrningsenheterna och konflikter mellan dessa definieras i databasen.
- Ingen produktionsdatabas har ändrats och ingen faktisk bokningsförfrågan har skickats i test. Ursprunglig administration finns kvar. Publika boendebeskrivningar ligger i src/data/cabins.ts precis som förut; de nya uppgifterna har inte automatiskt lagts in i admin-systemets databas.
- Lägg till integritetspolicy för formulär och aktuella bokningsvillkor som verksamheten godkänt före publik lansering. Säkerställ behörigheter, drift och bekräftelseflöde i Supabase.

## Kör lokalt

```sh
npm ci --legacy-peer-deps
npm run dev
npm run build
npm test
npx tsc --noEmit -p tsconfig.app.json
```

npm-låsfilen har uppdaterats eftersom originalets package.json och package-lock.json var osynkroniserade. Textlåset bun.lock har kompletterats med det nya testberoendet. Använd npm-spåret ovan för exakt den testade miljön; äldre binära bun.lockb har inte regenererats.

För ett fullständigt test i en webbläsare: starta den byggda webbplatsen med `npm run preview -- --host 127.0.0.1 --port 4173` och kör i en andra terminal `node scripts/smoke.mjs` (kräver Playwright Chromium via `npx playwright install chromium`). Testet blockerar externa förfrågningar före sidladdning och skickar inte riktiga bokningar.

## Testresultat

- Produktionsbygge: godkänt.
- TypeScript: godkänt.
- Vitest: 16 tester godkända (inklusive 9 boenden, 7 aktivitetssidor, lokala bild- och PDF-filer, filter, galleri, FAQ, meny och befintlig bokningslogik).
- ESLint: inga fel; kvarvarande åtta varningar om befintliga Fast Refresh-exporter.
- Fullt webbläsartest och skärmbildsgranskning kunde inte köras här eftersom Chromium saknades och nedladdningen blockerades. Smoke-testet finns för att köras på en dator med Chromium/Playwright installerat. Testerna ovan använder en simulerad DOM; inga verkliga bokningar eller produktionsdata används.
