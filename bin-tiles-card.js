/*
 * Müll-Kacheln / Bin Tiles Card für Home Assistant – Kily's World (https://kilysworld.com)
 * Zeigt je Tonne eine Kachel mit „in 6 Tagen“, darunter einen Zwei-Wochen-Streifen und die Zeile
 * „Als Nächstes“. Ist eine Tonne heute oder morgen dran, wackelt sie. Optional: antippen, wenn sie
 * draußen steht – dann zeigt sie „✓ Draußen“ (Datums-Helfer, z. B. aus dem Blueprint „Müll – Erinnerung“).
 *
 * Die Termine holt die Karte selbst aus dem Abfallkalender – kein Blueprint, kein Helfer, keine button-card.
 *
 * type: custom:bin-tiles-card
 * calendar: calendar.abfall               # oder kalender; auch mehrere als Liste
 * outside_helper: input_datetime.mull_rausgestellt   # optional (oder rausgestellt)
 * days: 14                                # Länge des Streifens, 0 = ohne (oder tage)
 * bins:                                   # optional (oder tonnen), sonst Papier, Bio, Gelb, Rest
 *   - name: Papier
 *     keywords: Papier, Blau, PPK         # oder woerter; ! davor schließt aus: "Rest, !Container"
 *     icon: mdi:package-variant
 *     color: "#64b5f6"                    # oder farbe
 *
 * Wer schon den Blueprint „Müll – Plan für die Kachel-Karte“ nutzt, kann statt calendar auch
 * entity: input_text.mull_plan angeben.
 *
 * MIT-Lizenz · https://github.com/johnkily/bin-tiles-card
 */
const BT_VERSION = "1.0.5";

