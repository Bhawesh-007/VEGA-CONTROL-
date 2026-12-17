# VEGA-Patrol — Website Design & Route Map

> **Scope:** Frontend only (per `agents/AGENTS.md`). No auth, no backend, no
> BLE/LoRa connections. All data is mocked client-side for now.
>
> **Companion doc:** `docs/PHASE_PLAN.md` (JSON shape, severity rules, sample
> fixtures). This document defines *what the UI looks like* and *which route
> contains which components*.

---

## 1. Tech stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js (App Router) |
| UI library | React |
| Charts | Recharts |
| Styling | Tailwind CSS |
| Icons | lucide-react (suggested) |
| Data (for now) | Mock JSON modules in `lib/mock/` — no API calls |

---

## 2. Route map

| Route | Purpose | Data shown |
|-------|---------|------------|
| `/` | Redirect → `/user/dashboard` | — |
| `/user/dashboard` | Live inspection snapshot: current robot/checkpoint state, all sensor readings as KPI cards, active alerts, event log | Latest reading + session events (mocked) |
| `/user/analytics` | Historic analysis of the whole patrol history | Full mocked history (e.g. 7 days of readings) |

Shared layout (`app/user/layout.tsx`) wraps both routes: sidebar + top bar.

```text
app/
├── layout.tsx                  # root: fonts, global CSS, providers
├── page.tsx                    # redirect → /user/dashboard
└── user/
    ├── layout.tsx              # AppShell: Sidebar + TopBar + <children>
    ├── dashboard/
    │   └── page.tsx            # Dashboard route
    └── analytics/
        └── page.tsx            # Analytics route

components/
├── layout/
│   ├── AppShell.tsx
│   ├── Sidebar.tsx
│   └── TopBar.tsx
├── common/
│   ├── SeverityBanner.tsx
│   ├── SeverityPill.tsx
│   ├── SourceBadge.tsx
│   ├── EmptyState.tsx
│   └── SkeletonCard.tsx
├── dashboard/
│   ├── KpiCard.tsx
│   ├── KpiGrid.tsx
│   ├── CheckpointTrack.tsx
│   ├── RobotStatusPill.tsx
│   ├── ActiveAlertsPanel.tsx
│   ├── MiniTrends.tsx
│   ├── EventLogTable.tsx
│   └── RawPacketViewer.tsx
└── analytics/
    ├── RangeSelector.tsx
    ├── StatsSummaryRow.tsx
    ├── MetricChart.tsx
    ├── SeverityDonut.tsx
    ├── CheckpointComparisonBar.tsx
    ├── CheckpointHeatmap.tsx
    ├── AnomalyTimeline.tsx
    ├── HistoryTable.tsx
    └── ExportCsvButton.tsx
```

---

## 3. Shared components (both routes)

| Component | Description |
|-----------|-------------|
| `AppShell` | Fixed sidebar (Dashboard / Analytics links) + top bar + scrollable content area. |
| `Sidebar` | VEGA-Patrol logo/name, nav links with active state, collapsed mode on small screens. |
| `TopBar` | Page title, `SourceBadge` (Mock / Simulator / Bluetooth later), robot status, current time, sound toggle (dashboard only). |
| `SeverityBanner` | Full-width banner: green NORMAL, amber WARNING, red flashing CRITICAL. Shown at top of dashboard. |
| `SeverityPill` | Small colored chip (`NORMAL` / `WARNING` / `CRITICAL`) used inside cards and tables. |
| `SourceBadge` | Shows where data comes from; for now always **Mock data**. |
| `EmptyState` / `SkeletonCard` | Placeholder while data loads / no readings yet. |

**Severity colour tokens (Tailwind):**

| Severity | Colour | Classes (suggested) |
|----------|--------|---------------------|
| NORMAL | Green | `bg-emerald-500/10 text-emerald-400 border-emerald-500/30` |
| WARNING | Amber | `bg-amber-500/10 text-amber-400 border-amber-500/30` |
| CRITICAL | Red | `bg-red-500/10 text-red-400 border-red-500/30 animate-pulse` |

Theme: dark industrial dashboard (slate/zinc background, high-contrast text), responsive grid.

---

## 4. `/user/dashboard` — components

**Goal:** one glance tells the operator the current state of the robot and every sensor.

