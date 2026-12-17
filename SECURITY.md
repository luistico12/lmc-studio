# Sicherheitsrichtlinie

Wir nehmen Sicherheit ernst – auch bei einem kostenlosen Hobby-Projekt.

## Sicherheitslücke melden

Bitte melde Sicherheitsprobleme **verantwortungsvoll** und nicht öffentlich:

1. **GitHub Security Advisory** (bevorzugt): https://github.com/luistico12/lmc-studio/security/advisories/new
2. **Discord**: https://discord.com/invite/Ms6AvGs56Z – schreibe uns dort direkt an.

Bitte nenne in deiner Meldung:

- die betroffene Seite oder Datei (z. B. `index.html`, `assets/js/app.js`),
- eine kurze Beschreibung des Problems und mögliche Auswirkungen,
- Schritte zum Nachvollziehen (falls vorhanden),
- optional einen Verbesserungsvorschlag.

Wir bemühen uns um eine schnelle Rückmeldung. Bitte gib uns angemessene Zeit zur Behebung, bevor du Details veröffentlichst. Wir sind ein privates Projekt und können keine Prämien zahlen – wir nennen dich aber gern in der Änderungshistorie, wenn du möchtest.

## Was diese Website schützt

- **Content-Security-Policy**: Nur eigene Skripte, Stile, Schriften und Bilder. Inline-Skripte und Event-Handler sind blockiert (`script-src 'self'`, `style-src 'self'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`).
- **Keine externen Ressourcen auf dieser Website**: Alle Schriften, Icons und Bilder liegen lokal. Keine Tracker, keine Werbung, keine Drittanbieter-Skripte. Einzelne verlinkte bzw. eingebettete Spiele können eigene Drittanbieter-Ressourcen laden; das ist in der Datenschutzerklärung aufgeführt.
- **Sandbox für Spiele**: Eingebettete Spiele laufen in einem `<iframe>` mit eingeschränkten Rechten (Skripte, Formulare, Popups und Mauszeiger-Sperre nur im eigenen Rahmen, keine Navigation des übergeordneten Fensters). Für lokale Spielstände sind die eigenen Spiele gleichursprünglich eingebunden und teilen daher technisch den Ursprung mit dieser Website; fremde Spiele werden nicht eingebettet.
- **Frameguard**: `assets/js/frame-guard.js` verhindert das Einbetten in fremde Seiten; GitHub Pages erzwingt zusätzlich HTTPS.
- **DOM-Sicherheit**: Nutzereingaben in der Suche werden nur über `textContent` und DOM-APIs eingesetzt, nie als HTML interpretiert. Es gibt keine `eval`-Aufrufe und keine dynamischen Skripte.
- **Keine Datenspeicherung**: Keine Formulare, Konten oder Datenbanken. Auf dieser Website merkt sich nur ein lokaler Eintrag (`lmc-cookie-choice-v1`) den Cookie-Hinweis; Spielstände von Venus Sweepers und Mine the Asteroids liegen ebenfalls nur lokal im Browser, Ant Wars kann sie in seinem eigenen Backend speichern.
- **Impressum-Daten nur als Secrets**: Name, Anschrift und E-Mail für das Impressum stehen nicht im Quellcode. Der Deploy-Workflow setzt die Repository-Secrets erst beim Build in das Pages-Artifact ein und gibt sie nicht in Logs aus. Die eingesetzten Actions sind auf feste Commit-SHAs gepinnt; der Workflow läuft nur auf `main` und hat nur die nötigen Rechte.

## Unterstützte Versionen

Aktuell wird nur der Stand auf dem Branch `main` unterstützt (Version 1.2.0, Stand 17. Dezember 2026).

## Hinweis zu eingebetteten Spielen

Die Spiele liegen in eigenen Repositories auf demselben GitHub-Pages-Host. Sicherheitslücken in einem Spiel gehören in das jeweilige Spiel-Repository. Melde sie uns trotzdem gern – wir leiten sie weiter.
