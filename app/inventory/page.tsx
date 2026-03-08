// app/inventory/page.tsx
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function InventoryPage() {
  const inventories = await prisma.inventory.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      entries: {
        include: { product: true },
      },
    },
  });

  return (
    <div className="animate-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-white">Inventur</h1>
          <p className="text-gray-500 text-sm mt-1">Alle Lagerbestandserfassungen</p>
        </div>
        <Link href="/inventory/new" className="btn-primary">
          + Neue Inventur starten
        </Link>
      </div>

      {inventories.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-4xl mb-4">📦</p>
          <p className="text-white font-medium mb-2">Noch keine Inventuren</p>
          <p className="text-gray-500 text-sm mb-6">
            Starte deine erste Inventur um den Lagerbestand zu erfassen.
          </p>
          <Link href="/inventory/new" className="btn-primary inline-block">
            Erste Inventur starten
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {inventories.map((inv) => {
            const totalValue = inv.entries.reduce((sum, e) => {
              const price = e.product.costPrice ?? 0;
              return sum + e.quantity * price;
            }, 0);

            return (
              <Link
                key={inv.id}
                href={`/inventory/${inv.id}`}
                className="card flex items-center justify-between hover:border-gray-700 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${
                      inv.status === "completed"
                        ? "bg-emerald-900/50"
                        : "bg-sky-900/50"
                    }`}
                  >
                    {inv.status === "completed" ? "✅" : "📝"}
                  </div>
                  <div>
                    <p className="text-white font-medium">{inv.name}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(inv.date).toLocaleDateString("de-AT", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      · {inv.entries.length} Artikel erfasst
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Inventurwert</p>
                    <p className="text-white font-mono font-medium">
                      € {totalValue.toFixed(2)}
                    </p>
                  </div>
                  <span
                    className={`badge ${
                      inv.status === "completed"
                        ? "bg-emerald-900/50 text-emerald-400"
                        : "bg-sky-900/50 text-sky-400"
                    }`}
                  >
                    {inv.status === "completed" ? "Abgeschlossen" : "In Bearbeitung"}
                  </span>
                  <span className="text-gray-600">→</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
