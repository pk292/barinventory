# 🚀 GitHub Setup Guide

## Schritt 1: Repository auf GitHub erstellen

1. Gehe zu https://github.com/new
2. Repository Name: `barinventory`
3. Beschreibung: `Open-source hotel bar inventory management - better than Barbrain`
4. **Public** auswählen (damit andere auch davon profitieren können)
5. **Kein** README hinzufügen (haben wir schon)
6. Klicke "Create repository"

## Schritt 2: Projekt hochladen

Öffne ein Terminal im Projektordner und führe diese Befehle aus:

```bash
# Git initialisieren
git init

# Alle Dateien hinzufügen
git add .

# Erster Commit
git commit -m "feat: initial commit — BarInventory v0.1.0"

# GitHub als Remote hinzufügen (YOUR_USERNAME ersetzen!)
git remote add origin https://github.com/YOUR_USERNAME/barinventory.git

# Hochladen
git branch -M main
git push -u origin main
```

## Schritt 3: Lokal starten

```bash
npm install
cp .env.example .env
npm run db:generate
npm run db:push
npx ts-node prisma/seed.ts   # Beispieldaten laden
npm run dev
```

→ App öffnet sich unter http://localhost:3000

## Schritt 4: Optional — Deployment auf Vercel

1. https://vercel.com aufrufen
2. "Import Git Repository" → dein GitHub Repo auswählen
3. Environment Variable setzen: `DATABASE_URL` (PostgreSQL empfohlen für Prod)
4. Deploy!

---

## Nächste Schritte nach dem ersten Push

- [ ] GitHub Issues aktivieren (für Feature-Requests)
- [ ] GitHub Actions für automatische Tests einrichten
- [ ] README Screenshot machen und hinzufügen
- [ ] KI-Feature implementieren (Claude Vision API)