const BT_TEXTE = {
  de: {
    tage: ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"],
    datum: (d) => d.getDate() + "." + (d.getMonth() + 1) + ".",
    heute: "Heute", morgen: "Morgen", inTagen: (n) => n + " Tage", draussen: "✓ Draußen",
    naechstes: "Als Nächstes", wannHeute: "heute", wannMorgen: "morgen", wannIn: (n) => "in " + n + " Tagen",
    steht: "✓ steht draußen", abend: "heute Abend rausstellen!", tippen: "antippen, wenn sie draußen ist",
    frage: (namen) => namen + " rausgestellt?", und: " und ",
    keine: "Keine Abholtermine in den nächsten 60 Tagen.", laden: "Lade Abholtermine …",
    fehltKal: "Bitte unter „calendar“ den Abfallkalender angeben.",
    fehlt: (e) => "„" + e + "“ gibt es nicht.",
    keinPlan: "Noch keine Abholtermine – läuft der Blueprint „Müll – Plan für die Kachel-Karte“?",
    fehler: "Kalender ließ sich nicht lesen: ",
    standard: [
      { name: "Papier", keywords: "Papier, Blau, PPK, Pappe", icon: "mdi:package-variant", color: "#64b5f6", bg: "linear-gradient(145deg, rgba(25,118,210,.4) 0%, rgba(13,71,161,.18) 100%)", pill: "#1565c0" },
      { name: "Bio", keywords: "Bio, Grün, Braun, Kompost", icon: "mdi:leaf", color: "#81c784", bg: "linear-gradient(145deg, rgba(56,142,60,.4) 0%, rgba(27,94,32,.18) 100%)", pill: "#2e7d32" },
      { name: "Gelb", keywords: "Gelb, Wertstoff, Verpackung, Leichtverpackung", icon: "mdi:recycle-variant", color: "#ffd54f", bg: "linear-gradient(145deg, rgba(245,127,23,.4) 0%, rgba(230,81,0,.18) 100%)", pill: "#f57f17" },
      { name: "Rest", keywords: "Rest, Grau, Schwarz", icon: "mdi:trash-can-outline", color: "#e0e0e0", bg: "linear-gradient(145deg, rgba(66,66,66,.4) 0%, rgba(33,33,33,.18) 100%)", pill: "#424242" },
    ],
  },
  en: {
    tage: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    datum: (d) => d.getDate() + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()],
    heute: "Today", morgen: "Tomorrow", inTagen: (n) => n + " days", draussen: "✓ Out",
    naechstes: "Next", wannHeute: "today", wannMorgen: "tomorrow", wannIn: (n) => "in " + n + " days",
    steht: "✓ it's out", abend: "put it out tonight!", tippen: "tap once it's out",
    frage: (namen) => namen + " put out?", und: " and ",
    keine: "No pickups in the next 60 days.", laden: "Loading pickups …",
    fehltKal: "Please set your waste calendar under “calendar”.",
    fehlt: (e) => "“" + e + "” doesn't exist.",
    keinPlan: "No pickups yet – is the blueprint “Müll – Plan für die Kachel-Karte” running?",
    fehler: "Couldn't read the calendar: ",
    standard: [
      { name: "Paper", keywords: "Paper, Cardboard, Blue, Papier", icon: "mdi:package-variant", color: "#64b5f6", bg: "linear-gradient(145deg, rgba(25,118,210,.4) 0%, rgba(13,71,161,.18) 100%)", pill: "#1565c0" },
      { name: "Organic", keywords: "Organic, Garden, Food, Green, Compost, Bio", icon: "mdi:leaf", color: "#81c784", bg: "linear-gradient(145deg, rgba(56,142,60,.4) 0%, rgba(27,94,32,.18) 100%)", pill: "#2e7d32" },
      { name: "Recycling", keywords: "Recycling, Plastic, Yellow, Gelb, Wertstoff", icon: "mdi:recycle-variant", color: "#ffd54f", bg: "linear-gradient(145deg, rgba(245,127,23,.4) 0%, rgba(230,81,0,.18) 100%)", pill: "#f57f17" },
      { name: "General", keywords: "General, Rubbish, Refuse, Residual, Landfill, Black, Grey, Gray, Rest", icon: "mdi:trash-can-outline", color: "#e0e0e0", bg: "linear-gradient(145deg, rgba(66,66,66,.4) 0%, rgba(33,33,33,.18) 100%)", pill: "#424242" },
    ],
  },
};
// Kennbuchstaben des Blueprint-Formats „p2026-10-29 b… | 2026-10-29p …“ → Index der Standard-Tonne
const BT_PLAN_KEYS = { p: 0, b: 1, g: 2, r: 3 };
const BT_NEU_LADEN_MS = 30 * 60 * 1000;

const btEsc = (t) => String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const btIso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const btHeute = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const btDatum = (iso) => new Date(iso + "T00:00:00");

