# VM-tippet 2026

Tippekonkurranse for fotball-VM 2026. Spillere logger inn med en kode og tipper
gruppespill, treere som går videre, hele sluttspilltreet (inkl. bronsefinale) og
priser. Etter fristen går siden over til en resultatliste med poeng. Admin legger
inn resultater manuelt eller henter dem automatisk fra football-data.org.

## Teknisk

Node.js (18+) med Express. Ingen database – all data ligger i én JSON-fil.
Frontend er ren HTML/CSS/JS uten byggesteg.

```
vm-tippet/
├── server.js              # server + API
├── package.json
├── data/                  # db.json (tips + resultater); daterte backups i data/backups/
└── public/
    ├── index.html
    └── static/
        ├── style.css
        └── script.js
```

## Kjøring

```
npm install
npm start
```

Serveren lytter på port 3000 (eller `PORT`). Admin-koden skrives ut i terminalen
ved første oppstart hvis `ADMIN_CODE` ikke er satt.

## Miljøvariabler

| Variabel | Beskrivelse |
|---|---|
| `ADMIN_CODE` | Admin-kode. Genereres og skrives ut hvis den ikke settes. |
| `DATA_DIR` | Mappe der `db.json` lagres. Standard `./data`. |
| `PORT` | Port. Standard 3000. |
| `FOOTBALL_DATA_TOKEN` | Nøkkel fra football-data.org for automatiske resultater. Valgfri. |

## Resultater fra football-data.org

Med `FOOTBALL_DATA_TOKEN` satt henter serveren resultater automatisk – ofte mens en
kamp pågår (~90 sek), ellers hver halvtime. Gruppetabeller regnes ut fra kampene,
inkludert pågående kamper, med innbyrdes oppgjør som skille. Fair play (kort) finnes
ikke på gratisnivået; ved helt likt brukes en fast rekkefølge. Hver gruppe kan settes
til «Manuell» i admin → Resultater, som fryser rekkefølgen og hopper over sync.

Klientene snakker bare med egen server (`/api/...`), aldri direkte med football-data.
Svar caches, så gratisgrensen på ca. 10 kall/min overholdes. Toppscorerliste hentes
også (gratis). Resultater er noe forsinket på gratisnivået.

## Datalagring og backup

`db.json` ligger i `DATA_DIR`. Serveren skriver en sikkerhetskopi ved hver lagring og
én datert kopi per dag i `data/backups/` (de 7 nyeste beholdes). På en plattform med
flyktig disk (f.eks. Render uten egen Disk) forsvinner disse ved redeploy – ta da
«Eksporter tips» fra admin før deploy. En persistent disk montert på `DATA_DIR` gjør
lagringen varig.

## Poengsystem

| Hva | Poeng |
|---|---|
| Riktig plassering i gruppen (per lag) | 2 |
| Riktig lag i topp 2, men feil rekkefølge | 1 |
| Riktig treer som går videre | 1 |
| Lag sendt til åttedelsfinalen som kom dit | 2 |
| … til kvartfinalen | 4 |
| … til semifinalen | 6 |
| … til finalen | 8 |
| Riktig verdensmester | 10 |
| Riktig vinner av bronsefinalen | 4 |
| Riktig toppscorer / Golden Glove / turneringens spiller / unge spiller | 5 hver |

Vektingen ligger i `PTS`-objektet øverst i `server.js`.

## Merknader

- Koder fungerer som passord; admin-koden gir full kontroll. Del dem privat.
- Andres tips er skjult i appen til fristen, og sendes ikke fra serveren før da.
- Frist og fase styres i admin under Innstillinger.
- Flagg hentes fra flagcdn.com.
