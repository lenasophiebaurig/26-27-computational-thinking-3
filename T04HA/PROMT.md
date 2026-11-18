### 1 — Aufgabe 1: Einen Ausschnitt auf der Karte anzeigen

Die beiden Funktionen: 

function lonZuX(lon, breite) {
  return ((lon + 180) / 360) * breite;
}

und 

function latZuY(lat, hoehe) {
  return ((90 - lat) / 180) * hoehe;
}

sollen einen dritten Parameter ausschnitt dazu bekommen. 
```js
const AUSSCHNITT = { west: …, ost: …, nord: …, sued: … };
```
Baue mir diesen möglichst simpel in die beide Funktionen ein. 


### 2 — Aufgabe 2: Zoom mit einem Slider auf Gmünd

Ich möchte einen Zoom-Slider. 
Der Definierte Zoompunkt soll Schwäbisch Gmünd sein, der Zoompunkt bleibt dabei an einer Stelle. 

So simpel wie möglich. 
