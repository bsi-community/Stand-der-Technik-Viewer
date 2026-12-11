# Bedienungsanleitung

[Viewer öffnen](https://bsi-community.github.io/Stand-der-Technik-Viewer/) · [Entwicklung und Betrieb](../README.md)

## Oberfläche und Orientierung

Der Viewer verwendet KERN UX mit lokal ausgelieferter Fira Sans. BundesSans ist
noch nicht integriert. Der normale Einstieg öffnet die Startseite; gezielte
Deep Links können einen bestimmten Arbeitsbereich oder ein Dokument öffnen.
Links oben führt der Home-Button mit dem Häuschen zur Startseite. Die Bildmarke
daneben ist ein Logo ohne eigene Klickfunktion.

Die Arbeitsbereiche `Kataloge`, `Komponentendefinitionen` und `Mappings` besitzen
jeweils eine Seitenleiste für Dateiupload, geladene Quellen sowie Suche und Filter.
Sie erscheint erst, wenn im jeweiligen Bereich ein Dokument geladen ist. Zuvor
steht der Uploadbereich mit Dateiauswahl, URL und Repositoryauswahl mittig auf der
Seite; Seitenleiste und Übersicht mit Null-Zählern bleiben ausgeblendet.
Dokumente in einem anderen Arbeitsbereich ändern daran nichts. Auch ein geladenes
Dokument ohne Datensätze behält seine Quellenverwaltung. Werden durch einen Filter
alle Treffer ausgeblendet, bleibt die Seitenleiste ebenfalls sichtbar. Nach Entfernen
der letzten Quelle erscheint wieder der zentrale Uploadbereich; der Tastaturfokus
wechselt zu dessen Überschrift. Diagramme stehen erst nach einem Import zur Verfügung.
Unterhalb der Arbeitsbereichsnavigation stehen die zugehörige Inhaltsansicht und
die Diagrammtabs. Auf schmalen Bildschirmen ordnen sich Bereiche um; breite
Fachtabellen können innerhalb ihres Rahmens horizontal gescrollt werden.

## Viewer verwenden

1. Im Viewer ein OSCAL-Dokument laden:

   - über die Suche oder die Modellkacheln auf der Startseite ein Dokument aus dem öffentlichen BSI Stand der Technik Repository auswählen,
   - über die Dateiauswahl eine lokale OSCAL-JSON-Datei auswählen oder
   - eine URL zu einem OSCAL-JSON-Dokument eingeben und laden.

   Lokale JSON-Uploads und URL-Importe stehen zunächst im zentralen Uploadbereich und nach dem Laden eines Dokuments in der linken Seitenleiste zur Verfügung. Die Repository-Auswahl wird für Kataloge, Komponentendefinitionen und Mappings angeboten – sowohl unter Dateiupload in der Seitenleiste als auch als dritte Ladeoption im noch leeren Arbeitsbereich.

2. Nach dem Laden können die Katalog-, Komponenten- oder Mappingansicht sowie Suche, Filter, Diagramme, JSON-Detailanzeigen und PDF-Export verwendet werden. Bei geeigneten Katalogen erscheint zusätzlich der Tab `Vererbung Zielobjektkategorien`. Beim Import von Komponentendefinitionen und Mapping Collections ergänzt der Viewer passende öffentliche Kataloge automatisch. Nicht auffindbare Kataloge können weiterhin manuell geladen werden.

### Automatisch zugehörige Kataloge laden

Beim lokalen Dateiimport und beim Laden per URL oder Repositoryauswahl prüft der
Viewer die Katalogreferenzen von Komponentendefinitionen und Mapping Collections.
Er ergänzt passende Kataloge in der Katalogansicht, während der gewählte
Komponenten- oder Mapping-Arbeitsbereich erhalten bleibt. Mehrere Kataloge sind
möglich; bereits geladene Exemplare werden wiederverwendet.

Die Suche bleibt auf tatsächliche OSCAL Catalogs unter `control_layer/` im aktuellen
öffentlichen BSI-Repository begrenzt. Pro Referenz gilt:

1. `document-ids` der referenzierten Back-Matter-Ressource stimmen mit einem der
   `metadata.document-ids` des Katalogs überein. Eine vorhandene ID ist verbindlich:
   Ohne ID-Treffer wird kein anderer Katalog über Pfad oder Titel gewählt.
2. Ohne Document-ID wird ein exakt vorhandener Repositorypfad verwendet. Absolute
   Raw-/GitHub-Links auf `main`, explizite `control_layer/...`-Pfade und relativ zur
   Dokument-URL auflösbare Referenzen werden berücksichtigt. Ein bloßer Dateiname
   wird nicht repositoryweit geraten.
3. Gibt es keinen Pfadtreffer, wird ein exakt übereinstimmender Katalogtitel gesucht.
   Unterschiedliche Großschreibung, Zusätze oder ähnliche Dateinamen genügen nicht.
   Mehrere exakt passende Kataloge bleiben Kandidaten; identische Dokumente werden
   nur einmal geladen.

Die Prüfung betrifft die tatsächlich referenzierten Ressourcen, nicht beliebige
Literaturangaben im Back Matter. Während der Prüfung bleibt der Importstatus
sichtbar. Fehlende Kataloge oder Netzwerkfehler verhindern den Import des
Hauptdokuments nicht; anschließend bleiben die vorhandenen Hinweise auf fehlende
Kataloge sichtbar. Profile werden nicht aufgelöst und fremde Referenz-URLs nicht
automatisch heruntergeladen. Details und Quellen:
[Automatische Katalogauflösung](catalog-autoload.md).

### Rückmeldungen beim Laden

Während eines Imports erscheint ein Ladehinweis. Reine Erfolgsmeldungen wie
„1 Dokument geladen.“ verschwinden nach fünf Sekunden und sofort beim Wechsel
der Ansicht, bei Rückkehr zur Startseite oder beim Entfernen eines Dokuments.
Ein neuer Import ersetzt die vorherige Bestätigung. Fehlermeldungen und gemischte
Ergebnisse mit fehlgeschlagenen Importen werden nicht zeitgesteuert ausgeblendet.
Bereits erfolgreich geladene Dokumente bleiben bei einem weiteren Importfehler erhalten.

## Was der Viewer aktuell kann

### Allgemein

- drei getrennte Arbeitsbereiche in einer Browseranwendung
  - `Kataloge`
  - `Komponentendefinitionen`
  - `Mappings`
- paralleles Laden aller drei Dokumenttypen
  - Catalog per Datei oder URL
  - Component Definition per Datei oder URL
  - Control Mapping Collection per Datei oder URL
- automatische Umschaltung des linken Panels passend zum aktiven Haupt-Tab
- dynamische Summary-Box oberhalb des Inhalts
  - `Kataloganalyse` im Katalogmodus
  - `Komponentenanalyse` im Komponentenmodus
  - `Mappinganalyse` im Mappingmodus
- GitHub-`blob`-Links werden automatisch auf `raw` umgeschrieben
- geladene OSCAL-Dokumente werden in Quellen- und Repository-Auswahlen über `metadata.title` statt über den JSON-Dateinamen bezeichnet
- Repository-Dokumente werden anhand von `metadata.document-ids[].identifier` identifiziert
  - identische Document IDs werden dokumenttypübergreifend nur einmal angezeigt
  - gleiche Titel oder Dateinamen bleiben vollständig sichtbar, wenn ihre Document IDs unterschiedlich sind
  - Dokumente ohne gültige Document ID werden sicherheitshalber nicht zusammengeführt
- SHA-gebundener Browser-Cache für Repository-Titel und Document IDs unveränderter Dateien
- Startseite mit Repository-Suche, Modellkacheln, Nutzungshinweisen und Begriffserklärungen
- vollständig lokale Darstellung im Browser

### Startseite

Die Startseite dient als Einstieg in die Stand der Technik-Bibliothek. Sie enthält:

- eine Suche nach Repository-Dokumenten
- Modellkacheln für `Kataloge`, `Komponentendefinitionen` und `Mappings`
- eine kurze Anleitung `Wie nutze ich den Viewer?`
- eine Begriffserklärung zentraler OSCAL- und Viewer-Begriffe

Über die Kacheln `Kataloge`, `Komponentendefinitionen` und `Mappings` werden die entsprechenden Inhalte aus dem [öffentlichen BSI Stand der Technik GitHub-Repository](https://github.com/BSI-Bund/Stand-der-Technik-Bibliothek) angezeigt. Ein Klick auf ein gelistetes Dokument lädt es direkt im Viewer.

Die Kachel `Mappings` steht auf breiten Bildschirmen rechts neben
`Komponentendefinitionen`. Sie zeigt Mapping Collections aus
[`control_layer/Mappings/`](https://github.com/BSI-Bund/Stand-der-Technik-Bibliothek/tree/main/control_layer/Mappings)
einschließlich aller Themen-Unterordner. Ein ausgewähltes Mapping öffnet sich in
der Mappingansicht und ist auch über die allgemeine Startseitensuche auffindbar.

Bei jedem Start wird die Dateiliste frisch von GitHub abgerufen. Titel und Document
IDs werden nur bei unveränderter Datei-SHA aus dem Browser-Cache übernommen.
Entfernte Dateien verschwinden beim nächsten Start; neue und geänderte Dateien
werden berücksichtigt. Bei einer leeren Liste oder einem Abruffehler ist das
Dropdown deaktiviert und zeigt einen Statushinweis. Bei Fehlern kann die Bibliothek
auf der Startseite erneut geladen werden. Lokale Dateien und URL-Importe bleiben
nutzbar; ein tatsächlicher URL-Abruf setzt die Erreichbarkeit der Quelle voraus.

Die Anleitung erklärt:

- wie Dokumente über Startseitensuche, Modellkachel, lokalen JSON-Upload oder URL geladen werden
- wofür die obere Menüleiste da ist
- welche Inhalte in Katalog-, Komponenten- und Mappingansicht angezeigt werden
- wie die linke Menüleiste in Katalog-, Komponenten- und Mappingansicht für Suche und Filter genutzt wird
- wie aktuelle Katalog- und Komponentenansichten über die Browser-Print-to-PDF-Funktion ausgegeben werden können

### Arbeitsbereiche und Darstellungstabs

- `Kataloge`
- `Komponentendefinitionen`
- `Mappings`
- `Graph`
- `Sunburst`
- `Balkendiagramm`
- konditional: `Vererbung Zielobjektkategorien`

`Graph`, `Sunburst` und `Balkendiagramm` visualisieren den jeweils aktiven Datenmodus und unterstützen Kataloge, Komponentendefinitionen und Control Mappings. Der Crosswalk bleibt die primäre tabellarische Mappingansicht.

Die obere Menüleiste führt zu den Arbeitsbereichen: `Kataloge`, `Komponentendefinitionen` und `Mappings` zeigen die dort geladenen Inhalte an. Die drei allgemeinen Diagramm-Tabs visualisieren den jeweils aktiven Arbeitsbereich.

`Vererbung Zielobjektkategorien` ersetzt die frühere globale JSON-Gesamtansicht. Der Tab wird ausschließlich angezeigt, wenn im aktiven Katalog mindestens eine Control die OSCAL-Property `target_object_categories` verwendet. JSON-Rohdaten einzelner Controls, Anforderungen und Komponenten bleiben über die jeweiligen `JSON`-Buttons verfügbar.

In der Katalog-, Komponenten- und Mappingansicht steht nach dem ersten Import jeweils ein linker Arbeitsbereich zur Verfügung. Beim Start stellt der Viewer eine erkannte doppelte oder beschädigte Oberflächenstruktur automatisch wieder her. Sichtbar ist nur die Seitenleiste des aktiven Arbeitsbereichs; die anderen Seitenleisten bleiben ausgeblendet. Dateiupload und Filter lassen sich unabhängig öffnen und schließen. Beim Schließen oder Wechseln der Ansicht bleiben Eingaben und Auswahlen erhalten. Dort können Inhalte über Volltextsuche und weitere vorgegebene Filterungsmöglichkeiten eingegrenzt werden.

### Volltextsuche in allen drei Arbeitsbereichen

Die Suche verwendet in Katalogen, Komponentendefinitionen und Mappings dieselbe Syntax:

- Mehrere durch Leerzeichen getrennte Begriffe werden mit `UND` verknüpft und müssen alle vorkommen.
  - Beispiel: `Firewall Dokumentation`
- Text in Anführungszeichen wird als eigenständige zusammenhängende Wortfolge gesucht. Alphanumerische Fortsetzungen gelten nicht als Treffer.
  - Beispiel: `"G 0.1"` findet `G 0.1`, aber nicht `G 0.10`, `G 0.12` oder `G 0.18`.
- Der deutsche Operator `ODER` trennt alternative Suchgruppen. Mindestens eine Alternative muss vorkommen; Ergebnisse mit beiden Alternativen werden ebenfalls angezeigt.
  - Beispiel: `"G 0.18" ODER "G 0.20"`
- Groß- und Kleinschreibung werden bei der Suche nicht unterschieden.
- Ein Fragezeichen-Tooltip neben jedem Suchfeld erklärt die Syntax unmittelbar im Viewer.

Treffer werden in den dargestellten Inhalten hervorgehoben. Die übrigen facettierten Filter werden zusätzlich zur Volltextsuche angewendet.

## Begriffserklärungen

Die Startseite enthält kompakte Begriffserklärungen für zentrale Begriffe:

- `OSCAL`
  Die [Open Security Controls Assessment Language (OSCAL)](https://pages.nist.gov/OSCAL/) ist ein standardisiertes, maschinenlesbares Framework, das von NIST entwickelt wurde, um die Effizienz und Konsistenz von Dokumentationen zur Informationssicherheit zu verbessern. Es ermöglicht eine Automatisierung über den gesamten Compliance-Lebenszyklus hinweg.
- `Katalog`
  Kataloge sind maschinenlesbare, standardisierte Sammlungen von Sicherheitsanforderungen. Sie dienen als strukturierte Datenbasis, um Kontrollvorgaben, zum Beispiel aus dem Digitalen Kompendium oder Technischen Richtlinien, eindeutig und automatisierbar zu dokumentieren. Mit [OSCAL-Katalogen](https://pages.nist.gov/OSCAL/learn/concepts/layer/control/catalog/) wird der traditionelle, oft manuelle Prozess der Sicherheitsdokumentation durch einen datenzentrierten Ansatz ersetzt.
- `Anforderung`
  Einzelne Anforderung oder Sicherheitskontrolle innerhalb eines Katalogs.
- `Implementierungsbeschreibung`
  Eine Implementierungsbeschreibung in Form einer [OSCAL-Komponentendefinition](https://pages.nist.gov/OSCAL-Reference/models/v1.1.3/component-definition/) enthält eine Sammlung von Komponenten. Jede Komponente beschreibt, wie eine konkrete Implementierung einer Hardware, Software, eines Dienstes, einer Richtlinie, eines Prozesses oder einer Prozedur bestimmte Vorschriften aus einem oder mehreren OSCAL-Katalogen oder -Profilen unterstützen oder implementieren kann.
- `Mappings`
  Sammlung von Beziehungen zwischen Anforderungen aus verschiedenen Katalogen.
- `Metadata`
  Titel, Version, Datum, Rollen und weitere Verwaltungsinformationen eines Dokuments.
- `Back Matter`
  Anhangsbereich für Ressourcen, Links, Dokumente und Referenzen.

## Mappingansicht

Die Kopfzeile der Mapping-Tabelle benennt für Source und Target die in der Mapping-Datei referenzierten Kataloge, auch wenn noch keine Kataloge geladen wurden. Sie zeigt den Dateinamen bzw. einen vorhandenen Titel, die vollständige Referenz und den Hinweis, den Katalog für Titel und Anforderungstexte in der Katalogansicht zu laden. Bei `#uuid`-Verweisen werden Titel und Dateiverweise aus dem zugehörigen Back Matter ergänzt. Gleiche Ressourcen werden je Tabellenseite zusammengefasst; aktive Filter bestimmen, welche Ressourcen erscheinen.

HTTP-/HTTPS-Referenzen lassen sich öffnen. Relative Referenzen werden bei per URL geladenen Mappings gegen deren Dokument-URL aufgelöst. Bei lokalen Dateien fehlt diese Basis; die Pfade bleiben deshalb als kopierbarer Text sichtbar. Passende Kataloge werden anhand der unten beschriebenen Prioritäten automatisch aus der öffentlichen Bibliothek ergänzt.

**Versionsangaben:** Das [OSCAL Mapping-Modell](https://pages.nist.gov/OSCAL-Reference/models/v1.2.3/mapping/json-reference/#/mapping-collection/mappings/source-resource) verlangt `type` und `href` für die Ressourcenreferenzen, aber keine Katalogversion. `metadata.version` bezeichnet die Mapping-Datei und `metadata.oscal-version` die OSCAL-Modellversion. Beide werden nicht als Katalogversion ausgegeben. Der Viewer zeigt optionale Properties namens `version`, `catalog-version` oder `document-version` an der Ressourcenreferenz oder der direkt referenzierten Back-Matter-Ressource als „Versionsangabe im Mapping“. Diese Angaben können je Herausgeber unterschiedliche Bedeutungen haben; sie sind keine verifizierte Versionsbindung. Die Version eines zugeordneten, geladenen Katalogs erscheint separat aus dessen `metadata.version`. Versionsnummern werden nicht aus Dateinamen geraten.

Für die spätere Identifizierung des tatsächlich verwendeten Stands sollten Mapping-Autoren unveränderliche Referenzen verwenden, etwa eine URL mit Git-Commit statt eines veränderlichen Branches. Back-Matter-Ressourcen können zusätzlich `rlinks[].hashes` zur Integritätsprüfung enthalten. Der Viewer zeigt die Referenzen an, prüft jedoch keine Hashes und bestätigt daher keine historische Dateigleichheit.

- Laden einer OSCAL Control Mapping Collection
  - per Datei-Upload
  - per URL-Import via `fetch`
- gegliederte Mapping-Informationen mit Metadaten, Herkunft/Methodik, Ressourcen und Control-Referenzen; längere Beschreibungen erhalten ausreichend Lesebreite
- Relationship-Werte besitzen deutsche Erläuterungen nach OSCAL aus Sicht der Source; per Maus und Tastatur erreichbar
- sieben Spalten umfassende Crosswalk-Tabelle:
  - Source: `Prose`, `Titel`, `ID`
  - Mitte: `Relationship`
  - Target: `ID`, `Titel`, `Prose`
- Titel und Statement-Prose werden aus parallel geladenen Catalogs ergänzt
- Source- und Target-Katalogtitel stehen einmalig in den Tabellen-Gruppenüberschriften
- Filter nach Volltext, Zielpraktik, Relationship, Source-/Target-Katalog, Matching-Art und Status
- Unterstützung der OSCAL-Relationship-Typen wie `equivalent-to`, `equal-to`, `subset-of`, `superset-of`, `intersects-with` und `no-relationship`
- optionale Anzeige von Control-Titeln, wenn die referenzierten Catalogs parallel geladen sind

## Katalogansicht

### Laden und Navigation

- Laden eines OSCAL Catalog JSON
  - per Datei-Upload
  - per URL-Import via `fetch`
- hierarchische Darstellung mit:
  - Praktiken
  - Themen
  - Gruppen
  - Anforderungen
- Sprunglogik zwischen:
  - Beziehungsboxen und Zielanforderung
  - Graph und Listenansicht

Die Überschrift jeder Gruppe und Untergruppe zeigt den Wert der Property `label`
vor dem Titel. Fehlt diese Property oder ist ihr Wert leer, erscheint die Gruppen-ID
(`id`). Die Gruppenfilter verwenden dieselbe Kennung.

Unteranforderungen aus verschachtelten `controls` stehen eingerückt unter ihrer
übergeordneten Anforderung. Jede weitere Ebene erhält eine zusätzliche Einrückung;
auf schmalen Bildschirmen wird diese platzsparend angepasst. Maßgeblich ist die
OSCAL-Struktur, nicht die Schreibweise der ID. Die Einrückung bleibt bei Filterung
und in der Druckansicht erhalten.

### Überblick einer Gruppe

Gruppen-Parts mit `name: overview` erscheinen als zunächst aufgeklappter „Überblick“
(oder mit eigenem Titel) vor Untergruppen und Anforderungen. Absätze, Hervorhebungen,
Listen, Links und verschachtelte Parts bleiben erhalten. Dies gilt auch für Gruppen
und Kataloge ohne Controls, etwa reine Begriffsbestimmungen. Die Druckausgabe enthält
diese Inhalte ebenfalls. Bei aktiven Filtern und bei der Control-Suche erscheinen
weiterhin nur Gruppen mit passenden Anforderungen; ihre Overviews liefern den Kontext.

### Informationen pro Anforderung

- Titel und ID
- UUID
- Quellkatalog
- Sicherheitsniveau
- Aufwand inkl. Tooltip
- Thema
- Zielobjektkategorien
- Dokumentationsempfehlung
- Modalverben
- Handlungswörter
- Tags
- Schutzziele aus den Custom Properties:
  - `confidentiality` → Vertraulichkeit
  - `integrity` → Integrität
  - `availability` → Verfügbarkeit
  - `authenticity` → Authentizität
- BSI-G0-Gefährdungen aus der Custom Property `threats`
- JSON-Button pro Anforderung

### Detaildarstellung pro Anforderung

- Jeder `part` wird einzeln in der Reihenfolge des Katalogs angezeigt, auch bei mehrfach gleichem `name` oder `title`. Verschachtelte Parts erscheinen unter ihrem übergeordneten Part.
- `item` zeigt eine vorhandene, nicht leere `label`-Property, zum Beispiel `a` oder `b`. Ein eigener Titel wird ergänzt (`a – Titel`). Ohne Label bleibt der eigene Titel beziehungsweise `item` sichtbar. Labels werden bei der Control-Suche berücksichtigt.
- `statement` heißt immer `Anforderung`, unabhängig von einem eigenen `title`, und ist zunächst aufgeklappt.
- Alle anderen Part-Typen verwenden bevorzugt ihren eigenen, nicht leeren `title`. Fehlt dieser, bleibt die bisherige Bezeichnung erhalten: `Hinweise` für `guidance`, `Prüfmethode` für `assessment-method` und `Prüfziel` für `assessment-objective`; ansonsten der Part-Name, ersatzweise die ID oder `Part`.
- Beispielsweise werden zwei `guidance`-Parts mit den Titeln `Assessment Guidance` und `Implementation Guidance` als zwei getrennte Bereiche angezeigt.
- Part-Titel und Inhalte einschließlich Unterabschnitten sind durchsuchbar. Passende Bereiche und ihre übergeordneten Parts werden bei einer Suche aufgeklappt. Die PDF-Druckansicht enthält alle Parts vollständig.
- `Anmerkungen` aus dem separaten Control-Feld `remarks`
- Beziehungen:
  - `required`
  - `related`

### Kataloginformationen

Unter „Katalog Informationen“ steht der Dokumenttitel sichtbar über den aufklappbaren Metadaten. In der Komponentenansicht erscheint entsprechend „Geladene Komponentendefinition“ mit dem Titel aus `metadata.title`; beim Wechsel der Quelle aktualisiert sich dieser Titel.

In allen drei Dokumentansichten nutzen Anmerkungen und Beschreibungen eine eigene Zeile über die volle verfügbare Breite des Metadatenbereichs. Absätze, Listen und Verweise bleiben erhalten. Kurze Angaben wie Version und Änderungsdatum stehen bei ausreichendem Platz nebeneinander; auf schmalen Bildschirmen werden sie untereinander angeordnet.

Unter Backmatter und Trennlinie beginnt der Abschnitt „Anforderungen“. Angezeigt werden außerdem:

- `Metadaten`
- `Backmatter`

Die Anzeige ist bewusst als strukturierte Name/Wert-Darstellung umgesetzt und nicht als Roh-JSON.

### Suche und Filter im Katalog-Modus

- Volltextsuche
- je nach Katalogstruktur Praktiken und Themen beziehungsweise Gruppen und Untergruppen
- Quellkataloge
- Sicherheitsniveaus
- Zielobjektkategorien
- Tags
- Aufwände
- Modalverben
- Dokumentationsempfehlungen
- Handlungswörter
- Schutzziele
- Elementare Gefährdungen, sobald eine Anforderung die Property `threats` enthält

Der Gefährdungsfilter zerlegt beispielsweise `G 0.18, G 0.37` in zwei auswählbare
Werte. Mehrere ausgewählte Gefährdungen sind ODER-verknüpft; Suche und andere
Filter schränken die Treffer zusätzlich ein. „Ohne elementare Gefährdungen“ zeigt
Anforderungen ohne eingetragenen Wert. Anfangs sind alle Werte einschließlich
dieser Option ausgewählt. Eine leere Auswahl liefert keine Treffer. Enthält die
Property nur leere Werte, meldet der Filter „Keine Werte“ und schränkt nichts ein.
Beim Quellenwechsel werden Optionen und Auswahl neu aufgebaut; ohne `threats`
wird der Filter ausgeblendet.

Die Filter sind UND-verknüpft. `Filter zurücksetzen` leert das Suchfeld, setzt alle Dropdowns zurück und schließt geöffnete Filter-Dropdowns.

### Automatische Vererbung der Zielobjektkategorien

Sobald der aktive Katalog die Control-Property `target_object_categories` verwendet, lädt der Viewer bedarfsgesteuert die aktuelle Datei [`target_object_categories.csv`](https://github.com/BSI-Bund/Stand-der-Technik-Bibliothek/blob/main/documentation/namespaces/target_object_categories.csv) aus dem öffentlichen BSI Repository. Sie bildet die Zielobjekthierarchie des BSI Grundschutz++/Stand der Technik ab.

Beim Auswählen einer Zielobjektkategorie ergänzt der Filter transitiv alle übergeordneten Kategorien, deren Anforderungen an die ausgewählte Kategorie vererbt werden. Beispiel:

```text
Anwendungen → Webserver → Webanwendungen
```

Die Auswahl `Webanwendungen` aktiviert damit initial auch `Webserver` und `Anwendungen`. Automatisch ergänzte Kategorien werden gekennzeichnet und können anschließend einzeln wieder abgewählt werden. Wird die Ausgangskategorie entfernt und erneut ausgewählt, wird die automatische Ergänzung erneut angewendet. `Alle Zielobjektkategorien` setzt die Auswahl und den Automatikzustand vollständig zurück.

Die CSV-Verarbeitung validiert erforderliche Spalten, UUIDs, eindeutige Kategorien, Elternreferenzen und Zyklen. Ist die Datei nicht erreichbar oder ungültig, bleibt die exakte Zielobjektfilterung ohne Vererbungsautomatik nutzbar.

### Visualisierung der Zielobjektvererbung

Der konditionale Tab `Vererbung Zielobjektkategorien` zeigt die vollständige aktuelle Zielobjekthierarchie des BSI Grundschutz++/Stand der Technik, wenn der aktive Katalog `target_object_categories` verwendet. Die Visualisierung bietet:

- Anordnung von allgemeinen Elternkategorien zu spezielleren Kindkategorien
- farblich getrennte Wurzelfamilien und gerichtete Verbindungslinien
- Zoom, Verschieben und die Aktion `Alles anzeigen`
- Zusammenfassung von Kategorien, Wurzelknoten und Hierarchieebenen
- fester Kategorie-Detailbereich mit:
  - Definition
  - Kategorie
  - Synonymen, sofern vorhanden
- Mausbedienung und Tastaturfokus für die Kategorien
- Zoomen per Mausrad im Diagramm; über dem Detailbereich scrollt die Seite
- durchsuchbare Alternative „Diagrammdaten als Tabelle“
- verständliche Lade-, Fehler- und Wiederholungszustände

Die CSV wird nur einmal pro Seitenaufruf geladen und für Filterautomatik und Visualisierung gemeinsam verwendet. Beim Wechsel auf einen Katalog ohne die Property sowie in der Komponenten- oder Mappingansicht wird der Tab vollständig ausgeblendet.

## Komponentenansicht

### Laden und Navigation

- Laden einer OSCAL Component Definition
  - per Datei-Upload
  - per URL-Import via `fetch`
- strukturierte Darstellung für:
  - Metadaten
  - Import Component Definitions
  - Back Matter
  - Capabilities
  - Components
  - Control Implementations
  - Implemented Requirements
  - Statements

### Informationen pro Komponente

- Titel
- Typ als lesbare Kennzeichnung, z. B. `Typ: policy`
- UUID
- Description
- optional:
  - Purpose
  - Remarks
  - Links & Dokumentationen
  - Props
  - Protocols
  - Responsible Roles
  - weitere optionale Felder aus der Component Definition

### Links & Dokumentationen in Komponenten

Komponenten-Links werden nicht als rohe Objektliste dargestellt, sondern in einem eigenen aufklappbaren Abschnitt:

- `Links & Dokumentationen`

Jeder Link wird menschenlesbar als eigener Block gerendert:

- Linktext bzw. Dokumenttitel
- aufgelöste URL
- Metadaten-Chips für:
  - `href`
  - `rel`

Wenn ein Link über Back Matter aufgelöst wird, verwendet der Viewer bevorzugt dessen Resource-Informationen.

### Capabilities

Capabilities werden als eigene Einträge angezeigt. Wenn sie Komponenten referenzieren, erscheint eine strukturierte Referenzliste mit:

- Component-Titel
- Component-UUID
- Button `Zum Eintrag`

Der Button springt direkt zur passenden Komponente in der Komponentenansicht und öffnet den zugehörigen Block.

### Control Implementations

Unter Komponenten und optional auch unter Capabilities werden `Control Implementations` mit Quelle und zugeordneten Anforderungen angezeigt.

Das aufklappbare Feld `Anforderungserfüllung` zeigt die zugeordneten Anforderungen unmittelbar in einer Tabelle:

- linke Spalte `Anforderung`: fett hervorgehobene Control-ID, Control-Titel und Prose-Text aus einem parallel geladenen Catalog
- rechte Spalte `Implementierungsbeschreibung`: Description des `Implemented Requirement` und, falls vorhanden, die Descriptions seiner `Statements`

Die Description der jeweiligen `Control Implementation` steht direkt unter der Quellenangabe und vor der Tabelle. Lange Implementierungsbeschreibungen werden zunächst gekürzt dargestellt und lassen sich mit `Gesamten Text anzeigen` aufklappen. Das Dropdown `Konfiguration / CLI` mit den Befehlen des Requirements steht innerhalb dieser Beschreibung nach dem CLI-Abschnitt und vor den `Anmerkungen`. Es erscheint erst beim Aufklappen der einzelnen Beschreibung, auch wenn deren Text kurz ist. Ohne CLI-Abschnitt steht es am Ende des Beschreibungstextes vor den Anmerkungen. Anmerkungen aus `implemented-requirement.remarks` erscheinen bei der jeweiligen Anforderung.

Ist kein passender Catalog geladen, weist die linke Spalte darauf hin. Die Implementierungsbeschreibungen aus der Component Definition bleiben trotzdem sichtbar.

### Implemented Requirements und Cross-Navigation

Wenn ein passender Catalog geladen ist, führt der Button `Im Katalog öffnen` direkt zur referenzierten Anforderung im Tab `Kataloge`.

Der Viewer merkt sich dabei die exakte Position in der Komponentenansicht. Beim Zurückwechseln zum Tab `Komponentendefinitionen` wird wieder zu genau der Requirement in der ursprünglichen Komponente gesprungen.

Der Button `JSON` in jeder Tabellenzeile zeigt weiterhin die vollständigen Rohdaten des jeweiligen `Implemented Requirement`.

### Suche und Filter im Komponenten-Modus

- Volltextsuche
- Komponententypen
- Quellen
- Komponenten
- Capabilities

Auch hier setzt `Filter zurücksetzen` alle Filter auf den Ausgangszustand zurück.

## Diagramme

D3 ist Bestandteil des veröffentlichten Builds. Es wird kein zusätzliches Laufzeit-CDN benötigt.

Graphen, Sunburst, Balken und Zielobjekthierarchie besitzen unterhalb der Grafik
„Diagrammdaten als Tabelle“ als durchsuchbare Alternative. Graphen und Hierarchie
bieten zusätzlich Schaltflächen für Zoom, Verschieben und „Alles anzeigen“.

Die Diagramme werden lazy gerendert, also nur dann neu aufgebaut, wenn der jeweilige Tab sichtbar ist. Die Zielobjekthierarchie nutzt dieselbe lokale D3-Bibliothek und wird ebenfalls erst beim Öffnen ihrer Ansicht aufgebaut.

### Graph

Im Katalog-Modus:

- Force-Directed Graph für Anforderungen und Beziehungen
- `required`-Beziehungen mit Richtung
- Klick auf Knoten springt zur passenden Anforderung im Katalog

Im Komponenten-Modus:

- Graph für:
  - Capabilities
  - Components
  - Implemented Requirements
- Beziehungen zwischen:
  - Capability und Komponente
  - Owner und Requirement
- Klick auf Requirement-Knoten kann direkt in den Katalog springen oder innerhalb der Komponentenansicht navigieren

Im Mapping-Modus:

- gerichteter Graph zwischen Source- und Target-Controls
- Relationship-Typ als Information an der Verbindung
- getrennte Kennzeichnung von Source- und Target-Seite

### Sunburst

Im Katalog-Modus:

- Verteilung der Anforderungen nach Praktiken bzw. Gruppen

Im Komponenten-Modus:

- Verteilung der Einträge nach Komponententypen
- zusätzliche Zusammenfassung von Capabilities

Im Mapping-Modus:

- Verteilung nach Source-Katalogen
- darunter verwendete Relationship-Typen

### Balkendiagramm

Im Katalog-Modus:

- Anzahl der Anforderungen pro Praktik bzw. Gruppe

Im Komponenten-Modus:

- Anzahl der referenzierten Anforderungen pro Quelle (`source`)

Im Mapping-Modus:

- Anzahl der Mapping-Beziehungen pro Relationship-Typ

## JSON-Funktionen

- JSON-Button in einzelnen Karten und Tabellenzeilen
  - öffnet ein Modal mit dem JSON genau dieses Eintrags
  - unterstützt unter anderem Anforderungen, Komponenten und Implemented Requirements
- die frühere globale JSON-Gesamtansicht wurde entfernt
  - vollständige Quelldokumente können bei Bedarf direkt als ursprüngliche JSON-Datei betrachtet werden
  - die gezielte Rohdatenprüfung im Viewer bleibt über die Detail-Buttons erhalten

## Markdown- und Markup-Unterstützung

Markup-fähige Textfelder werden leichtgewichtig direkt im Viewer gerendert. Das betrifft unter anderem:

- `metadata.remarks`
- `control.remarks`
- `statement`
- `guidance`
- `part.prose`
- `component.description`
- `component.purpose`
- `component.remarks`
- `implemented-requirement.description`
- `statement.description`

Unterstützt werden aktuell:

- Absatzdarstellung
- Überschriften mit `#`
- Listen
- Blockquotes
- Inline-Code mit `` `...` ``
- Fett mit `**...**`
- Markdown-Links
- Tabellen im Markdown-Stil
- Bilder per Markdown-Bildsyntax
- Code-Blocks mit ` ` `

Die Implementierung ist absichtlich leichtgewichtig und ohne externe Markdown-Library gehalten.

## Bilder und relative Links

Zuverlässig unterstützt:

- absolute `https://...`- oder `http://...`-URLs
- `data:image/...`-URIs
- relative Pfade, wenn das Dokument selbst per URL geladen wurde

Der Viewer merkt sich bei URL-Importen die Basis-URL des geladenen Dokuments und löst relative Pfade dagegen auf.

Bei lokalem Datei-Upload sind relative lokale Pfade in der Regel nicht verlässlich auflösbar. In diesem Fall sind sinnvoll:

- Dokument ebenfalls per URL bereitstellen
- Ressourcen über `https://...` referenzieren
- kleine Bilder direkt als `data:image/...` einbetten

## Parameterdarstellung

OSCAL-Parameterersetzungen wie:

```text
{{ insert: param, gc.1.1-prm1 }}
```

werden vor dem Rendern ersetzt. Anschliessend werden:

- Parameter-Label farblich hervorgehoben
- Parameter-Values farblich hervorgehoben

Das gilt für markup-fähige Textfelder in Catalogs.

## PDF-Export

Die aktuellen Katalog- und Komponentenansichten können über die Browser-Print-to-PDF-Funktion druckoptimiert ausgegeben werden:

- `Als PDF exportieren` im Katalog-Panel
- `Als PDF exportieren` im Komponenten-Panel

Vor dem Druck öffnet der Viewer die relevante Listenansicht, klappt Details auf und schaltet auf ein druckoptimiertes Layout um.

## Mapping-Lücken und Anmerkungen

Die Mapping-Tabelle und ihre Filter und Diagramme enthalten die tatsächlichen
Zuordnungen. Native `source-gap-summary` und `target-gap-summary` werden separat
als kurzer aufklappbarer Hinweis mit Anzahl und IDs der nicht zugeordneten Controls
angezeigt. Der Hinweis gilt für das gesamte Dokument, unabhängig von Tabellenfiltern.
IDs werden pro Mapping und Quell-/Zielseite dedupliziert; sie erzeugen keine zusätzlichen
Beziehungen oder Tabellenzeilen.

`map.remarks` und die Beschreibungen und Anmerkungen aus `map.qualifiers` erscheinen
direkt unter der jeweiligen Zuordnung, ohne Aufklappen. Diese Texte sind durchsuchbar.
Das gilt für beliebige Relationship-Werte und Namespaces. Der Viewer interpretiert keine
speziellen Property-Namen und zerlegt keine Freitexte. Für eine knappe Darstellung
sollte das Mapping-Dokument an diesen Stellen nur die relevante Erläuterung enthalten.
Properties, Quellenlisten und zusätzliche Metadatenbereiche werden nicht eingeblendet.
Die ursprüngliche Dokumentübersicht bleibt erhalten.

Bei Lücken werden explizite `with-ids` angezeigt. Nicht aufgelöste `matching`-Muster
oder `with-child-controls: yes` erhalten einen sichtbaren Hinweis; in diesem Fall
kann die angezeigte Liste unvollständig sein.

## Technischer Aufbau

Der Viewer ist eine modulare statische Webanwendung. Details: [Architektur](architecture.md).

## Performance-Aspekte

Der Viewer ist auf größere OSCAL-Dokumente ausgelegt. Wichtige Maßnahmen:

- debounced Volltextsuche
- lazy Rendering der Diagramme
- Caching für markup-fähige Texte
- SHA-gebundener Cache für Repository-Titel und Document IDs
- einmaliger, bedarfsgesteuerter Abruf der Zielobjekt-CSV pro Seitenaufruf
- direkte DOM-Erzeugung ohne Framework
- Lazy-Loading für Bilder
- getrennte States für Katalog-, Komponenten- und Mappingdaten
- keine zusätzliche vollständige JSON-Rohtextkopie pro geladenem Dokument

## Fehlerbehebung

- Es wird nichts angezeigt
  - JSON-Struktur ist nicht kompatibel oder es gibt einen Parsing-Fehler
  - Fehlermeldung im Viewer prüfen
- Diagramme bleiben leer
  - ein gebautes JavaScript-Asset fehlt oder wurde durch Browser-/Netzwerkregeln blockiert; Seite neu laden und Netzwerkfehler prüfen
- URL-Laden schlägt fehl
  - URL prüfen
  - Raw-URL verwenden
  - CORS des Zielservers prüfen
- Repository-Inhalte werden auf der Startseite nicht geladen
  - Internetverbindung prüfen
  - Zugriff auf das öffentliche BSI Stand der Technik GitHub-Repository prüfen
  - lokale Dateien und URL-Uploads können weiterhin verwendet werden
- Der Tab `Vererbung Zielobjektkategorien` erscheint nicht
  - prüfen, ob der aktive Katalog mindestens eine Control mit der Property `target_object_categories` enthält
  - der Tab wird nur in der Katalogansicht angeboten
- Zielobjektvererbung oder -visualisierung kann nicht geladen werden
  - Internetzugriff auf die öffentliche BSI-Namespace-Datei prüfen
  - in der Visualisierung die Aktion `Erneut laden` verwenden
  - die exakte Zielobjektfilterung bleibt auch ohne Hierarchiedaten verfügbar
- Sprung in den Katalog funktioniert nicht
  - passender Catalog ist nicht geladen
  - `control-id` der Component Definition passt nicht zu einer Anforderung im geladenen Catalog
- Bilder oder Dokumentlinks werden nicht angezeigt
  - Ziel-URL prüfen
  - bei lokalem Datei-Upload keine relativen lokalen Pfade verwenden
  - bei URL-Dokumenten prüfen, ob relative Pfade korrekt zur Dokument-URL passen
- Keine Treffer in Suche oder Filtern
  - Filter zurücksetzen
  - prüfen, ob der gesuchte Begriff in den geladenen Daten wirklich vorkommt

## Tastaturbedienung und Zugänglichkeit

„Zum Inhalt springen“ überspringt den Kopfbereich. Darstellungstabs lassen sich
mit Pfeiltasten bzw. Home/End fokussieren und mit Enter oder Leertaste aktivieren.
Aufklappbereiche, Filter und Aktionen sind per Tastatur bedienbar. Größere
Mehrfachfilter bieten eine Suche innerhalb ihrer Werte; Escape schließt sie und
gibt den Fokus an die Zusammenfassung zurück. Der JSON-Dialog begrenzt den Fokus,
lässt sich mit Escape schließen und führt zur auslösenden Schaltfläche zurück.

KERN-Bausteine, sichtbarer Fokus, semantische Beschriftungen und Tabellenalternativen
unterstützen Zugänglichkeit. Daraus folgt keine vollständige WCAG-Konformität oder
Zertifizierung; die echte Screenreader-Abnahme ist noch offen. Siehe
[Prüfgrenzen und Abnahme](kern-acceptance.md).

## Sicherheit und Datenschutz

- Verarbeitung erfolgt vollständig lokal im Browser
- keine Telemetrie oder externe Tracking-Integration im Viewer
- beim Laden per URL sendet der Browser eine HTTP-Anfrage an die angegebene Adresse
- Repository-Auswahl und Zielobjekthierarchie senden HTTP-Anfragen an das öffentliche BSI GitHub-Repository
- für externe Bilder oder Links gelten die Sicherheits- und Verfügbarkeitsbedingungen der jeweiligen Quelle

## Umfang dieser Anleitung

Diese Anleitung beschreibt den aktuellen Implementierungsstand des `Stand der Technik-Viewers` auf Basis von KERN UX, einschließlich:

- Startseite mit Repository-Suche, Anleitung und Begriffserklärungen
- Katalogansicht
- Komponentenansicht
- Mappingansicht
- Metadaten- und Backmatter-Anzeige
- JSON-Detailmodal für einzelne Controls, Anforderungen und Komponenten
- Such- und Filterlogik in Katalog-, Komponenten- und Mappingansicht
- Diagrammansichten auf Basis von D3
- automatische Zielobjektvererbung und konditionale Hierarchievisualisierung
- Document-ID-basierte Repository-Deduplizierung
- Cross-Navigation zwischen Komponenten und Katalog
- PDF-Export
- Markdown-/Markup-Unterstützung inklusive Tabellen, Bilder und Links
