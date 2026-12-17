# VEGA-Patrol — Website Build Plan (Option 1, Software-Only / No Device Yet)

> **Current situation:** No robot device and no sensors are available right now.
> The only known fact about the incoming data is that it will be **JSON**.
> Therefore this plan is reconfigured to be **100% software-buildable and testable today**.
>
> **Scope decision:** Demonstration only. The website will eventually connect
> directly to the robot's HM-10 BLE module from the browser (Web Bluetooth API).
> No database, no cloud, no gateway computer, no backend server.
>
> **What changes without hardware:** the demo simulator and sample JSON files
> become the *primary* data source. Real Bluetooth testing is parked in a
> deferred phase (§8) until the device arrives.

---

## 1. Target architecture (current, software-only track)

```text
CURRENT (no device)                          LATER (when device arrives)
───────────────────                          ────────────────────────────
Demo simulator ──generate JSON──┐
Sample JSON files ──replay──────┤
Paste / upload JSON ────────────┤──▶ JSON parser ──▶ normalised reading ──▶ Dashboard UI
                                │      (one pipeline)      (cards, map, chart,
Future: HM-10 BLE notifications─┘                          log, alarm, CSV)
```

**Core design rule:** every data source produces a plain JavaScript object
(parsed from JSON) and passes it to **one** handler:

```text
handleJsonPacket(obj) ──▶ normalise + validate ──▶ update UI
```

The simulator, sample files, pasted JSON, and (later) Bluetooth bytes all feed
this same handler. When the device finally arrives, only the *source* changes —
nothing in the UI or parser needs rebuilding.

---

## 2. Build order at a glance

| # | Phase | Needs hardware? | Deliverable |
|---|-------|-----------------|-------------|
| 0 | Assume a working JSON format (+ alias tolerance) | No | Sample JSON files that define the expected shape |
| 1 | Static dashboard UI | No | Complete screen layout with placeholders |
| 2 | JSON intake core: parser/normaliser + sample-JSON tester | No | Paste/upload/replay JSON → dashboard updates |
| 3 | Demo simulator generating JSON | No | Scenario buttons produce live JSON packets |
| 4 | Dashboard intelligence: severity, alarm, chart, map, log, CSV | No | Full demo behaviour from JSON alone |
| 5 | Web Bluetooth module (code-ready, **untested**) | No (code only) | `bluetooth.js` written against assumed HM-10 JSON-lines; marked unverified |
| 6 | Software-only demo rehearsal + backup video | No | Presentable demo today, no device needed |
| F | *(Deferred)* Real device/HM-10 integration | **Yes** | Parked until device + sensors arrive (§8) |

**Rule:** build Phases 0→1→2→3 in that order — they are the critical path and
need nothing but a browser. Phase 5 code can be written any time after Phase 2,
but nothing in it can be *verified* until Phase F.

---

## Phase 0 — Working JSON assumption (do this first)

**Goal:** Pick a concrete JSON shape to build against today, while staying
tolerant of the real device's JSON once it exists (its exact keys are not
known yet — that is a Phase F check).

**Assumed shape** — one JSON object per reading (flat, as in the PDF packet):

```json
{
  "robotId": "VEGA_PATROL_1",
  "checkpoint": 3,
  "severity": "NORMAL",
  "airTemperatureC": 31.2,
  "humidityPct": 48,
  "pressureHPa": 1008,
  "surfaceTemperatureC": 52.0,
  "gasAdc": 180,
  "flame": false,
  "vibrationRms": 0.42,
  "batteryV": 11.8
}
```

**Unknowns the parser must survive** (confirmed later in Phase F):
- Exact key names may differ (`temp`, `temperature`, `t`, …) → alias table.
- JSON may be nested, e.g. `{"sensors": {...}}` or `{"data": {...}}` → unwrap one level if present.
- `flame` may be bool, `0/1`, or `"YES"/"NO"`; `severity` may be a string
  (`NORMAL/WARNING/CRITICAL`) or a number (`0/1/2`).
- Gas may be raw ADC (0–1023) — display as-is, no ppm conversion claimed.
- Extra fields (`crc`, `seq`, timestamps) are ignored.
- A payload may occasionally be an array of readings → handle each element.

**Sensor → field mapping (display side)**

