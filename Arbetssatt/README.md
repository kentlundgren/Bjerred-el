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
| [`molnsession_pr.js`](https://github.com/kentlundgren/Bjerred-el/blob/main/Arbetssatt/molnsession_pr.js) | Version och datum i sidfoten, kopieringsknapparna. Version 1.1. |

## Källor

- Anthropic (u.å.) *Use Claude Code in the cloud*. Tillgänglig: https://code.claude.com/docs/en/claude-code-on-the-web (Hämtad 2026-12-05).
- GitHub (u.å.) *About pull requests*. GitHub Docs. Tillgänglig: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests (Hämtad 2026-12-05).
- GitHub (u.å.) *About branches*. GitHub Docs. Tillgänglig: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-branches (Hämtad 2026-12-05).

## Repo

- GitHub: https://github.com/kentlundgren/Bjerred-el
- Lokal sökväg: `D:\VåraFiler_primära_på_SSD\Kent_dokument\Data\HTML\kentlundgren_se\program\Bjerred\El\Arbetssatt`