```text
┌──────────────────────────────────────────────────────────────────────┐
│ TopBar: VEGA-Patrol  ·  Source: Mock  ·  Robot: PATROL  ·  12:04:31  │
├──────────┬───────────────────────────────────────────────────────────┤
│ Sidebar  │ SeverityBanner — NORMAL                                   │
│          │                                                           │
│ Dashboard│ ┌─────────────── KPI GRID (8 cards) ─────────────────────┐│
│ ▸ active │ │ Air Temp │ Humidity │ Pressure │ Surface Temp        ││
│ Analytics│ │ Gas/MQ-2 │ Flame    │ Vibration│ Battery             ││
│          │ └────────────────────────────────────────────────────────┘│
│          │ ┌ CheckpointTrack ────────┐ ┌ ActiveAlertsPanel ───────┐ │
│          │ │ 1 ─ 2 ─ 3 ─[4]─ 5 ─ 6   │ │ No active alerts          │ │
│          │ └─────────────────────────┘ └───────────────────────────┘ │
│          │ ┌ MiniTrends (sparklines) ┐ ┌ EventLogTable ───────────┐ │
│          │ │ Surface Temp / Gas      │ │ time · cp · severity ·   │ │
│          │ └─────────────────────────┘ │ summary                  │ │
│          │ ┌ RawPacketViewer (collapsible) ──────────────────────┐ │
│          │ └─────────────────────────────────────────────────────┘ │
└──────────┴───────────────────────────────────────────────────────────┘
```

| Component | Contents | Notes |
|-----------|----------|-------|
| `SeverityBanner` | Current overall severity + dominant cause text | Mirrors robot severity field; pulses on CRITICAL |
| `KpiGrid` | 8 `KpiCard`s, one per sensor reading | Responsive: 4 cols → 2 cols → 1 col |
| `KpiCard` | Icon, sensor name, big value + unit, delta vs previous reading, mini sparkline, `SeverityPill` | Missing value → `--` |
| `CheckpointTrack` | Stations 1–6 along a horizontal track, current station highlighted, robot marker | Station names from report: Cold Store → Warehouse → Electrical Room → Motor Bay → Chemical Store → Packaging |
| `RobotStatusPill` | Online/Offline, current checkpoint, battery % | Sits in TopBar or above KPI grid |
| `ActiveAlertsPanel` | List of current WARNING/CRITICAL items with sensor + value + timestamp | Empty state: "No active alerts" |
| `MiniTrends` | 2–3 small sparkline charts (surface temp, gas, vibration) | Lightweight Recharts `LineChart` without axes |
| `EventLogTable` | Newest-first table: time, checkpoint, severity, summary | Capped ~50 rows; severity pill per row |
| `RawPacketViewer` | Pretty-printed latest JSON packet, collapsible | Useful to verify assumed JSON shape |

**KPI cards — exact sensor mapping:**

| # | Card | Sensor | Field (per PHASE_PLAN) | Unit / display |
|---|------|--------|------------------------|----------------|
| 1 | Air Temperature | BME280 | `airTemperatureC` | °C |
| 2 | Humidity | BME280 | `humidityPct` | % |
| 3 | Pressure | BME280 | `pressureHPa` | hPa |
| 4 | Surface Temperature | MLX90614 | `surfaceTemperatureC` | °C |
| 5 | Gas / Smoke | MQ-2 | `gasAdc` | raw ADC (0–1023) |
| 6 | Flame | IR flame sensor | `flame` | YES / NO (highlight red when YES) |
| 7 | Vibration | MPU6050 | `vibrationRms` | RMS value |
| 8 | Battery | Battery voltage divider | `batteryV` | V + % bar |

> Navigation sensors **TCRT5000** (5-ch line array) and **HC-SR04** (ultrasonic)
> are not inspection readings. Represent them in `RobotStatusPill` /
> `CheckpointTrack` as "Line: tracking / lost" and "Obstacle: 42 cm" instead of
> KPI cards.

**Dashboard interactions:**
- Sound toggle for CRITICAL alarm (off by default; one click required by browsers).
- Click an `ActiveAlertsPanel` item → scrolls/highlights the matching `KpiCard`.
- Time-range is *not* on dashboard — it shows the latest reading only.

---

## 5. `/user/analytics` — components