| PDF sensor | JSON field (assumed) | Displayed as |
|------------|----------------------|--------------|
| BME280 | `airTemperatureC`, `humidityPct`, `pressureHPa` | Air temp / Humidity / Pressure cards |
| MLX90614 | `surfaceTemperatureC` | Surface temperature card |
| MQ-2 | `gasAdc` | Gas/smoke card (raw ADC) |
| IR flame sensor | `flame` | Flame card: YES/NO |
| MPU6050 | `vibrationRms` | Vibration card |
| Battery divider | `batteryV` | Battery card |
| Checkpoint FSM | `checkpoint` | Checkpoint map position |
| Robot anomaly engine | `severity` | Alarm banner |

Navigation sensors (TCRT5000 line array, HC-SR04) are not factory readings, so
they are not data cards — only the resulting `checkpoint` number is shown.

**Tasks**
- [ ] Create `data/samples/` with ready-to-use fixtures: `normal.json`, `warning.json`, `critical-fire.json`, `critical-gas.json`, `sequence.json` (array of readings for a fake patrol), plus one deliberately **broken** JSON for error-handling tests.
- [ ] Write the alias table (canonical field → accepted alternate keys).

✅ **Acceptance:** sample files exist and cover NORMAL, WARNING, and CRITICAL cases.

---

## Phase 1 — Static dashboard UI

**Goal:** The full screen layout with placeholder values, no live data yet.

**Display list**
- Header: project name, source/status pill (Simulator / Sample JSON / Bluetooth), sound toggle.
- Severity banner: green NORMAL / amber WARNING / red flashing CRITICAL.
- Sensor cards: Air Temperature, Humidity, Pressure, Surface Temperature, Gas (MQ-2), Flame, Vibration, Battery — each labelled with its sensor; missing value shows `--`.
- Checkpoint map: stations 1–6 along a track (Cold Store → Warehouse → Electrical Room → Motor Bay → Chemical Store → Packaging; rename later), current station highlighted, robot marker moves.
- Trend chart (canvas, no libraries): selectable metric, last ~120 samples.
- Event log table (time, checkpoint, severity, summary) + **Export CSV** / **Clear**.
- Raw JSON viewer (latest packet, pretty-printed) — essential for debugging unknown keys later.

**Proposed file structure** (static, no build step, no CDN — works offline):

```text
bang/
├── index.html              ← layout + cards + panels
├── css/style.css           ← dark industrial dashboard theme
├── js/app.js               ← UI update, chart, log, CSV
├── js/parser.js            ← JSON → normalised reading (+ severity fallback)
├── js/simulator.js         ← generates JSON packets + scenarios
├── js/bluetooth.js         ← Phase 5 only: future HM-10 connection (unverified)
├── data/samples/*.json     ← fixtures from Phase 0
└── docs/PHASE_PLAN.md      ← this file
```

✅ **Acceptance:** page opens locally and looks complete with `--` placeholders on a laptop screen.

---

## Phase 2 — JSON intake core (the heart of the software-only track)

**Goal:** Any JSON packet, from any source, drives the dashboard through one pipeline.

**Tasks**
- [ ] `parsePacket(text)`: `JSON.parse` in try/catch — invalid JSON shows an error message, never crashes the page.
- [ ] `normalise(obj)`: unwrap nested `data`/`sensors`/`reading`/`payload` if present; expand arrays element-wise; map aliases (Phase 0 table) to canonical fields; coerce numbers/booleans (`flame:"YES"` → `true`, severity `2` → `CRITICAL`); missing fields → `null` → card shows `--`.
- [ ] `handleJsonPacket(obj, source)`: the single entry point — normalises, timestamps on receipt (browser clock), updates cards/banner/map/chart/log, fills the raw viewer.
- [ ] **JSON tester panel** (this replaces hardware for now):
  - [ ] Paste a JSON object → **Apply** → dashboard updates.
  - [ ] Load sample file buttons (`normal.json`, `warning.json`, `critical-*.json`).
  - [ ] Upload a `.json` file (single object or array) → applied/replayed.
  - [ ] **Replay sequence**: play `sequence.json` readings one per second — a fake patrol without writing any simulator code.
