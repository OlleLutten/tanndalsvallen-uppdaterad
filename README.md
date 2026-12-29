# Tänndalsvallens Stugby

Självhostad webbplats och administration för stugbyn. React/Vite, Node.js 24, Nginx och SQLite. Inga Lovable- eller Supabase-anslutningar krävs.

## Driftsättning

Se [PORTAINER.md](PORTAINER.md). Kör `docker compose up -d --build` eller använd en Git-stack i Portainer. Standardport är 30880. Databasen ligger i en beständig Docker-volym, inte i Git.

## Lokal utveckling

Node.js 24 krävs. Kör `npm ci --legacy-peer-deps`, sedan `npm run api` och i en annan terminal `npm run dev`. Öppna Vite-adressen som visas. API-processen använder `server-data/` lokalt; ta inte med den i Git. Startkod skrivs i API-terminalen vid första start.

```sh
npm test
npm run test:api
npx tsc --noEmit -p tsconfig.app.json
npm run build
```

`server/seed.json` innehåller initialt innehåll och skapas via `npm run seed`. Uppdatering av källkod skriver inte över befintliga innehållsändringar. Gamla migrationer finns kvar enbart som historisk referens; de körs inte.

[UPPDATERING.md](UPPDATERING.md) beskriver tidigare webbplatsarbete, uppgifternas källor och vad som behöver verifieras inför lansering.
