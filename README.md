# LMC Studio – Website

Offizielle Website von **LMC Studio** (Luis D., Eliah Z., Leander H.): kostenlose Browsergames, Paper-Plugins und NeoForge-Mods. Alles für immer kostenlos; die LMC-Projekte sind Open Source.

- Live: https://luistico12.github.io/lmc-studio/
- Datenschutz: https://luistico12.github.io/lmc-studio/datenschutz.html
- Impressum: https://luistico12.github.io/lmc-studio/impressum.html

## Technik

Reine statische Website ohne Laufzeit-Abhängigkeiten; nur beim Deploy setzt ein kleines Node-Skript die Impressum-Daten ein:

- `index.html` – Startseite mit Hero-Launcher, Projekten, Team, Open-Source-Versprechen, FAQ und Kontakt
- `datenschutz.html`, `impressum.html` – Rechtliches mit Inhaltsverzeichnis (mit Platzhaltern für die Impressum-Daten)
- `404.html` – eigene Fehlerseite für GitHub Pages
- `assets/css/style.css`, `assets/css/print.css` – Gestaltung und Druckansicht
- `assets/js/boot.js`, `frame-guard.js`, `app.js` – Laden, Schutz vor Einbettung und alle Interaktionen
- `assets/fonts/` – lokal eingebundene Schriften (Inter, Press Start 2P) inklusive OFL-Lizenzen
- `assets/img/` – Vorschaubilder, Icons, Favicon, OG-Bild
- `.well-known/security.txt`, `SECURITY.md` – Hinweise für verantwortungsvolle Sicherheitsmeldungen
- `scripts/build.mjs` – baut `_site/` und setzt die Impressum-Secrets ein
- `.github/workflows/deploy.yml` – veröffentlicht `_site/` über GitHub Actions auf GitHub Pages

## Sicherheit

- Strenge Content-Security-Policy auf allen Seiten (nur eigene Skripte, Stile, Schriften und Bilder)
- Keine Inline-Skripte, keine Inline-Styles, keine Event-Handler im HTML
- Eingebettete Spiele laufen in einem sandboxed iframe
- Auf dieser Website: kein Tracking, keine externen Schriften oder Skripte (einzelne Spiele laden eigene Drittanbieter-Ressourcen – siehe Datenschutzerklärung)
- `frame-guard.js` verhindert das Einbetten der Seite in fremde Websites
- Impressum-Daten liegen nur als GitHub-Secrets vor und werden erst beim Deploy in das Pages-Artifact eingesetzt

Details siehe [SECURITY.md](SECURITY.md).

## Lokal ansehen

```bash
python3 -m http.server 8000
# oder
npx serve .
```

Dann `http://localhost:8000/` öffnen. Für volle Funktion (Suche, Filter, Spiel-Player) JavaScript aktiviert lassen.

Lokal enthalten `impressum.html` und `datenschutz.html` die Platzhalter `{{IMPRINT_NAME}}`, `{{IMPRINT_STREET}}`, `{{IMPRINT_CITY}}` und `{{IMPRINT_EMAIL}}`. Die echten Werte setzt nur der Deploy-Workflow ein.

## Deployment

Die Seite wird über **GitHub Pages** aus GitHub Actions veröffentlicht (`.github/workflows/deploy.yml`). Ein Push auf `main` startet den Build; du kannst ihn auch manuell im Tab „Actions“ starten.

Die persönlichen Angaben für Impressum und Datenschutz stehen **nicht** im Repository. Beim Build liest `scripts/build.mjs` die Repository-Secrets `IMPRINT_NAME`, `IMPRINT_STREET`, `IMPRINT_CITY` und `IMPRINT_EMAIL`, setzt sie in eine Kopie unter `_site/` ein und lädt diese als Pages-Artifact hoch. Die Werte werden nie ins Repository geschrieben und nicht in den Logs ausgegeben. Fehlt ein Secret, bricht der Build ab, damit keine Platzhalter online gehen.

Auf der veröffentlichten Website sind die Impressum-Angaben öffentlich sichtbar – das ist der Zweck eines Impressums. Auch das Pages-Artifact des Deploy-Runs ist öffentlich herunterladbar. Im GitHub-Repository stehen nur die Platzhalter.

## Rechte

- Website-Code: MIT-Lizenz (siehe [LICENSE](LICENSE))
- Schriften: SIL Open Font License 1.1 (siehe `assets/fonts/OFL-*.txt`)
- Spielinhalte, Screenshots und Namen der einzelnen Projekte: siehe jeweiliges Repository auf GitHub; „Steal a Guy“ (von Eliah) läuft auf Freebuff Sites und ist nicht Open Source

„Minecraft“ ist ein Markenzeichen von Mojang Studios/Microsoft. Keine Verbindung zu Mojang oder Microsoft.