- [ ] Unknown/unmapped keys in a packet are listed in the raw viewer area ("ignored fields: …") so mismatches are visible, not silent.

✅ **Acceptance:** pasting `critical-fire.json` turns the banner red and sets Flame = YES; pasting broken JSON shows an error and the page keeps working; uploading `sequence.json` animates the checkpoint map.

---

## Phase 3 — Demo simulator (generates JSON)

**Goal:** Live-feeling JSON packets with zero hardware, using the Phase 2 pipeline.

**Tasks**
- [ ] Per-checkpoint baselines (cold store cold, motor bay hot/vibrating — echoing the PDF's per-checkpoint idea).
- [ ] Emits one JSON packet ~1/s; robot dwells a few seconds per checkpoint, 1→6 loop; battery slowly drains.
- [ ] Scenario buttons: `Normal patrol` · `Heat` (surface temp ↑) · `Smoke/gas` (MQ-2 ↑) · `Flame` (`flame:true`) · `Vibration` (RMS ↑) · `Humidity step`.
- [ ] Simulator output is ordinary JSON objects passed to `handleJsonPacket(obj, 'simulator')` — identical code path to pasted/real JSON.

✅ **Acceptance:** click Demo Mode → cards update every second, chart draws, map moves, injecting Flame fires a CRITICAL alarm.

---

## Phase 4 — Dashboard intelligence (severity, alarm, chart, log, CSV)

**Goal:** Everything the judges see, driven purely by JSON.

**Tasks**
- [ ] **Severity handling:** if the JSON contains `severity`, display it as-is (in the real system this comes from the robot's adaptive engine). If absent, derive it with the fallback rules in §3 and mark the banner "estimated".
- [ ] Alarm behaviour: banner colour/text, flame-card highlight, event-log entry on every WARNING/CRITICAL, optional WebAudio beep (muted by default; toggle in header — browsers require a click before sound).
- [ ] Trend chart: metric selector, auto-scaled axes, last-point marker; follows whatever metric the JSON supplies.
- [ ] Event log: newest first, capped (~50 rows); summary derived from the dominant abnormal field (e.g. "Gas ↑ + surface temp ↑").
- [ ] CSV export of every reading handled this session (simulator, samples, or pasted JSON) — the demo's record.
- [ ] Graceful degradation: any missing field shows `--` on its card and is skipped by the chart; page never breaks.

✅ **Acceptance:** replay `sequence.json` containing heat→smoke→flame progression and watch banner, chart, map, log, and CSV all behave correctly.

---

## Phase 5 — Web Bluetooth module (code-ready, explicitly **untested**)

**Goal:** Write the future connection code now, label it honestly as unverified
until a device exists. Do **not** claim it works with real hardware yet.

**Tasks**
- [ ] Implement `js/bluetooth.js`: feature-check `navigator.bluetooth`; `requestDevice()` on HM-10 service `FFE0` with `acceptAllDevices` + generic characteristic discovery as fallback (clone-proofing); `startNotifications()`; buffer chunks until `\n`; feed each complete JSON line to `handleJsonPacket(obj, 'bluetooth')`; send `ACK\n` back after valid packets if writable.
- [ ] Test only what *can* be tested without a device: drive the same buffering/parsing functions with simulated fragmented JSON chunks (split mid-object) fed through the Phase 2 tester mechanisms.
- [ ] In the UI, the Connect button is shown but its status reads **"No device connected (simulator/sample mode)"**; any attempt without hardware fails gracefully with a clear message.
- [ ] Document assumptions in code comments + README: typical HM-10 `FFE0`/`FFE1`, JSON-lines over UART, Chrome/Edge + `localhost`/HTTPS requirements.

✅ **Acceptance (software-only):** fragmented-chunk simulation parses correctly; code path reviewed; clearly marked **UNVERIFIED — no device available**.

---

## Phase 6 — Software-only demo rehearsal & delivery

**Goal:** A complete, presentable demo that needs nothing but a laptop and this folder.

**Demo script (all JSON-driven)**
1. Open dashboard (served locally, see §7) → **Demo Mode** patrol runs, checkpoint map moves.
2. Inject **Heat** → WARNING banner + beep + log entry.
3. Inject **Smoke/gas**, then **Flame** → CRITICAL, flashing banner, flame card lit.
4. Open the **JSON tester**, paste `critical-gas.json` → same alarm from raw JSON (shows judges the actual data format).
5. Switch chart metric, show trend lines. → **Export CSV**, open it.

**Tasks**
- [ ] Rehearse the script above end-to-end.
- [ ] Screen-record a backup video of the full run.
- [ ] Write `README.md`: how to run locally, demo script, assumed JSON format (§Phase 0), and an honest note that Bluetooth is code-ready but untested without hardware.
- [ ] Demo-day checklist: laptop charged, Chrome/Edge, local server running, sound toggle clicked once (autoplay policy).

✅ **Acceptance:** a teammate can run the whole demo from the README alone, with no robot present.

---

## 7. Running it (no hardware needed)

```bash
python3 -m http.server 8000   # from the project folder
# open http://localhost:8000 in Chrome/Edge
```

(localhost serving is required later for Web Bluetooth; the simulator/sample modes work in any modern browser.)

---

## 8. Phase F — Deferred: real device integration (parked until hardware arrives)

> **Do not start until the device + sensors are in hand.** Nothing in Phases 0–6 is blocked by this.

When the device arrives, in order:
1. Capture one real JSON packet (however it is delivered) and diff it against the Phase 0 assumption: key names, nesting, units, severity encoding, `flame` encoding. Update the alias table in `parser.js` — UI should not need changes.
2. Confirm HM-10 details: advertised name, service/characteristic UUIDs (`FFE0`/`FFE1`?), UART baud rate, write behaviour for ACK; adjust `bluetooth.js` and remove the UNVERIFIED label only after a live connection succeeds.
3. Confirm JSON framing over BLE (newline-delimited? packet-per-reading?) and send rate (per checkpoint dwell vs 1/s).
4. Live test: robot patrols, dashboard checkpoint map and cards follow; injected events (heat/smoke/flame/vibration/humidity step — per the PDF validation list) raise WARNING/CRITICAL within ~2 s of a checkpoint dwell.
5. Disconnect/reconnect test; then re-record the demo video with real data.

---

## 3. Severity fallback rules (website-side, demo only)

Used only when JSON has no `severity` field, and by the simulator. When the
real robot sends `severity`, it is authoritative (PDF Table 1 logic).

| Condition | Severity |
|-----------|----------|
| `flame = true` | **CRITICAL** |
| `gasAdc ≥ 650` or `surfaceTemperatureC ≥ 85` | **CRITICAL** |
| (surface temp high **and** gas high) or (vibration high **and** surface temp high) | **CRITICAL** |
| `gasAdc ≥ 450`, `surfaceTemperatureC ≥ 70`, or `vibrationRms ≥ 3` | **WARNING** |
| Otherwise | **NORMAL** |

---

## 4. Explicitly out of scope

- ❌ Database / cloud / backend server (readings live only in the open page; CSV export is the record)
- ❌ Remote/multi-user access, alerts when the page is closed
- ❌ User accounts, authentication
- ❌ Controlling the robot from the website (display only)
- ❌ Any real-hardware claim until Phase F is done

---

## 5. Risks & mitigations (software-only track)

| Risk | Mitigation |
|------|------------|
| Real device JSON keys/format differ from assumption | Alias table + nested-unwrap + array handling + raw viewer + "ignored fields" list (Phases 0, 2, 4); fix is parser-only in Phase F |
| No device to test Bluetooth against | Phase 5 labelled UNVERIFIED; fragmented-chunk simulation tests the parser path; demo never depends on BLE (Phases 3, 6) |
| Judge's browser lacks Web Bluetooth | Irrelevant for now — simulator/sample demo runs in any modern browser; backup video (Phase 6) |
| `file://` blocks later Bluetooth | Serve via `localhost` from the start (§7) so Phase F needs no change |
| Invalid/partial JSON crashes page | try/catch parsing + error display (Phase 2); broken-sample fixture proves it |

---

## 6. Immediate next step

> **Phases 0 + 1 + 2:** freeze the assumed JSON (with sample files), build the
> static dashboard, and build the JSON intake core with its paste/upload/replay
> tester. After that, pasting one JSON object drives the whole dashboard —
> the demo already works, with no device. Phase 3 (simulator) comes right after.
