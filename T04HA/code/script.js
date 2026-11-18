const sliderBreite = document.querySelector("#breite");
const sliderZoom = document.querySelector("#zoom");
console.log(sliderBreite);

const ZOOM_PUNKT = { lon: 9.79, lat: 48.8 }; // Schwäbisch Gmünd

function ausschnittFuerZoom(zoom) {
  const breiteGrad = 360 / zoom;
  const hoeheGrad = 180 / zoom;
  return {
    west: ZOOM_PUNKT.lon - breiteGrad / 2,
    ost: ZOOM_PUNKT.lon + breiteGrad / 2,
    nord: ZOOM_PUNKT.lat + hoeheGrad / 2,
    sued: ZOOM_PUNKT.lat - hoeheGrad / 2,
  };
}

function lonZuX(lon, breite, ausschnitt) {
  return ((lon - ausschnitt.west) / (ausschnitt.ost - ausschnitt.west)) * breite;
}

function latZuY(lat, hoehe, ausschnitt) {
  return ((ausschnitt.nord - lat) / (ausschnitt.nord - ausschnitt.sued)) * hoehe;
}

const [orteResponse, laenderResponse] = await Promise.all([
  fetch("orte.json"),
  fetch("laender.geojson"),
]);
const orte = await orteResponse.json();
const laender = await laenderResponse.json();
console.log(orte);
console.log(laender);

// Konstanten für die Beschriftungsgestaltung
const SCHRIFT_GROESSE = 11;
const SCHRIFT_FARBE = "#333";
const KREIS_FARBE = "#98a495";
const LAND_FARBE = "#d7d2c9";
const HINTERGRUND_FARBE = "#e9e5dd";

// Schätzwerte für die Textabmessungen
const ZEICHEN_BREITE = SCHRIFT_GROESSE * 0.55;
const TEXT_HOEHE = SCHRIFT_GROESSE;

const ABSTAND = 6; // Lücke zwischen Kreisrand und Beschriftung
const BASIS_VERSATZ = 4; // vertikaler Ausgleich für seitlich zentrierte Labels

