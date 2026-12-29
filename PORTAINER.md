# Driftsätt Tänndalsvallen (lokal SQLite)

Webbplatsen har två containrar: `web` (Nginx/React) och `api` (Node.js 24 + SQLite). Endast webbporten exponeras. API, admin, bokningar, innehåll och uppladdade filer sparas i Docker-volymen `tanndalsvallen_data` (Docker lägger normalt stacknamnet före volymnamnet).

## 1. Uppdatera eller installera

Om Git-stacken redan finns: välj Stacks → din stack → Pull and redeploy. Ändra inte stacknamnet och radera inte datavolymen. Låt registry-pull vara av; båda images byggs lokalt enligt compose-filen. Supabase-miljövariabler behövs inte längre.

Om stacken är ny: Stacks → Add stack → Repository (Git). Repository URL: `https://github.com/OlleLutten/tanndalsvallen-uppdaterad.git`, reference `refs/heads/main`, Compose path `compose.yaml`. Standardport 30880 (ändra med WEB_PORT vid behov). Docker Standalone, inte Swarm, eftersom SQLite använder en lokal volym och compose bygger images.

Öppna `http://192.168.0.140:30880` (eller din egen serveradress).

## 2. Skapa första administratören

1. Öppna `/admin`. Vid tom databas visas "Skapa administratör".
2. Portainer → Containers → containern som heter ungefär `tanndalsvallen-api-1` → Logs.
3. Kopiera engångskoden efter "Första installationen". Den genereras på servern och är giltig endast fram till att kontot skapats eller API-containern startats om. Dela den inte.
4. Ange koden, egen e-postadress och ett starkt, unikt lösenord på sidan. Ingen extern e-posttjänst används; adressen är ditt lokala användarnamn.
5. Logga in. Ändra kontots lösenord under Inställningar.

Om lösenordet glömts: säkerhetskopiera först volymen. Öppna API-containerns Console i Portainer, kör `node server/reset-admin.mjs --confirm` och starta sedan om API-containern. Ny engångskod visas i loggen. Bokningar, bilder och webbplatsinnehåll behålls.

## 3. Innehåll och bokningar

- Alla nio ursprungliga boenden och sju aktiviteter förfylls från källkoden första gången. Ingen gammal Supabase-databas eller bokningshistorik kan automatiskt överföras utan exportåtkomst.
- Administratören kan skapa boenden och dölja gamla, ändra beskrivningar, utrustning, bäddar, galleri, planritning, priser för säsonger och tillägg. Webbplatsens texter redigeras per avsnitt; aktivitetstexter separat.
- Visuell redigering: logga in på `/admin`, välj **Öppna hemsidan** och klicka på **Redigera sidan** nere till höger. Klicka på markerade rubriker, texter, bilder och etiketter, eller välj ett fält i redigeringspanelen. Ändringar visas direkt på sidan, men är inte synliga för besökare förrän du klickar på **Publicera**. **Förhandsvisa** visar sidan utan redigeringsmarkeringar; **Avbryt** lämnar innehållet oförändrat. Vissa strukturer, bokningar och övriga inställningar hanteras fortfarande i adminpanelen.
- På startsidans skidortskarta: klicka på **Redigera skidorter** i redigeringsläget. För varje ort anges namn, restid i minuter, vägavstånd i kilometer samt latitud och longitud i decimalgrader. Lägg till fler orter vid behov. Tänndalsvallen är startpunkt (0 min, 0 km). Restiderna är manuellt angivna uppskattningar, inte liveberäkningar. Kartbakgrunden laddas i besökarens webbläsare från OpenStreetMap; om den inte kan laddas finns orterna, markörerna och restiderna ändå kvar. Ingen kartnyckel krävs.
- Bokningar startar tomma och onlinekalendrar är avstängda från början. Lägg in befintliga bokningar och blockeringar innan du aktiverar kalendrar per boende. En förfrågan är inte en bekräftad bokning. Bekräfta och återkoppla manuellt; ingen e-post-/betalningsintegration finns ännu.
- Lillhamra/Hamrastugan och Storstugan/Skoterstugan blockerar varandra. Rödfjället behandlas som ett enda bokningsobjekt, inte sex separata lägenheter. Håll dess kalender avstängd om ni vill ta samtidiga lägenhetsbokningar. Man kan fortfarande skriva upp förfrågningar, men endast en överlappande bekräftad bokning tillåts. 
- Publicera endast bekräftade aktuella priser och villkor. Ägarens kontaktuppgifter, integritetstext och bokningsvillkor behöver verifieras innan extern publicering.

## 4. Säkerhetskopiering och flytt

Klicka på Inställningar → Hämta databasfil. SQLite:s online-backup skapar en konsistent kopia av alla bokningar, kontot, innehåll och uppladdningar. Filen innehåller personuppgifter och lösenordshash: förvara den endast privat (helst krypterad) och ta regelbundna externa säkerhetskopior. Lägg den aldrig i Git.

För en framtida VPS med Docker och Compose: deploya samma Git-repo. Ta en sista säkerhetskopia och stäng ned gamla webbplatsen under flytten så att inga nya bokningar går förlorade. Stoppa den nya stackens API innan du ersätter databasfilen. Lokalisera volymen via Portainer eller `docker volume ls`. Återställ från en **verifierad säkerhetskopia** till `/data/tanndalsvallen.sqlite` i volymen, med ägare UID/GID 1000 och rättighet 600. Bevara först en kopia av eventuell befintlig databas och ta bort gamla WAL/SHM-sidofiler endast när API är stoppad och ersättningen är bekräftad. Starta sedan stacken. Säkerhetskopian innehåller det gamla adminkontot; återställ det på nya servern vid behov.

Volymen är för en enda API-instans. Kör inte flera instanser på olika servrar mot samma SQLite-fil. Använd inte nätverksdelade filsystem för live-databasen.

## 5. Publik domän och HTTPS

En VPS med Docker/Compose fungerar lika bra som TrueNAS. Domänens DNS pekas på webbserverns IP. Använd befintlig reverse proxy (t.ex. Nginx Proxy Manager) till port 30880 med HTTPS-certifikat. Bevara externt Host-värde och HTTPS-schemavärde i reverseproxyn, och sätt Portainer-miljövariabeln `COOKIE_SECURE=true` när publik HTTPS används. Då fungerar administratörens sessionscookie endast via HTTPS. Exponera aldrig Portainer, API-port 3000 eller databasen direkt mot internet. Använd endast en betrodd proxy – Nginx skickar proxy-IP till API för begränsning av inloggningar/förfrågningar.

## 6. Tester och felsökning

`npm run test:api` startar tillfälligt en helt isolerad databas och testar konto, åtkomstkontroll, innehåll, konfliktkontroll, bilduppladdning, backup, omstart och lösenordsbyte. `npm test` testar frontend, `npm run build` bygger webbplatsen.

Docker healthcheck kontrollerar både API och originalbilder/PDF. Testa `/api/healthz`, `/originalbilder/algen-1.jpg` och `/planritningar/algen.pdf`. Om något inte svarar, öppna loggen för berörd container i Portainer. Inga färdiga bilder, uppladdningar eller bokningar lagras i Git-repot vid normal drift.
