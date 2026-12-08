# Prüfstände und historische Nachweise

## Statement-Labels und Gruppen-Overviews – 8. Dezember 2026

Ausgangsstand: `1f7b3ef` (PR #33), Branch
`codex/catalog-item-labels-group-overviews`. Items zeigen ihre `label`-Property;
Gruppen-Overviews bleiben beim Import erhalten und werden vor Untergruppen und
Controls angezeigt. Reine Begriffskataloge funktionieren auch ohne Controls,
einschließlich Übersicht und Druckkopie. Control-Suche und Filter behalten ihre
bisherige Semantik; Item-Labels ergänzen den Suchtext.

Erfolgreich geprüft unter macOS mit Node.js 24.22.3 und Playwright 1.63.0:

- ESLint, Prettier, Typprüfung und 82 Unit-/Architekturtests.
- Entwicklungs- und Release-Build einschließlich statischer Artefaktprüfungen.
- 468 reguläre Browsertests in Chromium, Firefox und WebKit.
- Zehn vollständige, pixelidentische Legacy-Vergleiche gegen die eingefrorene Referenz.
- 39 Release-Tests in Chromium, Firefox und WebKit.
- 30 gezielte Part-/Overview-Tests; nach zusätzlicher Synchronisierung des Dateiimports
  nochmals alle 15 neuen Browserfälle erfolgreich. Die Prüfung wartet auf den neuen
  Labeltext, bevor sie die neu importierten Inhalte aufklappt.
- Originaldatei `BSI-TR-03194-1-catalog.json` in allen drei Engines: elf Gruppen-Overviews,
  fünf formatierte Begriffsdefinitionen, Darstellung bei 1440 und 375 Pixeln sowie
  keine JavaScript-Seitenfehler. Desktop- und schmale Screenshots wurden gesichtet.
- Lokale Dokumentationslinks und `git diff --check`.

Die Kommandos aus `package.json` wurden über die lokal installierten CLI-Einstiegspunkte
mit Node ausgeführt, da `npm`/`npx` in dieser Sitzung nicht im Suchpfad verfügbar waren.
Die vollständige gebündelte Node-Laufzeit wurde verwendet; Abhängigkeiten und Lockfile
wurden nicht geändert. Die Browserläufe verwendeten zwei Worker ohne Retries.
Der Linux-Container und GitHub Actions wurden in dieser Sitzung nicht ausgeführt.

Der Originalkatalog enthält keine Statement-Items. Die Labels a/b, verschachtelte
Labels, Titel und Fallbacks werden deshalb mit synthetischen Daten entsprechend dem
übermittelten Screenshot geprüft. Der Originalkatalog und die Screenshots liegen
nicht im Commit; lokale Prüfartefakte stehen unter `test-results/real-catalog/` und
`test-results/final-overviews/`. Die Druckprüfung verwendet eine ersetzte `window.print`
und prüft zusätzlich die Sichtbarkeit unter emuliertem Druckmedium. Sie ersetzt keinen
nativen Druckdialog, Screenreadertest oder eine fachliche Gesamtabnahme.

## CI-Korrektur für reservierten Scrollleistenplatz – 1. Dezember 2026

Der [PR-Lauf #33](https://github.com/bsi-community/Stand-der-Technik-Viewer/actions/runs/46725740559)
zu `a348592` bestand 446 Browsertests; sieben Chromium-Fälle scheiterten allein
an der Zentrierungsmessung. Im festgelegten Linux-Container ließ sich genau dieser
Fehler reproduzieren (sieben Fehler, sechs erfolgreiche Chromium-Fälle).

KERN setzt `scrollbar-gutter: stable` auf `html`. Bei 1895 Pixeln Fensterbreite
betrug die tatsächliche Layoutbreite 1880 Pixel, der Uploadbereich lag korrekt
zwischen x=380 und x=1500. Chromium meldete dennoch 1895 für `innerWidth` und
`clientWidth`; der Test errechnete deshalb fälschlich 7,5 Pixel Abweichung.
Die Zentrierung wird jetzt gegen das Layoutrechteck des Wurzelelements gemessen.
Die Grenze bleibt unter zwei Pixeln; Seitenüberlauf wird separat mit höchstens
einem Pixel Toleranz geprüft. Keine Tests, Retries oder CI-Schritte wurden entfernt.

Nach der Korrektur bestehen alle 39 betroffenen Tests in Chromium, Firefox und
WebKit sowohl unter macOS als auch im Linux-amd64-Container mit dem im Workflow
festgelegten Playwright-Image 1.63.0. ESLint, Prettier und `git diff --check` bestehen.
Die Viewer-Anwendung und ihre Styles wurden nicht geändert. Die folgenden
vollständigen Prüfnachweise des vorherigen Standes bleiben als Historie erhalten.

## Zentrierte leere Arbeitsbereiche – 1. Dezember 2026

Ausgangsstand: `0b2bf32` (Merge von PR #32), neuer Branch
`codex/center-empty-workspaces`. Ohne geladene Quelle des jeweiligen Modells bleibt
nur der zentrierte Uploadbereich sichtbar. Die Sichtbarkeit richtet sich nach den
geladenen Dokumenten; leere Suchergebnisse und Dokumente ohne Datensätze behalten
ihr Seitenmenü. Die letzte Quelle zu entfernen führt aus jeder Darstellung zurück
zum Uploadbereich und setzt den Fokus auf dessen Überschrift. Ausstehende
Suchaktualisierungen werden beim Leeren abgebrochen, damit sie diesen Fokus nicht
durch erneutes Rendering entfernen.

Erfolgreich geprüft unter macOS mit Node.js 24.22.3 und Playwright 1.63.0:

- ESLint, Prettier, Typprüfung und 79 Unit-/Architekturtests.
- Entwicklungsbuild und Prüfung des statischen Artefakts.
- 453 Browsertests in Chromium, Firefox und WebKit, darunter die neuen Abläufe
  für alle drei Arbeitsbereiche: Tastatur-Dateiauswahl, URL, Drag-and-drop,
  ungültige Dateien und anschließende Wiederherstellung, mehrere Quellen,
  Quellenentfernung, Wechsel zu leeren Bereichen, Rückkehr von der Startseite,
  Filter ohne Treffer und Dokumente ohne Datensätze.
- Abschließend 54 gezielte Browserprüfungen einschließlich zusätzlicher
  Assertions für tatsächlich leere Suchergebnisse und fehlende JavaScript-Fehler.
- Alle zehn Legacy-Bildvergleiche identisch; die Referenz wurde nicht verändert.
- Release-Build einschließlich Isolationsprüfung sowie 39 Release-Browsertests.
  Die bisherigen Prüfungen beschädigter Startstrukturen und verzögerter Assets
  bleiben erhalten.
- Leere Ansichten bei 320, 375, 800, 1440 und 1895 CSS-Pixeln auf Zentrierung und
  Seitenüberlauf geprüft. Desktop- und Mobilbilder wurden zusätzlich visuell
  kontrolliert. Bestehende Seitenleistenprüfungen decken weiterhin Skalierung
  mit 125/150 %, Ersatzschriften, große Kataloge und wiederholte Ansichtswechsel ab.

Keine neue Betriebssystemprüfung unter Windows, Screenreader-Abnahme oder Live-
Veröffentlichung. Externe Antworten werden in den automatisierten Tests durch
synthetische Fixtures ersetzt. Die bisherigen datierten Nachweise folgen unverändert.

## Wiederherstellung des nachgewiesenen Windows-Fehlerbilds – 1. Dezember 2026

Ausgangsstand dieses Folgeschritts: `aeb75db` auf
`codex/sidebar-layout-stability`. Die nachträglich übermittelte Datei
`Stand der Technik-Viewer.htm` liefert den zuvor fehlenden Strukturnachweis:
**55 Element-IDs sind doppelt vorhanden**, darunter Komponenten-URL, Komponentensuche,
Mapping-Panel und Startseite; außerdem existieren **zwei `main`-Bereiche**.
Der Abschnitt ab der Komponenten-URL bis zur Startseite ist wiederholt. Seine
schließenden Container verschieben die zweite Filtergruppe und den eigentlichen
Katalog-Hauptinhalt aus dem ursprünglichen Arbeitsbereich. Der erste, korrekt
initialisierte Komponentenbereich bleibt ausgeblendet; die uninitialisierte Kopie
erscheint daneben bzw. darunter. Das erklärt die Screenshots und die Grenzen der
ersten reinen Sichtbarkeitsabsicherung.

Die Kopie enthält einen Hinweis auf das Herausfiltern aktiver Inhalte aus einer
E-Mail. Sie ist daher kein unveränderter HTTP-Mitschnitt. Der Hinweis belegt weder,
dass die Verdopplung durch diesen Filter entstand, noch einen Fehler im Browser
oder Hosting. In den separat abgerufenen veröffentlichten HTML-Dateien gibt es
diese Verdopplung nicht. Der Entstehungsweg der beschädigten Daten bleibt offen;
die konkrete fehlerhafte Struktur und ihre Auswirkungen sind jetzt nachgewiesen.
Die Margin-Regeln erzeugen keine HTML-Elemente und erklären diese Doppelungen nicht.

Die neue Startprüfung kontrolliert die statischen IDs und die Arbeitsbereichsstruktur.
Bei Beschädigung stellt sie den Body aus einer beim Build direkt aus `index.html`
erzeugten, skriptfreien Vorlage wieder her. Version und Bild-URL stammen aus
demselben Build. Erst danach starten KERN, Ereignisbindungen und Dateiimporte.
Intaktes HTML wird nicht ersetzt. Es gibt keine laufende Überwachung/Neuladung
und keinen zusätzlichen Netzabruf; spätere fremde DOM-Eingriffe sind nicht umfasst.

Der synthetische Regressionstest bildet die nachgewiesene Verdopplung nach, ohne
Nutzerdateien oder deren Inhalte einzuchecken. Vor der Korrektur scheiterten alle
drei beschädigten Fälle in Chromium/Firefox/WebKit an den zwei Hauptbereichen;
die drei intakten Kontrollen bestanden. Nach der Korrektur bestehen alle sechs.
Der Test prüft zusätzlich Uploads aller drei Modelle, Suche/Reset, Bildladen,
richtige Bereichstrennung und schmale Darstellung.

Zusätzlich wurde die tatsächlich übermittelte HTML-Datei lokal mit dem passenden
Stylesheet als Ausgangsbild gerendert und separat mit dem korrigierten Startcode
geladen. Chromium, Firefox 155, WebKit und der unveränderte Firefox **153.7.0 ESR**
zeigten vorher jeweils zwei Hauptbereiche/Komponentenfelder und nachher jeweils
einen korrekt eingeordneten Bereich ohne sichtbare fremde Filter. Anschließend
wurden jeweils 899 Anforderungen des vorhandenen BSI-Kernels geladen; auch bei
375 Pixeln trat kein horizontaler Seitenüberlauf auf. Desktop-Vorher-/Nachherbilder
wurden visuell geprüft. Diese Browser liefen unter macOS; eine Ausführung auf
dem ursprünglichen Windows-Gerät wurde damit nicht behauptet.

Erfolgreicher vollständiger Prüfstand (Node.js 24.22.3, macOS):

- ESLint, Prettier, TypeScript und alle 79 Unit-/Architekturtests.
- 414 reguläre Browsertests in Chromium, Firefox und WebKit, einschließlich Druck.
- 39 Release-Tests in diesen drei Browsern.
- Zusätzlich 135 End-to-End- und 13 Release-Tests in Firefox 153.7.0 ESR.
- Beide Builds, Artefakt-/Release-Isolationsprüfungen und alle zehn unveränderten
  Legacy-Bildvergleiche; keine Referenzen aktualisiert.
- `git diff --check` und lokale Dokumentationslinks.

Die drei Drucksimulationen wurden nur im zusätzlichen ESR-Lauf ausgeschlossen,
weil der BiDi-Treiber das Druckmedium nicht umschaltet (siehe vorheriger Befund).
Sie bleiben unverändert Teil der bestandenen regulären Browser-Suite. Die
öffentliche Seite wird erst nach Push, PR, Merge und erfolgreichem Pages-Deployment
aktualisiert. Nach der Veröffentlichung bleibt eine Abnahme auf dem betroffenen
Windows-Gerät sinnvoll; die Wiederherstellung der gelieferten Struktur ist lokal
nachgewiesen.

## Nachprüfung fremder Komponentenfilter – 1. Dezember 2026

Nach den zusätzlichen Screenshots wurde die Prüfung auf die vollständige
HTML-Zuordnung erweitert. Die Rückmeldung nennt Firefox **153.7.0 ESR** unter
Windows 11, die normale öffentliche Adresse ohne Query-Parameter und denselben
Fehler auch in einem privaten Fenster. Ein ausschließlich alter Profilzustand
ist damit keine ausreichende Erklärung.

Die aktuell veröffentlichten HTML-Abrufe mit und ohne Komprimierung waren
byteidentisch. Direkte Prüfungen der öffentlichen Seite in Chromium, Playwright-
Firefox 155 und dem separat von Mozilla geladenen Firefox 153.7.0 ESR ergaben
je drei korrekt eingeordnete Seitenleisten, sechs korrekt eingeordnete Abschnitte,
keine doppelten IDs und keine sichtbaren Komponentenfelder in der Katalogansicht.
Der ESR-Vergleich wurde unter **macOS**, nicht Windows ausgeführt. Zwölf Besuche/
Neuladevorgänge mit aktiviertem HTTP-Cache, deutscher Sprache und einer Windows-
Browserkennung sowie 48 Bereichswechsel reproduzierten den Fehler ebenfalls nicht.
Eine Browserkennung emuliert kein Betriebssystem.

Der neue Test `sidebar-structure.spec.js` prüft die Struktur vor und nach dem
Anwendungsstart, eindeutige IDs, korrekt zugeordnete Felder, genau eine sichtbare
Filterüberschrift und ausgeblendete Nachfahren sämtlicher inaktiver Seitenleisten.
Auf dem bisherigen Fixstand `3a89524` erfolgreich:

- ESLint, Prettier, TypeScript und alle 79 Unit-/Architekturtests.
- Beide Builds und die Artefakt-/Release-Isolationsprüfungen.
- 33 Release-Tests in Chromium, Firefox und WebKit.
- Zusätzlich alle elf Release-Tests und 135 von 138 End-to-End-Abläufen in der
  unveränderten Firefox-153.7.0-ESR-Version über den BiDi-Treiber.

Die drei übrigen ESR-Abläufe betreffen ausschließlich die Druckansicht. Die
Treiberimplementierung von `updateEmulateMedia()` ist leer; ein isolierter Test
bestätigt, dass nach `emulateMedia({media: 'print'})` weiterhin das Bildschirmmedium
aktiv bleibt. Diese drei Ergebnisse sind keine Druckabnahme für ESR. Die regulären
Drucktests im Playwright-Browser waren im vorausgehenden vollständigen Lauf erfolgreich.

Die früheren Margin-/Einrückungsregeln adressieren Anforderungskarten und
Praktik-/Themenüberschriften, keine der Seitenleisten oder ihre Filter. Ein kausaler
Zusammenhang mit dem Screenshot wurde nicht nachgewiesen. Die erste Korrektur
sichert die Sichtbarkeit inaktiver Panels ab, ist aber weiterhin **kein gesicherter
Nachweis für die Behebung des vollständigen Windows-Fehlerbilds**. Zur weiteren
Eingrenzung wird die tatsächliche Elementzuordnung aus dem fehlerhaften Fenster
benötigt; daraus lässt sich eine veränderte HTML-Struktur von einem Darstellungsfehler
bei korrekter Struktur unterscheiden. Bis dahin wird kein weiterer vermuteter
Produktionsfehler als behoben dokumentiert.

## Seitenleisten-Stabilisierung – 1. Dezember 2026

Ausgangsstand: `origin/main` bei `6414686` (PR #31). Feature-Branch:
`codex/sidebar-layout-stability`. Anlass: ausgeblendete Komponentenfelder erscheinen
laut Fehlerbericht in Firefox unter Windows 11 rechts neben der Katalog-Seitenleiste
auf der veröffentlichten GitHub-Pages-Seite.

Die ausgelieferte HTML-Datei entsprach beim Vergleich bytegenau dem aus diesem
Main-Stand gebauten Release. Der vollständige Screenshot-Zustand ließ sich lokal
nicht reproduzieren. Reproduzierbar war dagegen eine Sichtbarkeitslücke beim Start:
Ohne das noch ausstehende Stylesheet oder Anwendungsskript waren die inaktiven
Seitenleisten sichtbar. Die sechs entsprechenden Tests (zwei Verzögerungen in
drei Browsern) schlugen vor der Änderung fehl und bestehen danach. Native
`hidden`-Attribute, synchronisierte Navigation, explizit ausgeblendete geschlossene
Abschnitte und ein einfacher vertikaler Seitenleistenfluss sichern diese Grenzen ab.

Erfolgreich geprüft unter macOS mit Node.js 24.22.3 und den festgelegten Paketversionen:

- ESLint, vollständige Prettier-Prüfung und TypeScript-Prüfung.
- 79 Unit-/Architekturtests in 10 Dateien.
- 414 Browsertests in Chromium, Firefox und WebKit, darunter 15 neue Fälle für
  Seitenleisten, Uploads, Filter, Tastatur, Ansichtswechsel, schmale Fenster,
  Skalierungsfaktoren 1,25/1,5, Ersatzschriften und einen Katalog mit 1001 Controls.
- 30 Release-Tests in den drei Browsern, darunter neun Fälle mit verzögertem Laden
  von Stylesheet, Skript oder Schrift.
- Entwicklungs- und Release-Build samt Artefakt- und Release-Isolationsprüfung.
- Alle zehn Legacy-Bildvergleiche pixelidentisch; keine Referenzen geändert.
- `git diff --check` und lokale Dokumentationslinks.

Zusätzlich wurde der vorhandene `BSI-Stand-der-Technik-Kernel-G0-catalog.json`
mit 899 Anforderungen im fertigen Release-Build in allen drei Browsern geladen.
Fünf Durchläufe mit Bereichswechseln, Öffnen/Schließen und Fensterwechseln zwischen
600 und 1895 Pixeln erzeugten keine Browser-Laufzeitfehler oder sichtbaren
inaktiven Seitenleisten. Desktop- und schmale Firefox-Aufnahmen wurden visuell geprüft.

Im ersten vollständigen Lauf scheiterten zwei bestehende Chromium-Hierarchietests,
weil ihr `locator.all()` vor Abschluss des asynchronen Dateiimports ausgeführt
werden konnte. Die Tests warten jetzt auf die gerenderten Anforderungen bzw. die
ungegliederte Ansicht. Danach bestand der vollständige Lauf ohne Wiederholungen.
Die Änderung betrifft die Testsynchronisation; kein Anwendungscode zur Hierarchie
oder Druckdarstellung wurde angepasst.

Die lokale Vorschau und Schritte für eine Windows-Prüfung stehen in
[kern-preview.md](kern-preview.md#seitenleisten-prüfen). Der genaue Auslöser des
ursprünglichen Windows-Zustands ist nicht abschließend nachgewiesen; die Abnahme
auf dem betroffenen Gerät bleibt offen. Browserkontexte mit verändertem
Skalierungsfaktor ersetzen weder Windows noch echten Browserzoom. Die bestehende
öffentliche Seite wurde nicht verändert; Push, PR und Veröffentlichung folgen
separat durch den Nutzer.

## Katalogfilter und Hierarchielayout – 1. Dezember 2026

Ausgangsstand: `origin/main` bei `21da432` (PR #23). Feature-Branch:
`codex/catalog-threats-and-hierarchy`. Geprüft wurden Accordion-Abstände,
mehrstufige Einrückungen und der neue Filter für elementare Gefährdungen.

Lokal unter macOS mit Node.js 24.22.3 und den festgelegten Paketversionen erfolgreich:

- ESLint, vollständige Prettier-Prüfung und TypeScript-Prüfung.
- 79 Unit-/Architekturtests in 10 Dateien, darunter drei neue Gefährdungsfälle.
- 399 Browsertests in Chromium, Firefox und WebKit, darunter 24 neue Fälle für
  Filter, Quellenwechsel, Entfernen, Zurücksetzen, Tastatur, lange Inhalte,
  Einrückung bis 24 Unterebenen, schmale Ansichten und Druckkopie.
- Entwicklungs- und Release-Build samt Artefakt- und Release-Isolationsprüfung.
- Alle zehn Legacy-Bildvergleiche pixelidentisch; keine Referenzen geändert.
- 21 Release-Tests in den drei Browsern.
- `git diff --check` sowie lokale Dokumentationslinks.

Zusätzlich wurden die lokal vorhandenen Echtdaten `BSI-Stand-der-Technik-Kernel-G0-catalog.json`
(899 Anforderungen) und `wlan-catalog.json` (23 Anforderungen) im Release-Build
in allen drei Browsern geladen. `G 0.18` liefert jeweils die unabhängig aus den
Quelldaten ermittelten 386 beziehungsweise 13 Treffer. Die Hierarchie
`BES.2.1` → `BES.2.1.4` → `BES.2.1.4.1` wurde bei 1440, 375 und 320 Pixeln
auf zunehmende Einrückung und fehlenden horizontalen Seitenüberlauf geprüft.
Es traten keine JavaScript-Seitenfehler auf. Desktop- und Mobil-Screenshots der
synthetischen Hierarchie sowie die Desktopdarstellung des echten BES.2-Bereichs
wurden zusätzlich visuell kontrolliert.

Prüfprotokolle und Screenshots liegen lokal im ignorierten Verzeichnis
`test-results/catalog-adjustments/`; Echtdaten sind nicht Bestandteil der Fixtures.
Die regulären Prüfungen liefen mit synthetischen Netzwerkantworten. Der Drucktest
ersetzt `window.print`; ein echter Betriebssystem-Druckdialog, Screenreader-Abnahme,
Linux-CI und ein erneutes öffentliches Deployment sind damit nicht nachgewiesen.

## PR #23: Abbruch beim Linux-Browsersetup – 27. Oktober 2026

Die beiden Läufe für `f134bc9` endeten am unveränderten 20-Minuten-Joblimit:
[PR-Lauf 40486337414](https://github.com/bsi-community/Stand-der-Technik-Viewer/actions/runs/40486337414)
und [Push-Lauf 40486288985](https://github.com/bsi-community/Stand-der-Technik-Viewer/actions/runs/40486288985).
Im PR-Lauf dauerte allein der APT-Download von 119 MB über
`azure.archive.ubuntu.com` 13 Minuten 59 Sekunden. Danach liefen die Prüfungen
fehlerfrei bis zum Jobabbruch während WebKit; im Push-Lauf wurde bereits die
Installation abgebrochen. Es lag kein fehlgeschlagener Assessment-Part-Test vor.

Der Prüfjob verwendet jetzt das offizielle Image `mcr.microsoft.com/playwright:v1.63.0-noble`
mit festgeschriebenem Registry-Digest und vorinstallierten Browsern sowie
Linux-Bibliotheken. Die Image-Version entspricht sämtlichen Playwright-Paketen
im Lockfile; ein neuer Unit-Test sichert diese Zuordnung bei Updates ab.
Der erste Containerlauf (`3e5c7d1`) beseitigte den langen Download, deckte jedoch
eine zusätzliche Benutzerkonfiguration auf: Chromium und WebKit bestanden alle
250 Fälle, während Firefox den Start als root mit einem fremden Home-Verzeichnis
verweigerte. Der Container läuft deshalb mit UID 1001 gemäß der Playwright-
GitHub-Actions-Anleitung. Ein vorgelagerter Browserstartcheck prüft alle drei
Engines, bevor die vollständige Suite beginnt.

Es entfallen nur die APT-/Browserinstallationen, keine Tests. Joblimit,
Deploymentbedingungen und Referenzbilder bleiben unverändert.

Lokal erfolgreich: Lint, vollständige Formatprüfung, TypeScript und
76 Unit-/Architekturtests. Die Registry bestätigt das gepinnte Image für Linux
amd64 und arm64. Ein lokaler Linux-Containerlauf fand wegen des inaktiven
Docker-Daemons nicht statt. Die maßgebliche Linux-Validierung erfolgt im
`verify`-Check von [PR #23](https://github.com/bsi-community/Stand-der-Technik-Viewer/pull/23/checks).

## Deutsche Assessment-Überschriften – 27. Oktober 2026

Auf `codex/catalog-assessment-labels`, ausgehend von `origin/main` (`34eeb2b`,
PR #22), wurden die Standardüberschriften „Prüfmethode“ und „Prüfziel“ ergänzt.
Die erweiterten synthetischen Part-Fixtures prüfen fehlende, leere und aus
Leerzeichen bestehende Titel, eigene Titel sowie verschachtelte Assessment-Parts
in der Katalog- und Druckansicht.

Erfolgreich: Lint, vollständige Formatprüfung, TypeScript, 75 Unit-/Architekturtests,
15 gezielte Part-Browserfälle und 21 Release-Browserfälle in Chromium, Firefox
und WebKit. Entwicklungs- und Release-Build bestehen die Artefaktprüfung;
alle zehn Legacy-Bildvergleiche sind pixelidentisch. Der vollständige reguläre
Browserlauf wurde für diese reine Überschriftenergänzung nicht erneut ausgeführt.
Die Änderungen sind lokal vorbereitet, nicht committet oder gepusht.

## Control-Parts und eigene Titel – 27. Oktober 2026

Vorbereitet auf `codex/catalog-part-titles`, ausgehend von `origin/main`
(`55c4d74`, PR #21). Alle Control-Parts bleiben in Quellreihenfolge erhalten,
einschließlich gleicher Namen/Titel und verschachtelter Unterabschnitte.
Titel haben Vorrang vor den bisherigen Bezeichnungen; `statement` bleibt
„Anforderung“. Synthetische Fixtures prüfen Titel-Fallbacks, sichere
Markupdarstellung, Parameter, Listen, Suche, Tastatur und Druckkopie.

Erfolgreich: Lint, vollständige Formatprüfung, TypeScript, 75 Unit-/Architekturtests,
375 reguläre Browserfälle und 21 Release-Browserfälle in Chromium, Firefox und
WebKit ohne Test-Retries. Entwicklungs- und Release-Build bestehen die
Artefaktprüfung. Alle zehn Legacy-Bildvergleiche sind pixelidentisch; die
Referenzen wurden nicht angepasst.

Zusätzlich wurde der lokal bereitgestellte `tr-03183-1-resolved_catalog.json`
im Release-Build in allen drei Browsern geladen: 134 Controls, 563 Parts,
alle Part-Überschriften gegen die Quelle geprüft. Bei 1440 und 375 Pixeln
kein horizontaler Seitenüberlauf und keine JavaScript-Fehler; Desktop- und
Mobilbilder wurden gesichtet. Der Katalog selbst wird nicht eingecheckt.
Die synthetischen Browsertests prüfen lange Part-Titel zusätzlich bei 320 Pixeln.

Die Änderung ist lokal vorbereitet, nicht committet oder gepusht. Der separate
macOS-KERN-Referenzbildlauf wurde für diese Änderung nicht ausgeführt; stattdessen
wurden gezielte Desktop-/Mobilbilder der geänderten Part-Darstellung erstellt.
Druckvorbereitung wurde mit ersetztem Druckdialog geprüft, kein echter PDF-Export.
CI, Deployment und eine echte Screenreader-Abnahme werden nicht behauptet.

## Metadatenlayout und Komponententitel – 13. Oktober 2026

Branch `codex/viewer-metadata-layout` auf `origin/main` nach PR #18 (`6bde8f9`):
sichtbarer Komponentendefinitionstitel analog zum Katalogtitel und gemeinsame
volle Lesebreite für Anmerkungen in allen drei Dokumentansichten. Kurze Angaben
bleiben in einem responsiven Raster; auch strukturierte und verschachtelte
Metadaten erhalten genügend Platz.

Lokal erfolgreich: Lint, vollständige Formatprüfung, TypeScript, 73 Unit-/
Architekturtests, 336 reguläre Browserfälle, zehn unveränderte Legacy-Bildvergleiche,
zwölf KERN-Bildvergleiche und 21 Release-Browserfälle. Entwicklungs- und Release-
Build bestehen die Artefaktprüfung. Die finalen Browserläufe nutzten Chromium,
Firefox und WebKit ohne Test-Retries. Ein bestehender Mapping-Test wurde auf die
nun gemeinsame Layoutklasse angepasst; seine Breitenprüfung bleibt erhalten.

Die zwölf neuen Browserfälle prüfen alle drei Modelle bei 1440, 820, 375 und
320 Pixeln, Absatz-/Listen-/Linkinhalt, verschachtelte Angaben und Tastaturbedienung.
Zusätzlich werden Quellenwechsel, fehlende Titel und sicheres Titel-Markup geprüft.
Desktop- und Mobilbilder wurden visuell gesichtet. Die zwei Komponenten-
Referenzbilder sind wegen des neuen sichtbaren Dokumenttitels gezielt aktualisiert;
die übrigen zehn KERN-Referenzbilder blieben unverändert. Der abschließende
KERN-Bildvergleich lief ohne Aktualisierung der Referenzen erfolgreich.

Diese Änderungen sind lokal geprüft und noch nicht committet oder gepusht.
CI, Merge, Deployment und eine echte Screenreader-Abnahme werden nicht behauptet.

## Automatisches Nachladen referenzierter Kataloge – 13. Oktober 2026

Auf `codex/viewer-public-mappings` ergänzt: automatische Katalogübernahme beim
Import von Component Definitions und Mapping Collections über Datei, URL und
Repository-Auswahl. Die Auflösung verwendet zuerst referenzierte document-ids,
bei deren Fehlen exakte öffentliche Pfade und anschließend exakte Titel. Eine
vorhandene, aber nicht gefundene document-id wird nicht durch schwächere Treffer
ersetzt. Gemeinsamer Repository-Index, begrenzte Parallelität, Download-Cache und
gebündelte Übernahme vermeiden doppelte Abrufe und wiederholtes Rendern.

Lokal erfolgreich: Lint, vollständige Formatprüfung, TypeScript, 73 Unit-/
Architekturtests, 324 reguläre Browserfälle, zehn unveränderte Legacy-Bildvergleiche,
zwölf unveränderte KERN-Bildvergleiche und 21 Release-Browserfälle. Entwicklungs-
und Release-Build bestehen die Artefaktprüfung. Die Browserprüfungen liefen in
Chromium, Firefox und WebKit ohne Test-Retries. Die 54 neuen Browserfälle decken
unter anderem beide Modelle, alle Auflösungsprioritäten, mehrere Referenzen,
konkurrierende Importe, bereits geladene Kataloge sowie verzögerte und fehlerhafte
Netzwerkantworten ab.

Ein zusätzlicher Browserlauf gegen die echte öffentliche Bibliothek bestätigte
den Import der Passwortrichtlinie samt zugehörigem Katalog in etwa 0,8 Sekunden
nach bereitstehendem Index (Einzelmessung, keine Laufzeitgarantie). Die beiden
öffentlichen Mappings und fünf weitere geprüfte Component Definitions liefern
aktuell keine Treffer nach den vorgegebenen exakten Regeln: Dateinamen ohne
auflösbaren Repository-Pfad beziehungsweise abweichende Katalogtitel reichen
nicht aus. Details und Modellquellen: [Katalog-Autoload](catalog-autoload.md).

Diese Erweiterung ist lokal geprüft und noch nicht committet oder gepusht.
Ein CI- oder Veröffentlichungsnachweis für diese Änderungen wird nicht behauptet.

## Öffentliche Mapping-Bibliothek – 13. Oktober 2026

Branch `codex/viewer-public-mappings`: dritte KERN-Modellkachel, Mapping-Suche und
Repository-Dropdowns in Seitenleiste und leerem Arbeitsbereich. Die Liste wird
inklusive Unterordnern bei jedem Start frisch geladen.

Lokal erfolgreich: Lint, vollständige Formatprüfung, TypeScript,
43 Unit-/Architekturtests, 270 reguläre Browserfälle (davon 36 neue Mappingfälle),
zehn unveränderte Legacy-Bildvergleiche und 21 Release-Browserfälle. Beide Builds
bestehen die Artefaktprüfung; der Release enthält weiterhin keine Legacy-/Demo-
Module. Die Browserläufe nutzten Chromium, Firefox und WebKit ohne Test-Retries.
Nach der abschließenden Kachel-Layoutkorrektur wurden die 36 gezielten Browserfälle
sowie Lint, Typprüfung, Unit-Tests und Entwicklungsbuild erneut erfolgreich geprüft.

Zusätzlicher Browserabruf der öffentlichen BSI-Bibliothek: beide verfügbaren
Mapping Collections wurden mit ihren Metadatentiteln angeboten. Das GSMap-Mapping
ließ sich aus dem mittleren Dropdown mit 1.185 Beziehungen öffnen, ohne protokollierte
JavaScript-Fehler. Startseite und Mapping-Ladewege wurden bei 1440 Pixeln,
die Startseite zusätzlich bei 375 und 820 Pixeln visuell geprüft. Die zwei KERN-
Startseitenreferenzen wurden gezielt nach Sichtprüfung aktualisiert. Anschließend
bestanden alle zwölf KERN-Bildvergleiche (zwei Browserfälle) und erneut der
Release-Build samt Artefaktprüfung und allen 21 Release-Browserfällen.

Die Prüfungen sind lokale Nachweise. GitHub-CI und Pages-Veröffentlichung stehen
für diesen Feature-Branch noch aus; keine neue Screenreader- oder fachliche
Gesamtabnahme wird behauptet.

## Startlogo-Korrektur – 12. Oktober 2026

Auf `codex/viewer-startup-logo`, ausgehend von `main` nach PR #16 (`1469c3c`),
wurde das alte PNG aus der initialen HTML-Kopfzeile entfernt. Die neue SVG-Bildmarke
und das Home-Symbol sind bereits ohne geladenes JavaScript/CSS auf ihre vorgesehenen
Maße begrenzt. Das alte Bild wird nur im expliziten Legacy-Vergleich nachgeladen.

Lokal erfolgreich: Lint, vollständige Formatprüfung, TypeScript,
43 Unit-/Architekturtests, 234 reguläre Browserfälle, beide Builds samt Asset- und
Release-Isolationsprüfung, 21 Release-Browserfälle und alle zehn unveränderten
Legacy-Bildvergleiche. Die neuen 18 Startfälle verzögern gezielt Skripte, Stylesheets
oder Versionsantworten bei 375/1280 Pixeln in Chromium, Firefox und WebKit. Sie
prüfen die Logo-Maße schon vor dem fertigen Start und schließen Anforderungen des
alten PNG aus. Beide Browserdurchläufe liefen ohne Test-Retries. Der Ubuntu-CI-
und Pages-Nachweis steht bis zum Push bzw. Merge dieses Folgebranches aus.

## Aktueller Bezug – 12. Oktober 2026

Der KERN-Umbau und die Folgekorrekturen sind auf `main` übernommen: PR #13
(`6e01c199`) und PR #14 (`fc4e960`, Logo und Importbestätigung). Die GitHub-
Prüfungen des letzten PR-Commits `7ed6426` waren für Push und Pull Request
erfolgreich. Der Workflow prüft `main` vor jeder Pages-Veröffentlichung erneut;
maßgeblich für den Live-Stand ist der jeweilige erfolgreiche Deploy-Lauf.

Für die Importkorrektur bestanden lokal Lint, Formatierung, TypeScript,
43 Unit-/Architekturtests, der Build und 36 gezielte Browserprüfungen in drei
Engines. Das ist kein erneuter Volltest aller Ansichten. Frühere KERN-Prüfungen
sind in [kern-migration.md](kern-migration.md) und [kern-acceptance.md](kern-acceptance.md)
datiert dokumentiert. Die echte Screenreader-Abnahme bleibt offen; macOS-KERN-
Bildreferenzen müssen nach der neuen Logo-Kopfzeile erneut abgenommen werden.

Die folgenden Abschnitte sind **historische Prüfberichte**. Ihre Testzahlen,
Branch-Namen und damaligen Aussagen zur noch ausstehenden Veröffentlichung gelten
für den jeweiligen Prüfzeitpunkt, nicht als Beschreibung des heutigen Betriebs.
Aktuelle Befehle und Freigabeschritte: [Prüfstrategie](testing.md) und [Betrieb](deployment.md).

## Deployment-Diagnose vom 12. Oktober 2026

Der [main-Lauf 38244430190](https://github.com/bsi-community/Stand-der-Technik-Viewer/actions/runs/38244430190)
für `fc4e960` scheiterte trotz zuvor grüner PR-Prüfungen: 233 Browserfälle bestanden,
der Firefox-Fall zur responsiven Hierarchietabelle scheiterte an der einmaligen
Breitenmessung unmittelbar nach dem Fenstergrößenwechsel, auch im Wiederholungsversuch.
Der `deploy`-Job wurde deshalb übersprungen. Beim Diagnoseabruf blieb die frühere
Pages-Veröffentlichung aktiv; dies war kein Browsercache-Problem.

Die Messung wurde im Folgebranch auf eine gemeinsame Abfrage des aktuellen DOM
mit begrenztem Warten auf den erwarteten Layoutzustand umgestellt. Anforderungen
an Lesbarkeit, Tabellenüberlauf und Seitenbreite sowie die Veröffentlichungssperre
bei Fehlern bleiben erhalten. Lokal bestanden nach der Korrektur Lint, vollständige Formatprüfung und 36 gezielte
Browserprüfungen (die vier Fälle aus `kern-polish.spec.js`, jeweils dreimal in
Chromium, Firefox und WebKit, mit zwei Workern und ohne Wiederholungsversuche bei
Fehlern). Der Ubuntu-CI-Nachweis für die Korrektur steht bis zum Push aus. Nach
dem zwischenzeitlichen Merge von PR #15 liegt sie separat auf
`codex/viewer-hierarchy-check`, ausgehend von `main` (`51288b4`).

## Historie: Architekturumbau

## Ergänzung vom 08.10.2026: automatische Aktualisierung beim Öffnen

Der Live-Abruf der Pages-Startseite bestätigte `Cache-Control: max-age=600`. Das Firefox-Lesezeichen verweist auf die Root-Adresse; diese und die Mapping-Adresse mit Query-String werden getrennt gecacht. Ein Neuladen der Mapping-Adresse aktualisiert daher nicht zwingend den Cache des Lesezeichens.

Eine vor den Asset-Imports eingebettete Startprüfung vergleicht die Build-Kennung mit einer nicht gecachten Release-Datei und navigiert bei Abweichung einmalig auf eine versionsspezifische URL. Der reguläre Anwendungsstart wartet darauf. Laufende Sitzungen werden nicht erneut geprüft oder neu geladen.

Lokal mit Node.js 24.19.0 bestanden: ESLint, vollständige Prettier-Prüfung, TypeScript-Modellverträge, 42 Unit-/Architektur-/CSS-Tests, Produktionsbuild samt Release-/Assetprüfung, 84 Browserprüfungen und alle zehn vollständigen visuellen Vergleiche. Die visuelle Referenz wurde nicht verändert. Die 30 zusätzlichen Browserprüfungen decken zehn Update-Szenarien in Chromium, Firefox und WebKit ab; darunter ein echter HTTP-Cache mit zehn Minuten Gültigkeit und ein Versionswechsel zwischen zwei Besuchen ohne manuelles Neuladen. Auch entfernte alte Assets, Schleifenschutz, Versionsabruf-Ausfälle und der Erhalt lokaler Mapping-Dateien sind geprüft.

## Ergänzung vom 08.10.2026: Katalogreferenzen in der Mappingansicht

Die vorhandene Source-/Target-Kopfzeile zeigt nun Ressourcenreferenzen und Ladehinweise auch ohne geladene Kataloge. Back-Matter-Titel und -Verweise sowie optionale Versions-Properties werden ausgewertet. Die Version des geladenen Katalogs bleibt ausdrücklich von Angaben im Mapping getrennt; keine Änderung an der bestehenden Katalog-/Control-Zuordnung und keine automatische Nachladung.

Geprüft mit Node.js 24.19.0: ESLint, vollständige Prettier-Prüfung, TypeScript-Modellverträge, 42 Unit-/Architektur-/CSS-Tests, Produktionsbuild und Assetprüfung sowie 54 Browserprüfungen (18 Abläufe in Chromium, Firefox und WebKit) erfolgreich. Die zusätzlichen Abläufe prüfen insbesondere Mapping-only, Laden/Entfernen, mehrere Ressourcen, Filter, Versionen, Back Matter, nicht vertrauenswürdige Inhalte und lange Referenzen auf schmalen Ansichten.

Die ersten CI-Läufe von PR #11 scheiterten ausschließlich an `test:baseline`: Die neue Mapping-Kopfzeile wurde noch mit der alten Oberfläche verglichen. Die frühere Einordnung dieser Abweichung als bloß erwartetes Ergebnis war für den verpflichtenden CI-Check falsch. Die Referenzstrategie wurde deshalb angepasst: unabhängiger Referenzbuild aus einer festen, in `main` enthaltenen Revision plus eingefrorenem Mapping-Patch. Der Workflow und seine Pflichtprüfungen bleiben aktiv; kein Screenshotbereich wird ausgespart.

Die neue Prüfung besteht für alle zehn vollständigen Ansichten einschließlich „Mapping ohne Kataloge“. Eine absichtlich rot eingefärbte Katalogüberschrift im temporären Testbuild wird in beiden Mapping-Zuständen als Fehler erkannt; nach Wiederherstellung bestehen alle zehn Vergleiche erneut. Der CSS-Test schützt weiterhin alle ursprünglichen Stylesheets mit dem ursprünglichen Hash; die neue Gestaltung liegt ausschließlich im ergänzenden `mapping-resource.css`. Die nachfolgenden Angaben dokumentieren unverändert die frühere Abnahme vom 05.10.2026.

Stand: 05.10.2026 · Zielversion: 3.0.0 · Branch: `restructure-viewer`

## Ausgangspunkt und Umfang

Umbau des geklonten Repositorys auf Grundlage von Commit `36c1dc82243360c0f2e8578fc641af2ab80b5a98`. Der Desktop-Viewer wurde nicht verändert. Die bisherige Standalone-Doppeldatei wurde durch ein HTML-Grundgerüst, fachliche JavaScript-Module und geordnete Stylesheets ersetzt. D3 7.8.5 bleibt die Diagrammbibliothek. Die alte benannte HTML-URL bleibt per Weiterleitung erhalten. Alte Dateien und das ursprüngliche Logo bleiben über die Git-Historie wiederherstellbar.

Keine neuen SSP-/Assessment-Ansichten und kein optischer Neuaufbau. Einzige gezielte Bedienverbesserung: Escape, Fokusbegrenzung und Fokusrückgabe im JSON-Dialog. Version 3.0.0 dokumentiert die geänderte Build-/Bereitstellungsform ohne separate Offline-Ausgabe.

## Lokale Ergebnisse

Geprüft unter macOS mit Node.js 24.19.0, Vite 8.3.2 und Playwright 1.63.0:

| Prüfung                                       | Ergebnis                                                       |
| --------------------------------------------- | -------------------------------------------------------------- |
| Frische Installation mit `npm ci`             | Erfolgreich; Lockfile verwendbar                               |
| Abhängigkeitsaudit bei Installation           | 0 bekannte gemeldete Schwachstellen zum Prüfzeitpunkt          |
| ESLint                                        | Erfolgreich                                                    |
| Prettier-Prüfung                              | Erfolgreich                                                    |
| TypeScript-Modellverträge                     | Erfolgreich; bewusst keine vollständige JS-Typabdeckung        |
| Unit-/Architektur-/CSS-Tests                  | 34 erfolgreich                                                 |
| End-to-End                                    | 15 Abläufe × Chromium/Firefox/WebKit = 45 erfolgreich          |
| Produktionsbuild und Asset-/Pages-Pfadprüfung | Erfolgreich                                                    |
| Vergleich mit Ausgangsstand                   | 9 von 9 Screenshots identisch, Versionsschriftzug normalisiert |
| Git-Whitespace-Prüfung                        | Erfolgreich                                                    |

Der CSS-Test vergleicht zusätzlich die vollständige Folge der ursprünglichen Regeln und Deklarationen nach kanonischer Formatierung; Kommentare und reine Formatunterschiede sind ausgenommen. Der Architekturtest prüft Modulzyklen, Domain-Abhängigkeitsgrenzen und die vollständige Verdrahtung der Anwendungsrückrufe.

Die Browserabläufe umfassen: Start/Navigation, alte Einstiegs-URL, Kataloge mit Unteranforderungen, Suche/Reset und kombinierte Gruppenfilter, Komponenten/Capabilities, alle drei Diagrammtypen je Fachbereich, Mapping-Anmerkungen/Lücken, URL-Deep-Links, Fehlerbehandlung, JSON-Dialog mit nicht vertrauenswürdigem Inhalt, mehrere Quellen, Zielobjekthierarchie, schmale Ansicht, Druckvorbereitung/-bereinigung, geladene/fehlende Komponentenimporte, Repository-Suche mit Metadaten, API-Ausfall und Komponenten-Katalog-Cross-Navigation. Nicht abgefangene Browser-Laufzeitfehler führen zum Testfehler.

## Öffentliche Realdokumente

Zusätzlich wurde derselbe lokale Produktionsbuild mit diesen öffentlich verfügbaren BSI-Dokumenten geprüft. Datenrevision: `a12831136f4122a4c43854622180a24f2576a41e` im Repository `BSI-Bund/Stand-der-Technik-Bibliothek`.

| Dokument                              | Umfang          | Ergebnis                                          |
| ------------------------------------- | --------------- | ------------------------------------------------- |
| Anwenderkatalog Grundschutz++         | 5.400.938 Bytes | Laden, Fachansicht und Balkendiagramm erfolgreich |
| Entwurf Keycloak Component Definition | 54.724 Bytes    | Laden, Fachansicht und Balkendiagramm erfolgreich |
| ITGS-to-GS++ Mapping Collection       | 2.775.310 Bytes | Laden, Fachansicht und Balkendiagramm erfolgreich |

Keine dieser Dateien wurde in das Repository kopiert. `npm run test:live` kann diese zusätzliche Online-Prüfung wiederholen; dabei wird die dann aktuelle öffentliche Datenrevision im lokalen Ergebnis protokolliert. Reguläre CI-Tests verwenden ausschließlich kleine synthetische Fixtures und definierte Netzwerkantworten.

## Verbleibende Freigabeschritte und Grenzen

- Kein Commit, Push, Merge oder Deployment wurde im Rahmen der lokalen Umsetzung vorgenommen. Der veröffentlichte Viewer wurde nicht ersetzt.
- Der neue GitHub-Actions-Workflow wurde lokal vorbereitet, aber noch nicht auf GitHub ausgeführt. Organisationsrechte, Environment-Regeln und die Pages-Einstellung können erst dort abschließend bestätigt werden.
- Vor dem ersten Merge muss Pages wie in [deployment.md](deployment.md) beschrieben auf **GitHub Actions** umgestellt werden. Anschließend ist eine Live-Abnahme erforderlich.
- Der automatisierte Drucktest ersetzt `window.print` und prüft Layoutvorbereitung sowie Wiederherstellung; den nativen Druckdialog und den resultierenden PDF-Ausdruck bitte bei der fachlichen Abnahme einmal tatsächlich benutzen.
- Keine vollständige OSCAL-Schemavalidierung, WCAG-Zertifizierung oder unabhängige Sicherheitsprüfung. Die Prüfungen sind konkrete Regressionsevidenz, keine Garantie für jede mögliche Eingabedatei, Browsererweiterung oder zukünftige externe Störung.
- Der visuelle Vergleich betrifft die neun beschriebenen Zustände. Dynamische Force-Graphen sind funktional geprüft, aber nicht pixelgenau verglichen.

## Wiederholung

```sh
npm ci
npx playwright install
npm run check
npm run test:baseline
npm run test:live
git diff --check
```

Browserberichte liegen in `playwright-report/`, Screenshots und Live-Diagnosen in `test-results/`. Beide Verzeichnisse sind absichtlich von Git ausgeschlossen. Zum lokalen manuellen Test: `npm run preview` und `http://127.0.0.1:4173/Stand-der-Technik-Viewer/` öffnen.
