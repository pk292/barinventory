# 🍸 BarInventory

**Open-source hotel bar inventory management system** — built as a better alternative to Barbrain.

![BarInventory Dashboard](./docs/screenshot.png)

## ✨ Features

- **📦 Inventur erfassen** — Alle Produkte schnell und übersichtlich zählen
- **🍶 Produktverwaltung** — Artikel mit Kategorie, EK-Preis, Mindestbestand, Lieferant
- **📊 Berichte & Statistiken** — Lagerbestandswert, Kategorie-Aufteilung, Verlauf
- **📷 Flaschen-Scan (Beta)** — Füllstand per Foto analysieren (Schwellenwert-Methode)
- **🤖 KI-Analyse (geplant)** — Automatische Füllstandserkennung mit Claude Vision API
- **⚠️ Mindestbestand-Alarm** — Dashboard zeigt sofort was nachbestellt werden muss
- **💾 Lokal & kostenlos** — SQLite Datenbank, kein Cloud-Abo nötig

## 🚀 Quickstart

### Voraussetzungen
- Node.js 18+
- npm oder yarn

### Installation

```bash
# Repository klonen
git clone https://github.com/YOUR_USERNAME/barinventory.git
cd barinventory

# Abhängigkeiten installieren
npm install

# Umgebungsvariablen einrichten
cp .env.example .env

# Datenbank initialisieren
npm run db:generate
npm run db:push

# Beispieldaten laden (optional)
npx ts-node prisma/seed.ts

# Entwicklungsserver starten
npm run dev
```

App ist dann erreichbar unter: **http://localhost:3000**

## 🗂️ Projektstruktur

```
barinventory/
├── app/
│   ├── page.tsx              # Dashboard
│   ├── inventory/            # Inventur-Seiten
│   │   ├── page.tsx          # Inventurliste
│   │   └── new/page.tsx      # Neue Inventur
│   ├── products/             # Produktverwaltung
│   ├── scan/page.tsx         # Flaschen-Scan (Beta)
│   ├── reports/page.tsx      # Berichte
│   ├── settings/page.tsx     # Einstellungen
│   └── api/                  # REST API Routen
│       ├── products/
│       ├── inventory/
│       └── categories/
├── components/
│   └── Sidebar.tsx
├── lib/
│   ├── prisma.ts             # Datenbank-Client
│   └── bottleAnalyzer.ts     # Füllstand-Analyse Engine
├── prisma/
│   ├── schema.prisma         # Datenbankschema
│   └── seed.ts               # Beispieldaten
└── README.md
```

## 📷 Flaschen-Scan Feature

Das Scan-Feature analysiert den Füllstand einer Flasche aus einem Foto:

1. Foto der Flasche hochladen (frontal, heller Hintergrund)
2. Schwellenwert (Helligkeit) anpassen
3. Analyse-Bereich definieren (oben/unten %)
4. Füllstand wird automatisch erkannt

**Algorithmus:** Canvas-basierte Pixel-Helligkeitsanalyse mit konfigurierbarem Schwellenwert.

### Geplant: KI-Analyse
Zukünftige Version mit Claude Vision API:
- Automatische Erkennung ohne manuelle Einstellung
- Funktioniert mit verschiedenen Flaschenformen
- Auch bei schlechter Beleuchtung oder schrägem Winkel

## 🛠️ Tech Stack

| Komponente | Technologie |
|------------|-------------|
| Framework | Next.js 14 (App Router) |
| Sprache | TypeScript |
| Datenbank | SQLite (lokal) / PostgreSQL (Produktion) |
| ORM | Prisma |
| Styling | Tailwind CSS |
| Deployment | Vercel / Self-hosted |

## 📦 Datenbank

Standardmäßig SQLite (ideal für lokalen Einsatz).

Für Produktionseinsatz: PostgreSQL empfohlen.

```env
# .env für PostgreSQL
DATABASE_URL="postgresql://user:password@localhost:5432/barinventory"
```

## 🔄 Roadmap

- [ ] **v0.2** — Bestellwesen (Nachbestellvorschläge, Lieferanten-Emails)
- [ ] **v0.3** — KI Flaschen-Analyse (Claude Vision API)
- [ ] **v0.4** — Barcode-Scanner (Kamera)
- [ ] **v0.5** — Multi-User / Rollen (Barkeeper, Manager)
- [ ] **v0.6** — Mobile App (React Native)
- [ ] **v0.7** — Rezeptverwaltung & Wareneinsatz-Kalkulation
- [ ] **v1.0** — Rezept-basierter Schwund-Vergleich (Soll vs. Ist)

## 🤝 Contributing

Pull Requests willkommen! Bitte zuerst ein Issue erstellen.

```bash
# Feature Branch erstellen
git checkout -b feature/meine-feature

# Änderungen committen
git commit -m "feat: neue Feature Beschreibung"

# Push und PR erstellen
git push origin feature/meine-feature
```

## 📄 Lizenz

MIT License — kostenlos nutzbar, auch kommerziell.

---

*Gebaut als Open-Source Alternative zu Barbrain — für Hoteliers die volle Kontrolle möchten.*
