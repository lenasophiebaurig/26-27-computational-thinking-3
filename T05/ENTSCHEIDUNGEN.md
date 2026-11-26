Eine neue `ENTSCHEIDUNGEN.md` in `T05`:

### 1. Wohin hast du deine Erweiterungen aus T4 gelegt, in ein Modul oder in `karte.js`, und warum? 

# Meine Städte: 
Meine Städte aus T04 habe ich in die Datei orte.json eingefügt, 
weil dort die Städtedaten gespeichert werden und karte.js sie zum Zeichnen der Karte lädt. 

(Die Datei orte.json enthält nur Städtedaten, keine Funktionen. 
Deshalb muss hier nichts mit export in ein Modul ausgelagert werden.)

# Kreisgrößen:
- Rechnet die Funktion nur, ohne Slider und ohne DOM? Dann kommt sie in ein Modul, mit `export`. `karte.js` importiert sie. ✅
- Liest sie einen Slider oder schreibt ins DOM? Dann kommt sie in `karte.js`. ❎

Die Berechnung der Kreisgrößen aus T04 habe ich in das Modul kreisgroesse.js ausgelagert, 
weil sie nur die Einwohnerzahl verwendet und weder einen Slider noch das DOM braucht. 
karte.js importiert die Funktion und zeichnet damit die Kreise.

# Beschriftung (der Städte):
- Rechnet die Funktion nur, ohne Slider und ohne DOM? Dann kommt sie in ein Modul, mit `export`. `karte.js` importiert sie. ✅
- Liest sie einen Slider oder schreibt ins DOM? Dann kommt sie in `karte.js`. ❎

Die Berechnung der Beschriftungspositionen aus T04 habe ich in das Modul beschriftung.js ausgelagert, 
weil sie nur die Positionen berechnet und weder einen Slider noch das DOM braucht. 
karte.js importiert die Funktion und zeichnet die Beschriftungen auf der Karte.

# Länderflächen:
- Rechnet die Funktion nur, ohne Slider und ohne DOM? Dann kommt sie in ein Modul, mit `export`. `karte.js` importiert sie. ✅
- Liest sie einen Slider oder schreibt ins DOM? Dann kommt sie in `karte.js`. ✅

Die geografischen Daten der Länderflächen aus T04 habe ich in laender.geojson gespeichert.
Die Berechnung der Polygone habe ich in das Modul laender.js ausgelagert, weil sie weder einen Slider noch das DOM braucht.

karte.js importiert die Funktion und zeichnet damit die Länderflächen auf der Karte, weil das Zeichnen das DOM verändert.

2. Warum stehen `lonZuX` und `latZuY` nicht mehr in `karte.js`?

Wenn ich es richtig verstanden habe, stehen die Funktionen lonZuX und latZuY jetzt im eigenen Modul projektion.js, 

<!-- export function lonZuX(lon, breite, ausschnitt) {
  return ((lon - ausschnitt.west) / (ausschnitt.ost - ausschnitt.west)) * breite;
} -->

<!-- export function latZuY(lat, hoehe, ausschnitt) {
  return ((ausschnitt.nord - lat) / (ausschnitt.nord - ausschnitt.sued)) * hoehe;
} -->

weil sie für die Umrechnung der Koordinaten zuständig sind. 

So bleibt karte.js übersichtlicher und kann die Funktionen mit import verwenden.
<!-- import { lonZuX, latZuY, zoomeAusschnitt } from "./projektion.js"; -->

3. Was ist dir unklar geblieben?

Durch die Schritt-für-Schritt-Anleitungen und Erklärungen der KI habe ich das Große und Ganze gut verstanden. 
Bei manchen Details war ich mir aber noch unsicher und musste einzelne Dinge zusätzlich nachrecherchieren.