// app/reports/page.tsx
import { prisma } from "@/lib/prisma";

export default async function ReportsPage() {
  const inventories = await prisma.inventory.findMany({
    where: { status: "completed" },
    orderBy: { createdAt: "desc" },
    include: {
      entries: {
        include: { product: { include: { category: true } } },
      },
    },
  });

  if (inventories.length === 0) {
    return (
      <div className="animate-in">
        <h1 className="text-2xl font-semibold text-white mb-2">Berichte</h1>
        <p className="text-gray-500 text-sm mb-8">Statistiken und Auswertungen</p>
        <div className="card text-center py-16">
          <p className="text-4xl mb-4">📊</p>
          <p className="text-white font-medium mb-2">Noch keine abgeschlossenen Inventuren</p>
          <p className="text-gray-500 text-sm">
            Schließe mindestens eine Inventur ab, um Berichte zu sehen.
          </p>
        </div>
      </div>
    );
  }

  // Calculate stats from latest inventory
  const latest = inventories[0];
  const totalValue = latest.entries.reduce(
    (sum, e) => sum + e.quantity * (e.product.costPrice ?? 0),
    0
  );

  // Category breakdown
  const catBreakdown: Record<string, { count: number; value: number; icon: string }> = {};
  for (const e of latest.entries) {
    const cat = e.product.category.name;
    const icon = e.product.category.icon;
    if (!catBreakdown[cat]) catBreakdown[cat] = { count: 0, value: 0, icon };
    catBreakdown[cat].count += e.quantity;
    catBreakdown[cat].value += e.quantity * (e.product.costPrice ?? 0);
  }

  // Inventory trend
  const trend = inventories.slice(0, 6).reverse().map((inv) => ({
    name: inv.name,
    date: new Date(inv.date).toLocaleDateString("de-AT", { day: "2-digit", month: "2-digit" }),
    value: inv.entries.reduce((sum, e) => sum + e.quantity * (e.product.costPrice ?? 0), 0),
    itemCount: inv.entries.length,
  }));

  const maxVal = Math.max(...trend.map((t) => t.value));

  return (
    <div className="animate-in">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">Berichte</h1>
        <p className="text-gray-500 text-sm mt-1">
          Basierend auf {inventories.length} abgeschlossener Inventur
          {inventories.length !== 1 ? "en" : ""}
        </p>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="stat-card">
          <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">
            Lagerbestandswert (aktuell)
          </p>
          <p className="text-3xl font-bold text-white mt-1">
            € {totalValue.toFixed(0)}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            letzte Inventur: {new Date(latest.date).toLocaleDateString("de-AT")}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">
            Erfasste Artikel
          </p>
          <p className="text-3xl font-bold text-sky-400 mt-1">{latest.entries.length}</p>
          <p className="text-xs text-gray-500 mt-1">in letzter Inventur</p>
        </div>
        <div className="stat-card">
          <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">
            Ø Artikelwert
          </p>
          <p className="text-3xl font-bold text-emerald-400 mt-1">
            € {(totalValue / (latest.entries.length || 1)).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="card">
          <h2 className="text-sm font-semibold text-white mb-5">🗂️ Bestand nach Kategorie</h2>
          <div className="flex flex-col gap-3">
            {Object.entries(catBreakdown)
              .sort(([, a], [, b]) => b.value - a.value)
              .map(([cat, data]) => {
                const pct = totalValue > 0 ? (data.value / totalValue) * 100 : 0;
                return (
                  <div key={cat}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-gray-300">
                        {data.icon} {cat}
                      </span>
                      <span className="text-white font-mono">
                        € {data.value.toFixed(2)}
                        <span className="text-gray-500 text-xs ml-2">
                          ({pct.toFixed(0)}%)
                        </span>
                      </span>
                    </div>
                    <div className="fill-bar">
                      <div
                        className="fill-bar-inner bg-sky-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Trend Chart (simple bars) */}
        <div className="card">
          <h2 className="text-sm font-semibold text-white mb-5">📈 Inventurwert-Verlauf</h2>
          {trend.length < 2 ? (
            <p className="text-gray-500 text-sm">Mindestens 2 Inventuren für Trend benötigt.</p>
          ) : (
            <div className="flex items-end gap-3 h-40">
              {trend.map((t) => {
                const heightPct = maxVal > 0 ? (t.value / maxVal) * 100 : 0;
                return (
                  <div key={t.name} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs text-gray-500 font-mono">
                      €{(t.value / 1000).toFixed(1)}k
                    </span>
                    <div
                      className="w-full bg-sky-600/80 rounded-t transition-all"
                      style={{ height: `${heightPct}%`, minHeight: "4px" }}
                    />
                    <span className="text-xs text-gray-600">{t.date}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Latest inventory details */}
      <div className="card mt-6">
        <h2 className="text-sm font-semibold text-white mb-4">
          📋 Letzte Inventur: {latest.name}
        </h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Produkt</th>
              <th>Kategorie</th>
              <th>Menge</th>
              <th>EK-Preis</th>
              <th>Gesamtwert</th>
              <th>Füllstand</th>
            </tr>
          </thead>
          <tbody>
            {latest.entries
              .sort((a, b) => b.quantity * (b.product.costPrice ?? 0) - a.quantity * (a.product.costPrice ?? 0))
              .map((e) => (
                <tr key={e.id}>
                  <td className="text-white font-medium">{e.product.name}</td>
                  <td className="text-gray-500 text-xs">
                    {e.product.category.icon} {e.product.category.name}
                  </td>
                  <td className="font-mono">{e.quantity}</td>
                  <td className="font-mono text-gray-400 text-xs">
                    {e.product.costPrice ? `€ ${e.product.costPrice.toFixed(2)}` : "—"}
                  </td>
                  <td className="font-mono text-white">
                    € {(e.quantity * (e.product.costPrice ?? 0)).toFixed(2)}
                  </td>
                  <td>
                    {e.fillLevel !== null ? (
                      <div className="flex items-center gap-2">
                        <div className="fill-bar w-16">
                          <div
                            className={`fill-bar-inner ${
                              e.fillLevel > 0.6 ? "bg-emerald-500" :
                              e.fillLevel > 0.25 ? "bg-amber-500" : "bg-red-500"
                            }`}
                            style={{ width: `${Math.round(e.fillLevel * 100)}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-400">
                          {Math.round(e.fillLevel * 100)}%
                        </span>
                      </div>
                    ) : (
                      <span className="text-gray-700 text-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