**Goal:** analyse the whole historic dataset — trends, severity distribution, per-checkpoint comparison, anomalies.

```text
┌──────────────────────────────────────────────────────────────────────┐
│ TopBar: VEGA-Patrol · Analytics · Source: Mock                       │
├──────────┬───────────────────────────────────────────────────────────┤
│ Sidebar  │ Page header: "Analytics"      Range: [24h][7d][30d] [CSV] │
│          │                                                           │
│ Dashboard│ StatsSummaryRow (4 stat cards: avg surface temp, max gas, │
│ Analytics│   critical events, uptime / readings count)               │
│ ▸ active │ ┌ MetricChart (large, metric selector + reference lines)─┐│
│          │ └────────────────────────────────────────────────────────┘│
│          │ ┌ SeverityDonut ──────────┐ ┌ CheckpointComparisonBar ──┐│
│          │ │ NORMAL/WARNING/CRITICAL │ │ avg per checkpoint        ││
│          │ └─────────────────────────┘ └───────────────────────────┘│
│          │ ┌ CheckpointHeatmap (checkpoint × hour, colour scale) ──┐│
│          │ └────────────────────────────────────────────────────────┘│
│          │ ┌ AnomalyTimeline (severity events over time) ──────────┐│
│          │ └────────────────────────────────────────────────────────┘│
│          │ ┌ HistoryTable + ExportCsvButton ───────────────────────┐│
│          │ └────────────────────────────────────────────────────────┘│
└──────────┴───────────────────────────────────────────────────────────┘
```

| Component | Contents | Recharts type |
|-----------|----------|---------------|
| `RangeSelector` | Segmented control: 24h / 7d / 30d / All; filters every chart below | — |
| `StatsSummaryRow` | 4 stat cards: avg surface temp, max gas ADC, # CRITICAL events, total readings | — |
| `MetricChart` | Large time-series chart; dropdown selects metric (air temp, humidity, pressure, surface temp, gas, vibration, battery); threshold `ReferenceLine`s for WARNING/CRITICAL limits | `ComposedChart` / `LineChart` with `ReferenceLine` |
| `SeverityDonut` | Share of NORMAL / WARNING / CRITICAL readings | `PieChart` (donut) |
| `CheckpointComparisonBar` | Average reading per checkpoint for the selected metric (e.g. surface temp per station) | `BarChart` |
| `CheckpointHeatmap` | Grid: checkpoint × hour-of-day, cell colour = average surface temp (or gas) | Custom Tailwind grid (no Recharts heatmap) |
| `AnomalyTimeline` | Scatter/strip of WARNING and CRITICAL events across time, coloured by severity | `ScatterChart` |
| `HistoryTable` | Paginated readings table: time, checkpoint, all sensor values, severity | — (plain table) |
| `ExportCsvButton` | Downloads the currently filtered history as CSV | — |

**Analytics interactions:**
- `RangeSelector` filters all analytics components together (single source of truth in page state).
- `MetricChart` metric choice also drives `CheckpointComparisonBar` label.
- Clicking a `CheckpointHeatmap` cell filters `HistoryTable` to that checkpoint/hour (nice-to-have).
- All charts wrapped in `ResponsiveContainer`; legends and tooltips on every chart.

---

## 6. Mock data plan (frontend-only)

| File | Contents |
|------|----------|
| `lib/mock/types.ts` | `Reading`, `Severity`, `Checkpoint` TypeScript types |
| `lib/mock/readings.ts` | ~7 days of generated readings (1 per checkpoint dwell), including NORMAL, WARNING, CRITICAL examples |
| `lib/mock/events.ts` | Event log entries derived from readings |
| `lib/mock/checkpoints.ts` | Station IDs + names |

Data shape follows the assumed JSON in `docs/PHASE_PLAN.md` §Phase 0, so the
mock layer can later be swapped for real JSON without touching components.

---

## 7. UX rules

- Every sensor value shows its **sensor name** (BME280, MLX90614, MQ-2, etc.) — not just the metric.
- Severity is always visible via colour **and** text (never colour alone).
- Missing/null reading → `--`, never a crash or blank card.
- Responsive: sidebar collapses to icons on tablet; KPI grid stacks on mobile.
- No login, no auth screens, no backend calls — everything runs client-side from mock data.
