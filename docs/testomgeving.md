# Testomgeving (staging)

Naast de echte site is er een testomgeving om met inhoud te experimenteren:

| | Branch | Adres |
|---|---|---|
| Echte site | `main` | https://oncoguidealternative.github.io/beslisbomen/ |
| Testomgeving | `staging` | https://oncoguidealternative.github.io/beslisbomen/staging/ |

De testomgeving is een volledige kopie van de site, met linksonder een oranje label **Testomgeving**. Zoekmachines nemen hem niet op (noindex). Hij is wel voor iedereen met de link te openen: zet er geen vertrouwelijke inhoud in.

## Werkwijze

1. **Experimenteren:** wijzig bestanden op de branch `staging`. Op GitHub: kies bovenaan links de branch `staging`, open een bestand (bijvoorbeeld `data/vulva/zorgpad.json`) en klik op het potlood. Na het opslaan staat de wijziging binnen een paar minuten op het adres van de testomgeving.
2. **Controleren:** bij elke wijziging lopen dezelfde controles als op de echte site (groen vinkje of rood kruisje bij de commit). Een rood kruisje houdt de testomgeving niet tegen: daar mag het misgaan.
3. **Overnemen:** is een experiment goed, open dan een pull request van `staging` naar `main`. Pas als alle controles groen zijn, kan het samengevoegd worden; dan staat het op de echte site.
4. **Opnieuw beginnen:** wil je de testomgeving gelijktrekken met de echte site, maak dan een pull request van `main` naar `staging` (of vraag Claude de branch opnieuw op `main` te zetten).

## Hoe het werkt

- `.github/workflows/pages.yml` bouwt bij elke wijziging op `main` de site: `main` in de hoofdmap, `staging` in de map `/staging/`. `tools/testomgeving.js` zet in elke pagina van de testomgeving het label en noindex.
- `.github/workflows/staging.yml` start die publicatie ook bij elke wijziging op `staging`. Alleen `main` publiceert zelf.
- Instelling op GitHub (eenmalig): **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Bij de verhuizing naar de IKNL-tenant

Azure Static Web Apps (en vergelijkbare hosting) maakt per branch of pull request een eigen testadres. Daarmee vervalt de map `/staging/`: de branch `staging` krijgt dan zijn eigen adres, bijvoorbeeld `test.oncoguide.nl`.
