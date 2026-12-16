# LMC Studio – Website

Offizielle Website von **LMC Studio** (Luis D., Eliah Z., Leander H.): kostenlose Browsergames, Paper-Plugins und NeoForge-Mods. Alles für immer kostenlos und Open Source.

- Live: https://luistico12.github.io/lmc-studio/
- Datenschutz: https://luistico12.github.io/lmc-studio/datenschutz.html
- Impressum: https://luistico12.github.io/lmc-studio/impressum.html

## Technik

Reine statische Website ohne Build-Schritt und ohne Laufzeit-Abhängigkeiten:

- `index.html` – Startseite mit Hero-Launcher, Projekten, Team, Open-Source-Versprechen, FAQ und Kontakt
- `datenschutz.html`, `impressum.html` – Rechtliches mit Inhaltsverzeichnis
- `404.html` – eigene Fehlerseite für GitHub Pages
- `assets/css/style.css`, `assets/css/print.css` – Gestaltung und Druckansicht
- `assets/js/boot.js`, `frame-guard.js`, `app.js` – Laden, Schutz vor Einbettung und alle Interaktionen
- `assets/fonts/` – lokal eingebundene Schriften (Inter, Press Start 2P) inklusive OFL-Lizenzen
- `assets/img/` – Vorschaubilder, Icons, Favicon, OG-Bild
- `.well-known/security.txt`, `SECURITY.md` – Hinweise für verantwortungsvolle Sicherheitsmeldungen

## Sicherheit

- Strenge Content-Security-Policy auf allen Seiten (nur eigene Skripte, Stile, Schriften und Bilder)
- Keine Inline-Skripte, keine Inline-Styles, keine Event-Handler im HTML
- Eingebettete Spiele laufen in einem sandboxed iframe
- Auf dieser Website: keine Tracker, keine Werbung, keine externen Schriften oder Skripte (einzelne Spiele laden eigene Drittanbieter-Ressourcen – siehe Datenschutzerklärung)
- `frame-guard.js` verhindert das Einbetten der Seite in fremde Websites

Details siehe [SECURITY.md](SECURITY.md).

## Lokal ansehen

```bash
python3 -m http.server 8000
# oder
npx serve .
```

Dann `http://localhost:8000/` öffnen. Für volle Funktion (Suche, Filter, Spiel-Player) JavaScript aktiviert lassen.

## Deployment

Die Seite wird über **GitHub Pages** aus dem Branch `main` (Ordner `/`) veröffentlicht. Ein Push auf `main` genügt – es gibt keinen Build-Schritt.

## Rechte

- Website-Code: MIT-Lizenz (siehe [LICENSE](LICENSE))
- Schriften: SIL Open Font License 1.1 (siehe `assets/fonts/OFL-*.txt`)
- Spielinhalte, Screenshots und Namen der einzelnen Projekte: siehe jeweiliges Repository auf GitHub

„Minecraft“ ist ein Markenzeichen von Mojang Studios/Microsoft. Keine Verbindung zu Mojang oder Microsoft.
