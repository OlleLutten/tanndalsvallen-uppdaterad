# Driftsätt Tänndalsvallen via Portainer

Webbplatsen är en React/Vite-app. Docker bygger statiska filer med Node.js och levererar dem med Nginx. Nginx hanterar även direkta besök på React Router-adresser som /stugor, /stuga/algen och /admin/login.

## 1. Starta en Git-stack (Docker Standalone)

1. Öppna Portainer på din server och välj den lokala Docker-miljön.
2. Välj **Stacks → Add stack**.
3. Name: `tanndalsvallen`.
4. Build method: **Repository** (Git repository).
5. Repository URL: `https://github.com/OlleLutten/tanndalsvallen-uppdaterad.git`.
6. Repository reference: `refs/heads/main`.
7. Compose path: `compose.yaml`.
8. Authentication: av (repot är publikt vid tillfället då den här guiden skrevs).
9. Lämna miljövariabler tomma om du använder den befintliga Supabase-konfigurationen i repot.
10. Klicka på Deploy the stack. Första bygget laddar ner basimages och npm-beroenden och kan ta några minuter.

Öppna `http://<serverns-IP>:30880`. På TrueNAS-servern på 192.168.0.140 blir det `http://192.168.0.140:30880`.

Om porten är upptagen, lägg till miljövariabeln `WEB_PORT` i Portainer med en ledig port och driftsätt igen. Containerporten är alltid 80.

## 2. Uppdatera

När nya commits har pushats till main, öppna stacken i Portainer och välj **Pull and redeploy**. Compose är konfigurerat med `pull_policy: build` så att image byggs från den nya koden (kräver modern Docker Compose). Låt re-pull av registry-images vara av; webbplatsens image byggs lokalt. Vid behov kan Git-baserad automatisk uppdatering aktiveras i Portainer.

## 3. Supabase och databas

Stacken kör webbgränssnittet och Nginx, inte Supabase-servern. Den befintliga URL:en och publika anon-nyckeln hämtas från projektets .env vid byggtillfället. Inga nya databaser eller användare skapas. För att byta backend kan du ange `VITE_SUPABASE_URL` och `VITE_SUPABASE_PUBLISHABLE_KEY` som byggvariabler via Portainer och bygga om. Ange endast anon- eller publishable-nyckeln; Vite-värden ingår i webbläsarkoden. Använd aldrig service_role, sb_secret eller databaslösenord. Kontrollera RLS och autentisering innan extern publicering.

När webbplatsens riktiga HTTPS-domän är vald bör den godkännas i Supabase Auth URL-konfigurationen om autentiseringsflöden använder omdirigeringar. Verifiera admininloggning och kalender innan lansering. Inga riktiga bokningsförfrågningar behövs för att kontrollera startsidan.

## 4. Domän senare

Börja på LAN. För en publik domän kan en befintlig reverse proxy (exempelvis Nginx Proxy Manager) vidarebefordra till serverns IP och port 30880, med giltigt HTTPS-certifikat. Exponera inte Portainer eller administrativa nätverksgränssnitt mot internet. Kontrollera också [UPPDATERING.md](UPPDATERING.md) inför lansering.

## 5. Alternativ: Docker Compose i terminal

Fungerar på Docker Standalone om Portainers Git-byggstöd inte fungerar. Kör inte detta parallellt med en stack som använder samma port.

```bash
git clone https://github.com/OlleLutten/tanndalsvallen-uppdaterad.git
cd tanndalsvallen-uppdaterad
docker compose up -d --build
# Uppdatera senare:
git pull --ff-only
docker compose up -d --build
```

På Portainer som hanterar en **fjärransluten Docker-miljö** kan vissa versioner ha problem med build-direktiv. Se [Portainers dokumentation om byggproblem](https://docs.portainer.io/faqs/known-issues/docker-compose-files-including-build-steps-fail). I så fall kan en färdig image byggas på annan dator/CI och deployas från ett registry, eller byggas direkt på Docker-värden. Git-stackmetoden ovan är avsedd för den lokala Docker Standalone-miljön.
