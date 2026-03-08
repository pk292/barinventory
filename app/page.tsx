// app/page.tsx
import { prisma } from "@/lib/prisma";

async function getDashboardData() {
  const [productCount, inventoryCount, lowStockProducts, recentInventory] =
    await Promise.all([
      prisma.product.count({ where: { isActive: true } }),
      prisma.inventory.count(),
      prisma.product.findMany({
        where: { isActive: true },
        include: {
          stockEntries: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
          category: true,
        },
      }),
      prisma.inventory.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          entries: true,
        },
      }),
    ]);

  // Calculate low stock
  const lowStock = lowStockProducts.filter((p) => {
    const lastEntry = p.stockEntries[0];
    return lastEntry ? lastEntry.quantity < p.minStock : p.minStock > 0;
  });

  return { productCount, inventoryCount, lowStock, recentInventory };
}

export default async function Dashboard() {
  const { productCount, inventoryCount, lowStock, recentInventory } =
    await getDashboardData();

  const stats = [
    { label: "Produkte aktiv", value: productCount, icon: "🍶", color: "text-sky-400" },
    { label: "Inventuren gesamt", value: inventoryCount, icon: "📦", color: "text-emerald-400" },
    { label: "Artikel unter Mindestbestand", value: lowStock.length, icon: "⚠️", color: "text-amber-400" },
  ];

  return (
    <div className="animate-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          {new Date().toLocaleDateString("de-AT", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">{s.label}</p>
            <p className={`text-3xl font-bold ${s.color} mt-1`}>{s.value}</p>
            <p className="text-2xl mt-2">{s.icon}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Low Stock */}
        <div className="card">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <span className="text-amber-400">⚠️</span> Mindestbestand unterschritten
          </h2>
          {lowStock.length === 0 ? (
            <p className="text-gray-500 text-sm">✅ Alle Bestände im grünen Bereich</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Produkt</th>
                  <th>Bestand</th>
                  <th>Minimum</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.slice(0, 8).map((p) => (
                  <tr key={p.id}>
                    <td>
                      <span className="text-white font-medium">{p.name}</span>
                      <span className="text-gray-600 text-xs ml-2">{p.category.icon}</span>
                    </td>
                    <td className="text-red-400 font-mono">
                      {p.stockEntries[0]?.quantity ?? 0}
                    </td>
                    <td className="text-gray-500 font-mono">{p.minStock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Recent Inventories */}
        <div className="card">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <span>📋</span> Letzte Inventuren
          </h2>
          {recentInventory.length === 0 ? (
            <p className="text-gray-500 text-sm">Noch keine Inventuren angelegt.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {recentInventory.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between py-2 border-b border-gray-800/50 last:border-0"
                >
                  <div>
                    <p className="text-sm text-white font-medium">{inv.name}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(inv.date).toLocaleDateString("de-AT")} ·{" "}
                      {inv.entries.length} Einträge
                    </p>
                  </div>
                  <span
                    className={`badge ${
                      inv.status === "completed"
                        ? "bg-emerald-900/50 text-emerald-400"
                        : "bg-sky-900/50 text-sky-400"
                    }`}
                  >
                    {inv.status === "completed" ? "Abgeschlossen" : "Entwurf"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