// "#64b5f6" → [100, 181, 246]; ungültig → grau
function btRgb(farbe) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(farbe || "").trim());
  if (!m) return [200, 200, 200];
  let h = m[1];
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
// Farben aus der Konfiguration landen in style="…": nur echte Farben durchlassen, sonst die Vorgabe
const BT_FARBE = /^(#[0-9a-f]{3,8}|[a-z]+|((rgb|hsl)a?|hwb|(ok)?(lab|lch))\([\w\s.,%\/+-]+\)|var\(--[\w-]+(,\s*#?[\w\s.%-]+)?\))$/i;
function btFarbe(wert, vorgabe) {
  let f = String(wert == null ? "" : wert).trim();
  if (/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(f)) f = "#" + f;
  return BT_FARBE.test(f) && CSS.supports("color", f) ? f : vorgabe;
}
const btDunkler = (rgb, f) => "rgb(" + rgb.map((x) => Math.round(x * f)).join(",") + ")";

// Stichwörter: "Rest, !Container" oder ["Rest", "!Container"] → { plus: ["rest"], minus: ["container"] }
function btWoerter(w) {
  const liste = (Array.isArray(w) ? w : String(w || "").split(",")).map((x) => String(x).trim().toLowerCase()).filter(Boolean);
  return {
    plus: liste.filter((x) => !x.startsWith("!")),
    minus: liste.filter((x) => x.startsWith("!")).map((x) => x.slice(1).trim()).filter(Boolean),
  };
}

class BinTilesCard extends HTMLElement {
  static getStubConfig(hass) {
    const kal = Object.keys((hass && hass.states) || {}).filter((e) => e.startsWith("calendar."));
    const passend = kal.find((e) => /abfall|m(ü|ue)ll|waste|trash|bin|garbage|refuse|recycl/i.test(e));
    return { calendar: passend || kal[0] || "calendar.abfall" };
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "calendar", required: true, selector: { entity: { filter: { domain: "calendar" } } } },
        { name: "outside_helper", selector: { entity: { filter: { domain: "input_datetime" } } } },
        { name: "days", selector: { number: { min: 0, max: 28, mode: "box" } } },
      ],
      computeLabel: (s) => ({
        calendar: "Abfallkalender / Waste calendar",
        outside_helper: "Rausgestellt-Helfer / Put-out helper (optional)",
        days: "Tage im Streifen / Days in the strip",
      })[s.name],
    };
  }

  setConfig(config) {
    if (!config) throw new Error("Keine Konfiguration");
    const kal = config.calendar || config.kalender;
    this._kalender = (Array.isArray(kal) ? kal : (kal ? [kal] : [])).filter(Boolean);
    this._plan = config.entity || null;
    this._raus = config.outside_helper || config.rausgestellt || null;
    const tage = config.days != null ? config.days : config.tage;
    this._tage = Math.max(0, Math.min(28, tage == null || tage === "" ? 14 : parseInt(tage, 10) || 0));
    this._abendStunde = config.evening_hour != null ? Number(config.evening_hour) : 15;
    this._sprache = config.language || config.sprache || null;
    this._eigeneTonnen = config.bins || config.tonnen || null;
    this._config = config;
    this._termine = null;     // [{ iso, tonne }]
    this._fehler = "";
    this._geladen = 0;
    this._schluessel = "";
    if (this._hass) this._laden(true);
  }

  connectedCallback() {
    // um Mitternacht und alle 30 Minuten neu (Kalender ändert sich selten, der Tag schon)
    this._uhr = setInterval(() => {
      const tag = btIso(new Date());
      if (tag !== this._tag || Date.now() - this._geladen > BT_NEU_LADEN_MS) this._laden(true);
    }, 60 * 1000);
    if (this._hass) this._laden(false);
  }

  disconnectedCallback() { clearInterval(this._uhr); }

  set hass(hass) {
    const erst = !this._hass;
    this._hass = hass;
    // neu laden, wenn sich ein Kalender meldet; neu zeichnen, wenn sich der Helfer oder der Plan ändert
    const st = (e) => (hass.states[e] ? hass.states[e].last_updated + hass.states[e].state : "-");
    const kal = this._kalender.map(st).join("|");
    const rest = [this._plan, this._raus].filter(Boolean).map(st).join("|") + "|" + ((hass.locale || {}).language || hass.language);
    if (erst || kal !== this._kalSchluessel) { this._kalSchluessel = kal; this._laden(!erst); }
    if (erst || rest !== this._schluessel) { this._schluessel = rest; this._zeichnen(); }
  }

  getCardSize() { return 4; }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: "auto" }; }

  get _t() {
    const s = (this._sprache || (this._hass && ((this._hass.locale || {}).language || this._hass.language)) || "de").slice(0, 2);
    return BT_TEXTE[s] || BT_TEXTE.en;
  }

  get _tonnen() {
    const std = this._t.standard;
    const roh = Array.isArray(this._eigeneTonnen) && this._eigeneTonnen.length ? this._eigeneTonnen : std;
    return roh.map((b, i) => {
      // Vorlage für Symbol und Farbe: die Standardtonne, zu deren Stichwörtern der Name passt, sonst nach Position
      const nm = String(b.name || "").toLowerCase();
      const vorlage = (nm && std.find((v) => btWoerter(v.keywords).plus.some((w) => nm.includes(w) || w.includes(nm))))
        || std[i] || std[std.length - 1];
      const farbe = btFarbe(b.color || b.farbe, vorlage.color);
      const rgb = btRgb(farbe);
      const wieVorlage = farbe === vorlage.color;   // Standardfarbe: genau die Töne der bisherigen Karte
      return {
        name: b.name || vorlage.name,
        icon: b.icon || vorlage.icon,
        farbe: farbe,
        glow: rgb.join(","),
        pill: btFarbe(b.pill, null) || (wieVorlage ? vorlage.pill : btDunkler(rgb, 0.55)),
        bg: wieVorlage ? vorlage.bg : "linear-gradient(145deg, rgba(" + btDunkler(rgb, 0.85).slice(4, -1) + ",.4) 0%, rgba("
          + btDunkler(rgb, 0.5).slice(4, -1) + ",.18) 100%)",
        woerter: btWoerter(b.keywords != null ? b.keywords : (b.woerter != null ? b.woerter : (b.name ? b.name : vorlage.keywords))),
      };
    });
  }

  _zuordnen(text) {
    const t = String(text || "").toLowerCase();
    const treffer = [];
    this._tonnen.forEach((b, i) => {
      if (b.woerter.plus.some((w) => t.includes(w)) && !b.woerter.minus.some((w) => t.includes(w))) treffer.push(i);
    });
    return treffer;
  }

  async _laden(erzwingen) {
    if (!this._hass) return;
    this._tag = btIso(new Date());
    if (!this._kalender.length) { this._termine = null; this._zeichnen(); return; }
    if (this._laeuft) { this._nochmal = true; return; }
    if (!erzwingen && this._termine && Date.now() - this._geladen < BT_NEU_LADEN_MS) return;
    this._laeuft = true;
    try {
      const start = btHeute();
      const ende = new Date(start); ende.setDate(ende.getDate() + 60);
      const termine = [];
      for (const kal of this._kalender) {
        if (!this._hass.states[kal]) continue;
        const ev = await this._hass.callApi("GET", "calendars/" + kal + "?start=" + encodeURIComponent(start.toISOString())
          + "&end=" + encodeURIComponent(ende.toISOString()));
        for (const e of ev || []) {
          const s = e.start || {};
          // Ganztägig: „2026-12-23“; mit Uhrzeit: Ortszeit des Termins nehmen
          const iso = s.date ? s.date.slice(0, 10) : (s.dateTime ? btIso(new Date(s.dateTime)) : null);
          if (!iso) continue;
          for (const i of this._zuordnen([e.summary, e.description].filter(Boolean).join(" "))) termine.push({ iso, tonne: i });
        }
      }
      this._termine = termine;
      this._fehler = "";
      this._geladen = Date.now();
    } catch (err) {
      this._fehler = (err && (err.body && err.body.message || err.message)) || String(err);
    }
    this._laeuft = false;
    this._zeichnen();
    if (this._nochmal) { this._nochmal = false; this._laden(true); }
  }

  // Termine aus dem Text-Helfer des Blueprints „Müll – Plan für die Kachel-Karte“
  _ausPlan() {
    const roh = ((this._hass.states[this._plan] || {}).state || "");
    if (!roh.includes("|")) return null;
    const teile = roh.split("|");
    const termine = [];
    for (const x of teile[0].trim().split(/\s+/)) if (x[0] in BT_PLAN_KEYS) termine.push({ iso: x.slice(1), tonne: BT_PLAN_KEYS[x[0]] });
    for (const x of (teile[1] || "").trim().split(/\s+/)) if (x.slice(10) in BT_PLAN_KEYS) termine.push({ iso: x.slice(0, 10), tonne: BT_PLAN_KEYS[x.slice(10)] });
    return termine;
  }

  _daten() {
    const termine = this._plan && !this._kalender.length ? this._ausPlan() : this._termine;
    if (!termine) return null;
    const heute = btHeute();
    const tonnen = this._tonnen;
    const kuenftig = termine.filter((t) => tonnen[t.tonne] && btDatum(t.iso) >= heute);
    const naechste = [];
    tonnen.forEach((b, i) => {
      const ihre = kuenftig.filter((t) => t.tonne === i).map((t) => t.iso).sort();
      if (ihre.length) {
        const d = btDatum(ihre[0]);
        naechste.push({ i, iso: ihre[0], d, tage: Math.round((d - heute) / 86400000) });
      }
    });
    naechste.sort((a, b) => a.tage - b.tage || a.i - b.i);
    return { naechste, alle: kuenftig, heute };
  }

  // Der Helfer merkt sich das letzte bestätigte Abholdatum – alles bis dahin war draußen, auch die Tonne vom Vortag
  _rausDatum() {
    const s = this._raus && this._hass.states[this._raus];
    const d = s ? String(s.state).slice(0, 10) : "";
    return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : "";
  }

  // nächste noch nicht bestätigte Tonne, wenn sie heute oder morgen dran ist
  _faellig(daten) {
    if (!this._raus || !this._hass.states[this._raus] || !daten || !daten.naechste.length) return null;
    const raus = this._rausDatum();
    const n = daten.naechste.find((x) => x.iso > raus);
    if (!n || n.tage > 1) return null;
    const namen = daten.naechste.filter((t) => t.tage === n.tage).map((t) => this._tonnen[t.i].name);
    return { iso: n.iso, namen: namen.join(this._t.und) };
  }

  _antippen() {
    const f = this._faellig(this._daten());
    if (!f) return;
    if (!window.confirm(this._t.frage(f.namen))) return;
    this._hass.callService("input_datetime", "set_datetime", { entity_id: this._raus, date: f.iso });
  }

  _hinweis(text) {
    this._tippbar = false;
    return '<div class="hinweis">' + btEsc(text) + "</div>";
  }

  _zeichnen() {
    if (!this._hass || !this._config) return;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("click", (e) => { if (e.target.closest(".tippbar")) this._antippen(); });
    }
    const t = this._t;
    let inhalt;
    const fehlt = this._kalender.find((k) => !this._hass.states[k]) || (this._plan && !this._hass.states[this._plan] ? this._plan : null);
    if (!this._kalender.length && !this._plan) inhalt = this._hinweis(t.fehltKal);
    else if (fehlt) inhalt = this._hinweis(t.fehlt(fehlt));
    else if (this._fehler) inhalt = this._hinweis(t.fehler + this._fehler);
    else {
      const daten = this._daten();
      if (!daten) inhalt = this._hinweis(this._plan && !this._kalender.length ? t.keinPlan : t.laden);
      else if (!daten.naechste.length) inhalt = this._hinweis(t.keine);
      else inhalt = this._karte(daten);
    }
    // ha-card bleibt stehen und nur der Inhalt wird neu gezeichnet – sonst verliert card_mod bei jedem Neuzeichnen seine Stile
    if (!this._karteEl) {
      this.shadowRoot.innerHTML = "<style>" + BT_STIL + '</style><ha-card><div class="inhalt"></div></ha-card>';
      this._karteEl = this.shadowRoot.querySelector("ha-card");
      this._inhaltEl = this.shadowRoot.querySelector(".inhalt");
    }
    this._karteEl.classList.toggle("tippbar", !!this._tippbar);
    this._inhaltEl.innerHTML = inhalt;
  }

  _karte(daten) {
    const t = this._t;
    const tonnen = this._tonnen;
    const RAUS = this._rausDatum();
    const faellig = this._faellig(daten);
    const erste = daten.naechste[0];

    let kacheln = "";
    for (const n of daten.naechste) {
      const c = tonnen[n.i];
      let label = t.inTagen(n.tage);
      let tag = t.tage[n.d.getDay()] + " " + t.datum(n.d);
      let stil = "background:" + c.bg + ";";
      let klasse = "kachel";
      let pill = c.pill, schrift = "#fff";
      if (n.tage === erste.tage) {
        stil += "border-color:rgba(" + c.glow + ",.9);box-shadow:inset 0 0 0 1px rgba(" + c.glow + ",.45),0 0 12px rgba(" + c.glow + ",.4);";
      }
      if (n.tage <= 0) { label = t.heute; tag = ""; klasse += " heute"; stil += "--glow-color:" + c.farbe + ";"; }
      else if (n.tage === 1) { label = t.morgen; tag = ""; klasse += " morgen"; }
      if (n.tage <= 1 && n.iso <= RAUS) {      // rausgestellt: Haken statt Wackeln
        label = t.draussen; tag = ""; klasse = "kachel";
        stil = "background:" + c.bg + ";border-color:rgba(" + c.glow + ",.9);box-shadow:inset 0 0 0 1px rgba(" + c.glow + ",.45),0 0 12px rgba(" + c.glow + ",.4);";
        pill = "rgba(255,255,255,.92)"; schrift = "#1b5e20";
      }
      kacheln += '<div class="' + klasse + '" style="' + btEsc(stil) + '">'
        + '<ha-icon icon="' + btEsc(c.icon) + '" style="color:' + btEsc(c.farbe) + '"></ha-icon>'
        + '<div class="name">' + btEsc(c.name) + "</div>"
        + '<div class="pill" style="background:' + btEsc(pill) + ";color:" + schrift + '">' + btEsc(label) + "</div>"
        + '<div class="tag">' + btEsc(tag) + "</div></div>";
    }

    let band = "";
    for (let i = 0; i < this._tage; i++) {
      const d = new Date(daten.heute); d.setDate(d.getDate() + i);
      const iso = btIso(d);
      const farben = [...new Set(daten.alle.filter((x) => x.iso === iso).map((x) => x.tonne))].sort().map((x) => tonnen[x].pill);
      // mehrere Tonnen am selben Tag: Kästchen in gleich breite Farbstreifen teilen
      const fuellung = farben.length > 1
        ? "linear-gradient(90deg," + farben.map((f, j) => f + " " + Math.round(j * 100 / farben.length) + "% " + Math.round((j + 1) * 100 / farben.length) + "%").join(",") + ")"
        : (farben[0] || "rgba(127,127,127,.12)");
      const we = d.getDay() === 0 || d.getDay() === 6;
      band += '<div class="tagfeld"><div class="wt" style="opacity:' + (we ? 0.65 : 0.4) + '">' + t.tage[d.getDay()] + "</div>"
        + '<div class="feld' + (i === 0 ? " jetzt" : "") + (farben.length ? " voll" : "") + '" style="background:' + btEsc(fuellung) + '">' + d.getDate() + "</div></div>";
    }

    // steht die Tonne von heute schon draußen und morgen ist die nächste dran, geht es in der Zeile um die nächste
    const ziel = (faellig && daten.naechste.find((x) => x.iso === faellig.iso)) || erste;
    const gleich = daten.naechste.filter((x) => x.tage === ziel.tage);
    const wann = ziel.tage <= 0 ? t.wannHeute : (ziel.tage === 1 ? t.wannMorgen : t.wannIn(ziel.tage));
    const draussen = ziel.tage <= 1 && ziel.iso <= RAUS;
    const hinweis = (draussen ? ' · <b class="gruen">' + t.steht + "</b>"
      : ((ziel.tage === 1 && new Date().getHours() >= this._abendStunde) ? " · <b>" + t.abend + "</b>" : ""))
      + (faellig ? ' <span class="leise">· ' + t.tippen + "</span>" : "");
    const zeile = '<div class="zeile">'
      + gleich.map((x) => '<ha-icon icon="' + btEsc(tonnen[x.i].icon) + '" style="color:' + btEsc(tonnen[x.i].farbe) + '"></ha-icon>').join("")
      + "<span>" + t.naechstes + ": <b>" + gleich.map((x) => btEsc(tonnen[x.i].name)).join(" + ") + "</b> · "
      + t.tage[ziel.d.getDay()] + " " + t.datum(ziel.d) + " · " + wann + hinweis + "</span></div>";

    this._tippbar = !!faellig;
    return '<div class="kacheln">' + kacheln + "</div>"
      + (band ? '<div class="band">' + band + "</div>" : "") + zeile;
  }
}

