// app/products/page.tsx
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function ProductsPage() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: {
      category: true,
      stockEntries: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
  });

  // Group by category
  const grouped: Record<string, typeof products> = {};
  for (const p of products) {
    const cat = p.category.name;
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(p);
  }

  return (
    <div className="animate-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-white">Produkte</h1>
          <p className="text-gray-500 text-sm mt-1">{products.length} Artikel verwaltet</p>
        </div>
        <Link href="/products/new" className="btn-primary">
          + Produkt hinzufügen
        </Link>
      </div>

      {Object.entries(grouped).map(([catName, items]) => {
        const catIcon = items[0].category.icon;
        const catColor = items[0].category.color;
        return (
          <div key={catName} className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <span>{catIcon}</span>
              <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
                {catName}
              </h2>
              <span className="text-xs text-gray-600 ml-1">({items.length})</span>
            </div>
            <div className="card p-0 overflow-hidden">
              <table className="data-table">
                <thead>
                  <tr className="px-6">
                    <th className="pl-6 py-3">Produkt</th>
                    <th>Einheit</th>
                    <th>Mindestbestand</th>
                    <th>Letzter Bestand</th>
                    <th>EK-Preis</th>
                    <th>Lieferant</th>
                    <th className="pr-6"></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((p) => {
                    const lastQty = p.stockEntries[0]?.quantity ?? null;
                    const isLow = lastQty !== null && lastQty < p.minStock;
                    return (
                      <tr key={p.id}>
                        <td className="pl-6">
                          <div>
                            <p className="text-white font-medium">{p.name}</p>
                            {p.brand && <p className="text-xs text-gray-600">{p.brand}</p>}
                          </div>
                        </td>
                        <td>
                          <span className="text-gray-400 text-xs">
                            {p.unit}
                            {p.bottleVolumeMl ? ` · ${p.bottleVolumeMl}ml` : ""}
                          </span>
                        </td>
                        <td className="font-mono text-gray-400">{p.minStock}</td>
                        <td>
                          {lastQty !== null ? (
                            <span
                              className={`font-mono font-medium ${
                                isLow ? "text-red-400" : "text-emerald-400"
                              }`}
                            >
                              {lastQty}
                            </span>
                          ) : (
                            <span className="text-gray-600 text-xs">Noch nicht erfasst</span>
                          )}
                        </td>
                        <td className="font-mono text-gray-400 text-xs">
                          {p.costPrice ? `€ ${p.costPrice.toFixed(2)}` : "—"}
                        </td>
                        <td className="text-gray-500 text-xs">{p.supplier ?? "—"}</td>
                        <td className="pr-6">
                          <Link
                            href={`/products/${p.id}`}
                            className="text-sky-400 hover:text-sky-300 text-xs"
                          >
                            Bearbeiten →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}
