# Arbetssätt: lokal mapp eller molnsession med pull request

Den här mappen förklarar det nya sättet att arbeta med Claude i projektet, där Claude jobbar i en **molnsession**
och skapar **underlag för en pull request (PR)** på GitHub, i stället för att ändra filerna i mappen på Kents dator.

## Läs här (klicka)

| Vad | Länk |
|-----|------|
| **Förklaringssidan**, med fem skärmbilder från PR #2 | [molnsession_pr.html (live)](https://kentlundgren.github.io/Bjerred-el/Arbetssatt/molnsession_pr.html) |
| **Elöversikten**, huvudsidan (`index.html`) | [kentlundgren.github.io/Bjerred-el](https://kentlundgren.github.io/Bjerred-el/) |
| De fem bilderna (mappen `Bilder`) | [Bilder på GitHub](https://github.com/kentlundgren/Bjerred-el/tree/main/Bilder) |

Förklaringssidan har en länk tillbaka till elöversikten överst, och elöversikten visar november 2026 som en ny punkt i diagrammen.

## Kort sammanfattning

1. **Lokal mapp (som förut):** Claude ändrar filerna i mappen på Kents dator. Kent ser ändringarna i Cursor och committar och pushar själv.
2. **Molnsession (nytt):** Claude arbetar i en egen kopia i molnet, skapar en gren (till exempel `claude/determined-ramanujan-qntb8y`), committar
   och pushar den. Det är **underlaget** för en PR.
3. **Kent bestämmer.** På GitHub trycker Kent *Compare & pull request*, granskar *Files changed* och väljer *Merge pull request* och *Confirm merge*.
   Först då ändras `main`, och sajten på GitHub Pages uppdateras.
4. **Efter merge** hämtar Kent resultatet till datorn i Cursor:
   ```
   git switch main
   git pull
   git status
   ```

## Grenar (branches): så hanterar du sidan Branches

Förut fanns bara `main`. Nu kan fler grenar finnas, och det är normalt: en gren är en parallell kopia där ändringar görs utan att `main` påverkas.
`main` är den enda som publiceras på GitHub Pages. Fullständig förklaring med exempel finns på
[förklaringssidan](https://kentlundgren.github.io/Bjerred-el/Arbetssatt/molnsession_pr.html#grenar) (efter merge).

| Kolumn på sidan Branches | Betyder |
|--------------------------|---------|
| **Behind** | commits som finns på `main` men inte på grenen |
| **Ahead** | commits som finns på grenen men **inte** på `main` ännu (0 = allt är redan infört) |

Läget 2026-12-05 på [Branches](https://github.com/kentlundgren/Bjerred-el/branches):

| Gren | Behind / Ahead | Vad du gör |
|------|----------------|------------|
| `main` | Default | Behåll alltid. |
| `claude/determined-ramanujan-qntb8y` | 0 / 1 | Skapa en PR och merge. Därefter kan grenen raderas (knappen *Delete branch*) eller lämnas. |
| `claude/add-claude-documentation-whziW` | 171 / 1 | Gammal (maj 2026). Dess enda commit lägger till `CLAUDE.md`, som finns i nyare version på `main`. Troligen obsolet: titta, och radera om du inte vill ha den. |

Tumregler: radera en gren efter att dess PR är mergad (ändringarna finns kvar i `main`, och GitHub visar *Restore* direkt efter om du raderar fel).
Radera aldrig en gren med Ahead större än 0 utan att ha tittat på vad den innehåller. I Cursor tar `git fetch --prune` bort lokala spår av raderade grenar.

## Varför jobbade Claude inte i den lokala mappen?

Sessionen startades som en **molnsession**. Den körs hos Anthropic och kan inte se din dator, så den klonade repot från GitHub och arbetade på en gren.
Vill du jobba som förut, direkt i den lokala mappen och utan extra grenar, startar du Claude Code i Cursor i mappen (eller använder Remote Control, där sessionen
körs på din dator). Då ändras filerna i mappen och du committar och pushar själv. Se avsnittet på förklaringssidan:
[Varför jobbade Claude inte i din lokala mapp](https://kentlundgren.github.io/Bjerred-el/Arbetssatt/molnsession_pr.html#lokalt).

## De fem bilderna (2026-12-05)

| Bild | Visar |
|------|-------|
| [bild 01](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_01.jpg) | PR #2 öppen: två commits, 13 ändrade filer, "No conflicts with base branch" och knappen *Merge pull request* |
| [bild 02](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_02.jpg) | Bekräftelsen, knappen *Confirm merge* |
| [bild 03](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_03.jpg) | PR #2 mergad (lila *Merged*), commit `22b0565` på `main` |
| [bild 04](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_04.jpg) | Repots förstasida efter merge, med mapparna som ändrats |
| [bild 05](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_05.jpg) | Elöversikten med november 2026 som ny punkt i diagrammen |

## Filer

| Fil | Innehåll |
|-----|----------|
| [`molnsession_pr.html`](https://github.com/kentlundgren/Bjerred-el/blob/main/Arbetssatt/molnsession_pr.html) | Förklaringssidan. |
| [`molnsession_pr.css`](https://github.com/kentlundgren/Bjerred-el/blob/main/Arbetssatt/molnsession_pr.css) | Stil. |
| [`molnsession_pr.js`](https://github.com/kentlundgren/Bjerred-el/blob/main/Arbetssatt/molnsession_pr.js) | Version och datum i sidfoten, kopieringsknapparna. Version 1.2. |

## Källor

- Anthropic (u.å.) *Use Claude Code in the cloud*. Tillgänglig: https://code.claude.com/docs/en/claude-code-on-the-web (Hämtad 2026-12-05).
- Anthropic (u.å.) *Continue local sessions from any device with Remote Control*. Tillgänglig: https://code.claude.com/docs/en/remote-control (Hämtad 2026-12-05).
- GitHub (u.å.) *About pull requests*. GitHub Docs. Tillgänglig: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests (Hämtad 2026-12-05).
- GitHub (u.å.) *About branches*. GitHub Docs. Tillgänglig: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-branches (Hämtad 2026-12-05).

## Repo

- GitHub: https://github.com/kentlundgren/Bjerred-el
- Lokal sökväg: `D:\VåraFiler_primära_på_SSD\Kent_dokument\Data\HTML\kentlundgren_se\program\Bjerred\El\Arbetssatt`
