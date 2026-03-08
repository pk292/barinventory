// app/settings/page.tsx
export default function SettingsPage() {
  return (
    <div className="animate-in max-w-2xl">
      <h1 className="text-2xl font-semibold text-white mb-2">Einstellungen</h1>
      <p className="text-gray-500 text-sm mb-8">System- und Hotelkonfiguration</p>

      <div className="flex flex-col gap-6">
        <div className="card">
          <h2 className="text-sm font-semibold text-white mb-4">🏨 Hoteldaten</h2>
          <div className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider block mb-2">
                Hotelname
              </label>
              <input className="input" defaultValue="My Hotel Bar" placeholder="Hotel Name" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider block mb-2">
                Währung
              </label>
              <select className="input">
                <option value="EUR">EUR (€)</option>
                <option value="CHF">CHF (Fr.)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
            <button className="btn-primary w-fit">Speichern</button>
          </div>
        </div>

        <div className="card border-sky-900/30 bg-sky-950/10">
          <h2 className="text-sm font-semibold text-white mb-3">🤖 KI-Integration (Zukünftig)</h2>
          <p className="text-gray-400 text-sm mb-4">
            In einer späteren Version kannst du hier deinen Claude API Key hinterlegen,
            um die automatische Füllstand-Erkennung per Foto zu aktivieren.
          </p>
          <div>
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider block mb-2">
              Claude API Key
            </label>
            <input
              className="input opacity-50 cursor-not-allowed"
              disabled
              placeholder="sk-ant-... (noch nicht verfügbar)"
            />
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="badge bg-amber-500/20 text-amber-400">COMING SOON</span>
            <span className="text-gray-600 text-xs">Automatische Foto-Analyse ohne manuelle Einstellung</span>
          </div>
        </div>

        <div className="card">
          <h2 className="text-sm font-semibold text-white mb-3">💾 Datenbank</h2>
          <p className="text-gray-500 text-sm mb-4">
            Alle Daten werden lokal in einer SQLite Datenbank gespeichert.
            Für Produktionseinsatz empfiehlt sich PostgreSQL.
          </p>
          <div className="flex gap-3">
            <button className="btn-secondary">Daten exportieren (JSON)</button>
            <button className="btn-secondary">Datenbank-Pfad anzeigen</button>
          </div>
        </div>
      </div>
    </div>
  );
}
