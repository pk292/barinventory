// app/inventory/new/page.tsx
"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Product {
  id: string;
  name: string;
  brand: string | null;
  unit: string;
  bottleVolumeMl: number | null;
  minStock: number;
  category: { name: string; icon: string; color: string };
}

interface EntryRow {
  productId: string;
  quantity: string;
  fillLevel: string;
  notes: string;
}

export default function NewInventoryPage() {
  const router = useRouter();
  const [step, setStep] = useState<"info" | "counting">("info");
  const [invName, setInvName] = useState(`Inventur ${new Date().toLocaleDateString("de-AT")}`);
  const [invNotes, setInvNotes] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [entries, setEntries] = useState<Record<string, EntryRow>>({});
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("Alle");

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => {
        setProducts(data);
        // Initialize entries
        const init: Record<string, EntryRow> = {};
        data.forEach((p: Product) => {
          init[p.id] = { productId: p.id, quantity: "", fillLevel: "", notes: "" };
        });
        setEntries(init);
      });
  }, []);

  const categories = ["Alle", ...Array.from(new Set(products.map((p) => p.category.name)))];

  const filtered = products.filter((p) => {
    const matchCat = filterCat === "Alle" || p.category.name === filterCat;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.brand ?? "").toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const filled = Object.values(entries).filter((e) => e.quantity !== "").length;

  async function handleSave(status: "draft" | "completed") {
    setSaving(true);
    const res = await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: invName,
        notes: invNotes,
        status,
        entries: Object.values(entries)
          .filter((e) => e.quantity !== "")
          .map((e) => ({
            ...e,
            quantity: parseFloat(e.quantity),
            fillLevel: e.fillLevel ? parseFloat(e.fillLevel) / 100 : null,
          })),
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (data.id) router.push(`/inventory/${data.id}`);
  }

  if (step === "info") {
    return (
      <div className="animate-in max-w-xl">
        <h1 className="text-2xl font-semibold text-white mb-2">Neue Inventur</h1>
        <p className="text-gray-500 text-sm mb-8">Gib der Inventur einen Namen und starte die Zählung.</p>

        <div className="card flex flex-col gap-4">
          <div>
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider block mb-2">
              Name der Inventur
            </label>
            <input
              className="input"
              value={invName}
              onChange={(e) => setInvName(e.target.value)}
              placeholder="z.B. Monatsabschluss März 2026"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider block mb-2">
              Notizen (optional)
            </label>
            <textarea
              className="input resize-none"
              rows={3}
              value={invNotes}
              onChange={(e) => setInvNotes(e.target.value)}
              placeholder="z.B. Nach Feiertagswochenende..."
            />
          </div>
          <button
            className="btn-primary mt-2"
            onClick={() => setStep("counting")}
            disabled={!invName.trim()}
          >
            Zählung starten →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-white">{invName}</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {filled} von {products.length} Artikeln erfasst
          </p>
        </div>
        <div className="flex gap-3">
          <button
            className="btn-secondary"
            onClick={() => handleSave("draft")}
            disabled={saving}
          >
            Als Entwurf speichern
          </button>
          <button
            className="btn-primary"
            onClick={() => handleSave("completed")}
            disabled={saving || filled === 0}
          >
            {saving ? "Speichern..." : "Inventur abschließen ✓"}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-5">
        <input
          className="input max-w-xs"
          placeholder="Produkt suchen..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex gap-2 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterCat === cat
                  ? "bg-sky-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:text-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="card p-0 overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th className="pl-6 py-3">Produkt</th>
              <th>Kategorie</th>
              <th>Einheit</th>
              <th>Anzahl / Menge</th>
              <th>Füllstand % (optional)</th>
              <th className="pr-6">Notiz</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const entry = entries[p.id];
              return (
                <tr key={p.id} className={entry?.quantity !== "" ? "bg-emerald-950/10" : ""}>
                  <td className="pl-6">
                    <p className="text-white font-medium">{p.name}</p>
                    {p.brand && <p className="text-xs text-gray-600">{p.brand}</p>}
                  </td>
                  <td>
                    <span className="text-sm">{p.category.icon} {p.category.name}</span>
                  </td>
                  <td className="text-gray-500 text-xs">
                    {p.unit}{p.bottleVolumeMl ? ` (${p.bottleVolumeMl}ml)` : ""}
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      className="input w-24"
                      placeholder="0"
                      value={entry?.quantity ?? ""}
                      onChange={(e) =>
                        setEntries((prev) => ({
                          ...prev,
                          [p.id]: { ...prev[p.id], quantity: e.target.value },
                        }))
                      }
                    />
                  </td>
                  <td>
                    {p.bottleVolumeMl ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="5"
                          className="input w-20"
                          placeholder="—"
                          value={entry?.fillLevel ?? ""}
                          onChange={(e) =>
                            setEntries((prev) => ({
                              ...prev,
                              [p.id]: { ...prev[p.id], fillLevel: e.target.value },
                            }))
                          }
                        />
                        <span className="text-gray-600 text-xs">%</span>
                      </div>
                    ) : (
                      <span className="text-gray-700 text-xs">N/A</span>
                    )}
                  </td>
                  <td className="pr-6">
                    <input
                      className="input w-32"
                      placeholder="—"
                      value={entry?.notes ?? ""}
                      onChange={(e) =>
                        setEntries((prev) => ({
                          ...prev,
                          [p.id]: { ...prev[p.id], notes: e.target.value },
                        }))
                      }
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
