<script setup>
import { lonZuX, latZuY, zoomeAusschnitt } from './lib/projektion.js' 
import { orteImUmkreis, nachEntfernung } from './lib/entfernung.js'
import { berechneKreisradius } from './lib/kreisgroesse.js'
import { findeBeschriftungsPosition } from './lib/beschriftung.js'
import orte from "./orte.json"

const AUSSCHNITT = { west: -180, ost: 180, nord: 90, sued: -90 };
const ZOOMPUNKT = { lat: 48.8, lon: 9.79 }; // Schwäbisch Gmünd

const breite = ref(720);
const hoehe = computed (() => breite.value / 2);

// Der Zustand für den Zoom-Regler: 0 zeigt die ganze Welt.
const zoom = ref(0);

// Der Kartenausschnitt hängt am Zoom: Ändert sich zoom, rechnet Vue neu.
const ausschnitt = computed(() => {
  const faktor = 2 ** zoom.value; // 0 → 1×, 1 → 2×, 7 → 128×
  return zoomeAusschnitt(AUSSCHNITT, ZOOMPUNKT, faktor);
});

// Der Zustand für den Umkreis-Regler, in Kilometern.
const umkreis = ref(20000);

// Der Zustand für die Auswahl: die id des angeklickten Ortes.
// null heißt: kein Ort ist ausgewählt.
const ausgewaehlteId = ref(null);

// Nur die Orte im eingestellten Umkreis. orteImUmkreis filtert und gibt
// eine neue Liste zurück, orte bleibt unverändert.
const imUmkreis = computed(() => orteImUmkreis(orte, ZOOMPUNKT, umkreis.value));

// Dieselben Orte, sortiert: der nächste zuerst. nachEntfernung baut
// neue Objekte mit dem Feld km und sortiert nur diese neue Liste.
const orteNachEntfernung = computed(() =>
  nachEntfernung(imUmkreis.value, ZOOMPUNKT),
);

// Bildschirmposition der Orte im Umkreis. Hängt an imUmkreis, breite,
// hoehe und ausschnitt: Ändert sich etwas davon, rechnet Vue neu.
// Der Kreisradius wächst mit der Einwohnerzahl, wie in T05.
const ortePositionen = computed(() =>
  imUmkreis.value.map((ort) => ({
    id: ort.id,
    name: ort.name,
    x: lonZuX(ort.lon, breite.value, ausschnitt.value),
    y: latZuY(ort.lat, hoehe.value, ausschnitt.value),
    r: berechneKreisradius(ort.population),
  })),
);

// Position der Namensschilder, wie in T05: Jede Beschriftung prüft gegen
// die bereits platzierten und gegen alle Kreise, damit sich möglichst
// nichts überlappt. Die Platzierung ist reihenfolgeabhängig, darum wird
// innerhalb dieses computed eine Liste mit der Zeit befüllt.
const beschriftungen = computed(() => {
  const schilder = [];
  const platzierteBoxen = [];

  for (const stadt of ortePositionen.value) {
    const position = findeBeschriftungsPosition(
      stadt,
      platzierteBoxen,
      ortePositionen.value,
    );

    schilder.push({
      name: stadt.name,
      x: position.x,
      y: position.y,
      anchor: position.anchor,
    });
    platzierteBoxen.push(position.box);
  }

  return schilder;
});

</script>

<template>
  <div>
    <h1>Kartenwerkzeug</h1>

    <label>
      Breite
      <input type="range" id="breite" min="200" max="1400" v-model.number="breite" />
    </label>

    <label>
      Zoom
      <input type="range" id="zoom" min="0" max="7" step="0.01" v-model.number="zoom" />
    </label>

    <label>
      Umkreis
      <input type="range" id="radius" min="0" max="20000" step="1" v-model.number="umkreis" />
      <span>{{ umkreis }} km</span>
    </label>

  <div>
    <svg xmlns="http://www.w3.org/2000/svg" 
    :width="breite" :height="hoehe">
    <rect :width="breite" :height="hoehe" fill="#e9e5dd" stroke="#d7d2c9"/>

    <circle
      v-for="ort in ortePositionen"
      :key="ort.id"
      :cx="ort.x"
      :cy="ort.y"
      :r="ort.r"
      :fill="ausgewaehlteId === ort.id ? '#f3a730' : '#98a495'"
      @click="ausgewaehlteId = ort.id"
    />

    <text
      v-for="schild in beschriftungen"
      :key="schild.name"
      :x="schild.x"
      :y="schild.y"
      :text-anchor="schild.anchor"
      font-family="sans-serif"
      font-size="11"
      fill="#333"
    >{{ schild.name }}</text>
    </svg>
  </div>

  <!-- Die Orte im Umkreis, der nächste zuerst. Der ausgewählte Ort
       ist hervorgehoben, Karte und Liste zeigen dieselbe Auswahl. -->
  <ol>
    <li
      v-for="ort in orteNachEntfernung"
      :key="ort.id"
      :class="{ ausgewaehlt: ausgewaehlteId === ort.id }"
      @click="ausgewaehlteId = ort.id"
    >
      {{ ort.name }} – {{ ort.km.toFixed(1) }} km
    </li>
  </ol>
    <!-- <NuxtRouteAnnouncer />
    <NuxtWelcome /> -->

  </div>
</template>

<style scoped>
/* Hervorhebung des ausgewählten Orts in der Liste */
.ausgewaehlt {
  color: #f3a730;
  font-weight: bold;
}
</style>
