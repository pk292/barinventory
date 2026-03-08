// components/Sidebar.tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/",            label: "Dashboard",   icon: "⬛" },
  { href: "/inventory",  label: "Inventur",     icon: "📦" },
  { href: "/products",   label: "Produkte",     icon: "🍶" },
  { href: "/scan",       label: "Flaschen-Scan", icon: "📷" },
  { href: "/reports",    label: "Berichte",     icon: "📊" },
  { href: "/settings",   label: "Einstellungen",icon: "⚙️" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-gray-950 border-r border-gray-800 flex flex-col z-50">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-sky-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
            BI
          </div>
          <div>
            <p className="font-semibold text-white text-sm">BarInventory</p>
            <p className="text-xs text-gray-500">Hotel Bar System</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5">
        {nav.map((item) => {
          const isActive = item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActive
                  ? "bg-sky-600/20 text-sky-400 font-medium"
                  : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/60"
              }`}
            >
              <span className="text-base w-5 text-center">{item.icon}</span>
              {item.label}
              {item.href === "/scan" && (
                <span className="ml-auto text-xs bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded font-medium">
                  NEU
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-800">
        <p className="text-xs text-gray-600">v0.1.0 · Open Source</p>
      </div>
    </aside>
  );
}