const BT_STIL = `
  ha-card { background: none; border: none; box-shadow: none; padding: 0; }
  ha-card.tippbar { cursor: pointer; }
  .hinweis { padding: 12px; opacity: .7; white-space: normal; }
  .kacheln { display: flex; gap: 8px; }
  .kachel { flex: 1; min-width: 0; border: 1px solid rgba(127,127,127,.25); border-radius: 18px; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 6px; padding: 8px 2px; height: 115px; box-sizing: border-box; }
  .kachel ha-icon { --mdc-icon-size: 36px; margin: 0; }
  .kachel .name { font-size: 10px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; opacity: .8; line-height: 1;
    max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .kachel .pill { font-size: 11px; font-weight: 800; padding: 2px 9px; border-radius: 12px; line-height: 1.3; white-space: nowrap; }
  .kachel .tag { font-size: 9px; opacity: .55; line-height: 1.2; min-height: 11px; }
  .kachel.heute { border: 2px solid rgba(255,255,255,.85); animation: bt-wackeln 1s ease-in-out infinite, bt-leuchten 2s infinite; }
  .kachel.morgen { animation: bt-wackeln 2.5s ease-in-out infinite; }
  .band { margin-top: 7px; display: flex; gap: 3px; }
  .tagfeld { flex: 1; min-width: 0; text-align: center; }
  .wt { font-size: 9px; line-height: 1; }
  .feld { height: 19px; margin-top: 2px; border-radius: 5px; display: flex; align-items: center; justify-content: center;
    font-size: 9px; color: var(--secondary-text-color); }
  .feld.voll { font-weight: 700; color: #fff; }
  .feld.jetzt { border: 1px solid rgba(127,127,127,.6); box-sizing: border-box; }
  .zeile { display: flex; align-items: center; gap: 10px; margin-top: 10px; padding: 10px 14px; border-radius: 14px;
    background: rgba(127,127,127,.1); font-size: 13px; text-align: left; white-space: normal; }
  .zeile ha-icon { --mdc-icon-size: 20px; margin: 0; flex: none; }
  .gruen { color: #66bb6a; }
  .leise { opacity: .6; }
  @keyframes bt-wackeln {
    /* beim Drehen leicht verkleinern – sonst schneiden enge Spalten die Ecken ab */
    0% { transform: rotate(0deg) scale(1); } 25% { transform: rotate(-5deg) scale(.88); }
    50% { transform: rotate(5deg) scale(.88); } 75% { transform: rotate(-3deg) scale(.94); } 100% { transform: rotate(0deg) scale(1); }
  }
  @keyframes bt-leuchten {
    0%, 100% { box-shadow: inset 0 0 0 1px rgba(255,255,255,.25), 0 0 2px rgba(255,255,255,.1); }
    50% { box-shadow: inset 0 0 0 1px rgba(255,255,255,.45), 0 0 16px var(--glow-color); }
  }
  @media (prefers-reduced-motion: reduce) { .kachel.heute, .kachel.morgen { animation: none; } }
`;

if (!customElements.get("bin-tiles-card")) customElements.define("bin-tiles-card", BinTilesCard);
window.customCards = window.customCards || [];
if (!window.customCards.find((c) => c.type === "bin-tiles-card")) {
  window.customCards.push({ type: "bin-tiles-card", name: "Müll-Kacheln / Bin Tiles", preview: false,
    description: "Abholtermine je Tonne direkt aus dem Abfallkalender – Kacheln, Zwei-Wochen-Streifen, „rausgestellt“ per Antippen.",
    documentationURL: "https://github.com/johnkily/bin-tiles-card" });
}
console.info("%c BIN-TILES-CARD %c " + BT_VERSION + " ", "background:#2e7d32;color:#fff;font-weight:700", "background:#ddd;color:#000");
