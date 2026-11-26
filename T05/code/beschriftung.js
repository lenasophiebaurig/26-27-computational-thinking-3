// Einstellungen für die Beschriftungen
const SCHRIFT_GROESSE = 11;

const ZEICHEN_BREITE = SCHRIFT_GROESSE * 0.55;
const TEXT_HOEHE = SCHRIFT_GROESSE;

const ABSTAND = 6;
const BASIS_VERSATZ = 4;

// Hilfsfunktionen für die Beschriftungspositionierung
export function findeBeschriftungsPosition(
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
