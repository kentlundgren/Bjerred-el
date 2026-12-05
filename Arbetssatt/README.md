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
| `claude/add-claude-documentation-whziW` | 172 / 1 | Gammal (maj 2026). Dess enda commit är en äldre engelsk `CLAUDE.md` (105 rader), ersatt av en svensk på `main` (182 rader). **Kan raderas.** |

Tumregler: radera en gren efter att dess PR är mergad (ändringarna finns kvar i `main`, och GitHub visar *Restore* direkt efter om du raderar fel).
Radera aldrig en gren med Ahead större än 0 utan att ha tittat på vad den innehåller. I Cursor tar `git fetch --prune` bort lokala spår av raderade grenar.

## Hittar du inte knappen "Compare & pull request"?

Den gula rutan är bara en genväg som GitHub ibland inte visar. Två andra vägar:

1. **Via grenens sida:** klicka på grenen (till exempel `claude/determined-ramanujan-qntb8y`), tryck **Contribute** och sedan **Open pull request**.
2. **Via fliken Pull requests:** **New pull request**, välj base `main` och compare `claude/determined-ramanujan-qntb8y`, sedan **Create pull request**.

Därefter: granska *Files changed*, kontrollera *No conflicts with base branch*, och tryck **Merge pull request** och **Confirm merge**.

## Städa grenar och återvänd till `main`

1. Radera den gamla grenen `claude/add-claude-documentation-whziW` (papperskorgen på sidan Branches). Dess enda commit är en äldre `CLAUDE.md` som ersatts av en nyare på `main`.
2. Skapa PR för `claude/determined-ramanujan-qntb8y` och merge.
3. Klicka **Delete branch** direkt efter mergen. Då finns bara `main` kvar på GitHub.
4. I Cursor: `git switch main`, `git pull`, `git fetch --prune`, `git branch -a`, `git status`.

## Fördelar och begränsningar med molnet

**Fördelar:** sessionen fortsätter när du stänger datorn och kan följas från telefon eller webb; flera uppgifter kan köra parallellt; allt körs i en isolerad dator
(inte på din); granskningssteget (PR) ger ett säkerhetsnät före `main`; sessionen startar rent från GitHub; ingen extra avgift för den virtuella datorn.

**Begränsningar:** sessionen ser inte dina lokala filer (till exempel den lokala skillen `bjerred-ekonommail`); nätverket är begränsat till tillåtna webbadresser;
extra steg (gren, PR, merge, `git pull`); funktionen att låta en molnsession använda en mapp på din dator gäller enligt dokumentationen Mac och Linux, inte Windows.

Detaljer och en tabell över vad du bör välja när finns på förklaringssidan: [Fördelar och begränsningar](https://kentlundgren.github.io/Bjerred-el/Arbetssatt/molnsession_pr.html#fordelar).

**Så vet du att du är i molnet:** Claude säger till i första svaret (regel i `CLAUDE.md`), sökvägarna börjar med `/home/user/` i stället för `D:\`, och ändringarna syns inte i Cursor förrän du kör `git pull`.

## Varför jobbade Claude inte i den lokala mappen?

Sessionen startades som en **molnsession**. Den körs hos Anthropic och kan inte se din dator, så den klonade repot från GitHub och arbetade på en gren.
Vill du jobba som förut, direkt i den lokala mappen och utan extra grenar, startar du Claude Code i Cursor i mappen (eller använder Remote Control, där sessionen
körs på din dator). Då ändras filerna i mappen och du committar och pushar själv. Se avsnittet på förklaringssidan:
[Varför jobbade Claude inte i din lokala mapp](https://kentlundgren.github.io/Bjerred-el/Arbetssatt/molnsession_pr.html#lokalt).

## De fjorton bilderna (2026-12-05)

| Bild | Visar |
|------|-------|
| [bild 01](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_01.jpg) | PR #2 öppen: två commits, 13 ändrade filer, "No conflicts with base branch" och knappen *Merge pull request* |
| [bild 02](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_02.jpg) | Bekräftelsen, knappen *Confirm merge* |
| [bild 03](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_03.jpg) | PR #2 mergad (lila *Merged*), commit `22b0565` på `main` |
| [bild 04](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_04.jpg) | Repots förstasida efter merge, med mapparna som ändrats |
| [bild 05](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_05.jpg) | Elöversikten med november 2026 som ny punkt i diagrammen |
| [bild 06](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_06_branches.jpg) | Sidan Branches, med Kents frågor om vilken gren som kan raderas |
| [bild 07](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_07_branches.jpg) | Samma Branches-bild som bild 06 (visas inte två gånger på förklaringssidan) |
| [bild 08](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_08_contribute.jpg) | Grenens sida: "4 commits ahead of main" och knappen *Contribute* |
| [bild 09](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_09_create_PR.jpg) | *Open a pull request*: base `main`, "Able to merge", knappen *Create pull request* |
| [bild 10](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_10_merge_PR.jpg) | PR #3 öppen, "No conflicts with base branch", knappen *Merge pull request* |
| [bild 11](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_11_confirm_PR.jpg) | *Confirm merge* |
| [bild 12](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_12_delete_branch.jpg) | PR #3 mergad, knappen *Delete branch* |
| [bild 13](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_13_bara_main_kvar.jpg) | Sidan Branches: bara `main` kvar |
| [bild 14](https://github.com/kentlundgren/Bjerred-el/blob/main/Bilder/Claude_skapar_underlag_for_PR_261205_bild_14_Cursor.jpg) | Cursors källkontroll: 5↓ 1↑ och sju ocommittade bilder |

## Filer

| Fil | Innehåll |
|-----|----------|
| [`molnsession_pr.html`](https://github.com/kentlundgren/Bjerred-el/blob/main/Arbetssatt/molnsession_pr.html) | Förklaringssidan. |
| [`molnsession_pr.css`](https://github.com/kentlundgren/Bjerred-el/blob/main/Arbetssatt/molnsession_pr.css) | Stil. |
| [`molnsession_pr.js`](https://github.com/kentlundgren/Bjerred-el/blob/main/Arbetssatt/molnsession_pr.js) | Version och datum i sidfoten, kopieringsknapparna. Version 1.4. |

## Källor

- Anthropic (u.å.) *Use Claude Code in the cloud*. Tillgänglig: https://code.claude.com/docs/en/claude-code-on-the-web (Hämtad 2026-12-05).
- Anthropic (u.å.) *Continue local sessions from any device with Remote Control*. Tillgänglig: https://code.claude.com/docs/en/remote-control (Hämtad 2026-12-05).
- GitHub (u.å.) *About pull requests*. GitHub Docs. Tillgänglig: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests (Hämtad 2026-12-05).
- GitHub (u.å.) *About branches*. GitHub Docs. Tillgänglig: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-branches (Hämtad 2026-12-05).

## Repo

- GitHub: https://github.com/kentlundgren/Bjerred-el
- Lokal sökväg: `D:\VåraFiler_primära_på_SSD\Kent_dokument\Data\HTML\kentlundgren_se\program\Bjerred\El\Arbetssatt`