function zeichnen() {
  const breite = Number(sliderBreite.value);
  const hoehe = breite / 2;
  const AUSSCHNITT = ausschnittFuerZoom(Number(sliderZoom.value));

  const platzierteBeschriftungen = [];

  // Positionen und Kreisradien vorberechnen, damit die Platzierungslogik sie nutzen kann.
  const staedte = orte.map((ort) => {
    const x = lonZuX(ort.lon, breite, AUSSCHNITT);
    const y = latZuY(ort.lat, hoehe, AUSSCHNITT);
    const r = 2 + ort.population / 500000;
    console.log(ort.name, "→ x:", x, "y:", y);
    return { name: ort.name, x, y, r };
  });

  console.log("zeichnen");
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${breite}" height="${hoehe}">
  <rect width="${breite}" height="${hoehe}" fill="${HINTERGRUND_FARBE}" stroke="#333"/>`;

  // Echte Länderflächen zeichnen
  for (const feature of laender.features) {
    const polygons =
      feature.geometry.type === "Polygon"
        ? [feature.geometry.coordinates]
        : feature.geometry.coordinates;

    for (const polygon of polygons) {
      for (const ring of polygon) {
        const punkte = ring
          .map(([lon, lat]) => `${lonZuX(lon, breite, AUSSCHNITT)},${latZuY(lat, hoehe, AUSSCHNITT)}`)
          .join(" ");
        svg += `
  <polygon points="${punkte}" fill="${LAND_FARBE}" stroke="${LAND_FARBE}" stroke-width="1"/>`;
      }
    }
  }

  for (const stadt of staedte) {
    svg += `
  
  <circle cx="${stadt.x}" cy="${stadt.y}" r="${stadt.r}" fill="${KREIS_FARBE}"/>`;

    const pos = findeBeschriftungsPosition(
      stadt,
      platzierteBeschriftungen,
      staedte,
    );
    svg += `
  <text x="${pos.x}" y="${pos.y}" text-anchor="${pos.anchor}" font-family="Inter, sans-serif" font-size="${SCHRIFT_GROESSE}" fill="${SCHRIFT_FARBE}">${stadt.name}</text>`;

    platzierteBeschriftungen.push(pos.box);
  }

  svg += `
</svg>`;

  document.querySelector("#karte").innerHTML = svg;
}

sliderBreite.addEventListener("input", zeichnen);
sliderZoom.addEventListener("input", zeichnen);
zeichnen();

// Hilfsfunktionen für die Beschriftungspositionierung

function findeBeschriftungsPosition(
  stadt,
  bisherigeBeschriftungen,
  alleStaedte,
) {
  const textBreite = stadt.name.length * ZEICHEN_BREITE;

  // Kandidaten in der gewünschten Prioritätenreihenfolge:
  // oben rechts, oben links, unten rechts, unten links,
  // direkt rechts, direkt links, direkt oben, direkt unten
  const kandidaten = [
    { anchor: "start", x: stadt.x + stadt.r + ABSTAND, y: stadt.y - ABSTAND },
    { anchor: "end", x: stadt.x - stadt.r - ABSTAND, y: stadt.y - ABSTAND },
    {
      anchor: "start",
      x: stadt.x + stadt.r + ABSTAND,
      y: stadt.y + TEXT_HOEHE + ABSTAND,
    },
    {
      anchor: "end",
      x: stadt.x - stadt.r - ABSTAND,
      y: stadt.y + TEXT_HOEHE + ABSTAND,
    },
    {
      anchor: "start",
      x: stadt.x + stadt.r + ABSTAND,
      y: stadt.y + BASIS_VERSATZ,
    },
    {
      anchor: "end",
      x: stadt.x - stadt.r - ABSTAND,
      y: stadt.y + BASIS_VERSATZ,
    },
    { anchor: "middle", x: stadt.x, y: stadt.y - stadt.r - ABSTAND },
    {
      anchor: "middle",
      x: stadt.x,
      y: stadt.y + TEXT_HOEHE + stadt.r + ABSTAND,
    },
  ];

  for (const k of kandidaten) {
    const box = beschriftungsBox(k.x, k.y, textBreite, TEXT_HOEHE, k.anchor);
    if (!ueberschneidung(box, bisherigeBeschriftungen, alleStaedte, stadt)) {
      return { x: k.x, y: k.y, anchor: k.anchor, box };
    }
  }

  // Fallback: erste Priorität, falls wirklich nichts passt
  const fallback = kandidaten[0];
  return {
    x: fallback.x,
    y: fallback.y,
    anchor: fallback.anchor,
    box: beschriftungsBox(
      fallback.x,
      fallback.y,
      textBreite,
      TEXT_HOEHE,
      fallback.anchor,
    ),
  };
}

function beschriftungsBox(x, y, breite, hoehe, anchor) {
  let links;
  switch (anchor) {
    case "start":
      links = x;
      break;
    case "end":
      links = x - breite;
      break;
    case "middle":
      links = x - breite / 2;
      break;
    default:
      links = x;
  }
  return {
    links,
    rechts: links + breite,
    oben: y - hoehe,
    unten: y,
  };
}

function ueberschneidung(box, beschriftungen, punkte, eigeneStadt) {
  for (const andere of beschriftungen) {
    if (rechteckeUeberlappen(box, andere)) return true;
  }
  for (const punkt of punkte) {
    if (punkt === eigeneStadt) continue;
    if (rechteckKreisUeberlappen(box, punkt)) return true;
  }
  return false;
}

function rechteckeUeberlappen(a, b) {
  return (
    a.links < b.rechts &&
    a.rechts > b.links &&
    a.oben < b.unten &&
    a.unten > b.oben
  );
}

function rechteckKreisUeberlappen(rechteck, kreis) {
  // Nächster Punkt des Rechtecks zum Kreismittelpunkt
  const naechsteX = Math.max(
    rechteck.links,
    Math.min(kreis.x, rechteck.rechts),
  );
  const naechsteY = Math.max(rechteck.oben, Math.min(kreis.y, rechteck.unten));
  const dx = kreis.x - naechsteX;
  const dy = kreis.y - naechsteY;
  return dx * dx + dy * dy < kreis.r * kreis.r;
}