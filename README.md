# Bin Tiles Card – waste collection at a glance

[![Open in the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=johnkily&repository=bin-tiles-card&category=plugin)

<p align="center"><img src="images/card_en.png" alt="Bin tiles card in English: recycling is due tomorrow and wobbles, paper in 3 days, general and garden waste in 4 days, glass in 9 days, two-week strip below" width="85%"></p>

One tile per bin with “in 5 days”, a two-week strip and a line “Next: Paper · today”. A bin that's due today or tomorrow wobbles. Tap the card once it's out and it shows “✓ Out”.

**The card reads your waste calendar itself.** No blueprint, no helper, no button-card. Any calendar works: ICS, Google, Local Calendar, Waste Collection Schedule, Abfall.IO …

*[Deutsch weiter unten](#deutsch)*

⭐ *Like it? A star on GitHub helps other people find the card.*

*✅ Tested on our test instance with Home Assistant 2026.12.*

## Installation

### Marketplace (formerly HACS)

[![Open in the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=johnkily&repository=bin-tiles-card&category=plugin)

1. Click the button. The first time, confirm the notice about community items.
2. **Install**, then **Reload**.

The card is in the official list, so you can also just search the Marketplace for “Bin Tiles”.

### Manual

1. Download [`bin-tiles-card.js`](bin-tiles-card.js) and copy it to `/config/www/`.
2. *Settings → Dashboards → ⋮ → Resources → Add resource*: `/local/bin-tiles-card.js?v=1`, type **JavaScript module**.
3. Reload the browser or app.

## Setup

*Add card → By card → Müll-Kacheln / Bin Tiles* and pick your waste calendar. Or *Manual*:

```yaml
type: custom:bin-tiles-card
calendar: calendar.waste
```

That's all for the four standard bins (paper, organic, recycling, general). The card sorts calendar entries by keywords. If yours are called differently, list your bins:

```yaml
type: custom:bin-tiles-card
calendar: calendar.waste
outside_helper: input_datetime.bin_put_out
bins:
  - name: Paper
    keywords: Paper, Cardboard
  - name: Glass
    keywords: Glass, Bottle
    icon: mdi:bottle-wine
    color: "#ba68c8"
  - name: General
    keywords: General, !Bulky        # ! excludes: “General Bulky” doesn't count
```

| Option | Meaning |
|---|---|
| `calendar` | Your waste calendar. Several as a list. |
| `bins` | Your bins in the order you want them. Without it: paper, organic, recycling, general. |
| `bins[].name` | Name on the tile. |
| `bins[].keywords` | Words in the calendar entry, comma separated, case doesn't matter. `!` in front excludes. Default: the name. |
| `bins[].icon`, `bins[].color` | Optional. Without them the card takes the standard bin whose keywords match the name. |
| `outside_helper` | Optional date helper (*Settings → Helpers → Date and/or time → Date*). Makes the card tappable while a bin is due today or tomorrow. |
| `days` | Length of the strip, `0` hides it. Default 14. |
| `language` | `de` or `en`. Default: your Home Assistant language. |
| `evening_hour` | From this hour “put it out tonight!” appears the day before. Default 15. |

The card reloads the calendar every 30 minutes, at midnight and whenever the calendar entity changes. Several bins on the same day split the strip box into stripes. Users of reduced motion get no wobbling.

### Reminder on your phone

The blueprint [Waste reminder](https://github.com/johnkily/ha-blueprints/blob/main/docs/en/muell.md) sends a notification the evening before with a “Put out” button. It sets the same date helper, so the card shows “✓ Out” and the reminder stops – no matter where you confirm.

---

<a name="deutsch"></a>

## Deutsch

<p align="center"><img src="images/karte.png" alt="Müll-Kachel-Karte: Papier steht heute schon draußen, Gelb ist morgen dran, Bio und Rest in 5 Tagen, darunter zwei Wochen als Streifen" width="70%"></p>

Je Tonne eine Kachel mit „in 5 Tagen“, darunter ein Zwei-Wochen-Streifen und die Zeile „Als Nächstes: Papier · heute“. Ist eine Tonne heute oder morgen dran, wackelt sie. Tippst du die Karte an, sobald sie draußen steht, zeigt sie „✓ Draußen“.

**Die Karte liest den Abfallkalender selbst.** Kein Blueprint, kein Helfer, keine button-card. Jeder Kalender geht: ICS, Google, Lokaler Kalender, Waste Collection Schedule, Abfall.IO …

### Installation

[![Im Marketplace öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=johnkily&repository=bin-tiles-card&category=plugin)

Der Knopf öffnet die Karte im **Marketplace** (früher HACS).

1. Auf den Knopf tippen. Beim ersten Mal den Hinweis zu Erweiterungen aus der Community bestätigen.
2. **Installieren**, danach **Neu laden**.

Die Karte steht in der offiziellen Liste, du findest sie im Marketplace also auch über die Suche nach „Bin Tiles“.

Von Hand: `bin-tiles-card.js` nach `/config/www/`, als Ressource `/local/bin-tiles-card.js?v=1` (JavaScript-Modul) eintragen.

### Einrichten

*Karte hinzufügen → Nach Karte → Müll-Kacheln / Bin Tiles*, Abfallkalender auswählen. Oder *Manuell*:

```yaml
type: custom:bin-tiles-card
calendar: calendar.abfall
outside_helper: input_datetime.mull_rausgestellt   # optional
```

Die vier Standardtonnen erkennt die Karte an diesen Wörtern im Kalendereintrag:

| Tonne | Stichwörter |
|---|---|
| Papier | Papier, Blau, PPK, Pappe |
| Bio | Bio, Grün, Braun, Kompost |
| Gelb | Gelb, Wertstoff, Verpackung, Leichtverpackung |
| Rest | Rest, Grau, Schwarz |

Heißen deine Termine anders oder hast du andere Tonnen, gib sie unter `bins` (oder `tonnen`) an, mit `name`, `keywords` (oder `woerter`), optional `icon` und `color` (oder `farbe`). Ein `!` vor einem Wort schließt aus: `Rest, !Container` zählt „Restmüll“, aber nicht „Restmüll Container“. Alle weiteren Optionen stehen in der Tabelle oben, deutsche Namen gehen auch: `kalender`, `rausgestellt`, `tage`, `sprache`.

**Schon mit dem Blueprint „Müll – Plan für die Kachel-Karte“ unterwegs?** Dann kannst du statt `calendar` auch `entity: input_text.mull_plan` angeben. Besser ist der Kalender direkt, dann fallen Blueprint und Helfer weg.

Die Erinnerung am Vorabend mit Knopf „Rausgestellt“ macht der Blueprint [Müll – Erinnerung](https://github.com/johnkily/ha-blueprints/blob/main/docs/muell.md). Er setzt denselben Datums-Helfer, die Karte zeigt dann „✓ Draußen“.

Wie wir das im Alltag nutzen, steht im Blog: [Müllkalender in Home Assistant](https://kilysworld.com/2026/10/28/welche-tonne-muss-raus-muell-karte-und-erinnerung-fuer-home-assistant/).

---

MIT licence · [Kily's World](https://kilysworld.com)
