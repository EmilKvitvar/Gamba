# 🏆 VM-tippet 2026

Tippekonkurranse for VM i fotball 2026 – lag din egen liga med venner!

- Spillere logger inn med en kode, sorterer gruppene, velger 8 treere,
  fyller ut hele sluttspilltreet (inkl. bronsefinalen) og tipper priser.
- Etter fristen blir siden en live resultatliste.
- Admin legger inn resultater manuelt, eller henter dem automatisk fra football-data.org.

## Mappestruktur

```
vm-tippet/
├── server.js          # Node.js-server med API (Express)
├── package.json
├── data/              # lages automatisk – her bor db.json (alle tips og resultater)
└── public/            # statiske filer som serveren leverer
    ├── index.html
    └── static/
        ├── style.css
        └── script.js
```

## 1 · Kjør lokalt (5 min)

1. Installer [Node.js LTS](https://nodejs.org) (versjon 18 eller nyere).
2. Åpne en terminal i denne mappen og kjør:
   ```bash
   npm install
   npm start
   ```
3. Første gang printes admin-koden i terminalen:
   ```
   Ny liga opprettet! Admin-kode: XXXXXX
   ```
   **Skriv den ned.** (Du kan også bestemme den selv: `ADMIN_CODE=MINKODE npm start`)
4. Åpne http://localhost:3000 – logg inn med admin-koden og legg til spillere
   under fanen **Spillere**. Hver spiller får en 6-tegns kode du sender til dem.

> Lokalt funker bare på din maskin. For at vennene dine skal nå siden må den hostes – se under.

## 2 · Legg prosjektet på GitHub

1. Lag en konto på [github.com](https://github.com) og opprett et nytt repository, f.eks. `vm-tippet`.
2. I prosjektmappen:
   ```bash
   git init
   git add .
   git commit -m "VM-tippet 2026"
   git branch -M main
   git remote add origin https://github.com/DITTBRUKERNAVN/vm-tippet.git
   git push -u origin main
   ```
3. Lag en `.gitignore` med innholdet under, så du ikke laster opp data og avhengigheter:
   ```
   node_modules/
   data/
   ```

## 3 · Host på Render (gratis å starte)

[Render](https://render.com) kjører Node-servere rett fra GitHub og gir deg gratis HTTPS.

1. Lag konto på render.com og koble til GitHub-kontoen din.
2. **New → Web Service** → velg `vm-tippet`-repoet.
3. Innstillinger:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
4. Under **Environment** legger du til:
   - `ADMIN_CODE` = en hemmelig kode du velger selv
   - `DATA_DIR` = `/data`
   - (valgfritt) `FOOTBALL_DATA_TOKEN` = nøkkelen din fra football-data.org (se under)
5. **Viktig – lagring:** Renders gratisnivå har *flyktig* disk, dvs. at `db.json`
   nullstilles ved hver deploy/omstart. Legg derfor til en **Disk**
   (Settings → Disks → Add Disk, 1 GB holder lenge) med **mount path `/data`**.
   Disken koster noen kroner i måneden, men da er alle tipsene trygge.
   Alternativ uten kostnad: [Railway](https://railway.app) med et "Volume"
   montert på `/data` (gratiskreditter holder fint til en vennegjeng).
6. Trykk **Deploy**. Etter et minutt får du en adresse som
   `https://vm-tippet.onrender.com` – den sender du til gjengen. 🎉

> Gratisnivået "sovner" etter 15 min uten besøk; første besøk etterpå tar ~30 sek.
> Helt OK for en tippeliga.

## 4 · Automatiske resultater (football-data.org)

1. Registrer deg gratis på [football-data.org](https://www.football-data.org/) og hent API-nøkkelen din.
2. Sett den som miljøvariabel `FOOTBALL_DATA_TOKEN` (lokalt eller på Render). **Ikke** legg nøkkelen
   i koden eller i git – den skal bare ligge som miljøvariabel på serveren.
3. I adminpanelet → **Resultater** → trykk **«Hent resultater automatisk»**.
   Serveren henter da gruppetabellene og alle ferdigspilte sluttspillkamper for VM
   og fyller inn resultatene. Du kan alltid justere manuelt etterpå og trykke
   **Lagre resultater**.

### Automatisk oppdatering + kampwidget

Når `FOOTBALL_DATA_TOKEN` er satt skjer to ting av seg selv:

- **Auto-sync:** serveren henter resultater jevnlig på egen hånd – ofte (hvert ~90. sek) mens
  en kamp pågår, og som et sikkerhetsnett en gang i halvtimen ellers. Poengene oppdateres
  altså uten at du trenger å trykke på noe under kampene.
- **Kampwidget:** øverst på resultatlista vises den kampen som er live (eller den neste).
  Dra til høyre (eller pil ►) for neste kamp, til venstre (eller pil ◄) for ferdigspilte
  resultater. Den oppdaterer seg selv hvert 30. sekund.

Klientene snakker bare med din egen server (`/api/fixtures`), aldri direkte med
football-data – og alle svar caches, så rategrensen på ca. 10 kall/min holder med god margin.

Gratisnivået hos football-data har altså en grense på ca. 10 kall i minuttet, men
cachingen sørger for at serveren holder seg godt under den.

## Poengsystem

| Hva | Poeng |
|---|---|
| Riktig plassering i gruppen (per lag) | 2 |
| Riktig lag i topp 2, men feil rekkefølge | 1 |
| Riktig treer som går videre | 1 |
| Lag du sendte til åttedelsfinalen som kom dit | 2 |
| … til kvartfinalen | 4 |
| … til semifinalen | 6 |
| … til finalen | 8 |
| Riktig verdensmester | 10 |
| Riktig vinner av bronsefinalen | 4 |
| Riktig toppscorer / Golden Glove / turneringens spiller / unge spiller | 5 hver |

Vil du endre vektingen? Alt ligger i `PTS`-objektet øverst i `server.js`
(og teksten i adminpanelet i `public/js/app.js`).

## Verdt å vite

- **Kodene er passord.** Alle som har en spillers kode kan endre tipset deres,
  og admin-koden gir full kontroll – del dem privat.
- Tipsene til andre er skjult i appen fram til fristen, og serveren sender dem
  ikke ut før da.
- Fristen står som 11. juni 2026 kl. 09:00 norsk tid, og kan endres i
  adminpanelet under **Innstillinger**.
- Flaggene hentes fra [flagcdn.com](https://flagcdn.com). Vil du være helt
  selvforsynt kan du laste ned flaggene til `public/flags/` og bytte URL-en i
  `flag()`-funksjonen i `app.js`.
