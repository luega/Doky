import { Link, Outlet } from "@tanstack/react-router";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/archive", label: "Archive" },
  { to: "/chat", label: "Chat" },
  { to: "/body-map", label: "Body map" },
  { to: "/settings", label: "Settings" },
] as const;

export function Layout() {
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-4xl flex-wrap items-center gap-4 px-4 py-3">
          <span className="font-semibold text-teal-700">Doky</span>
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-sm text-slate-600 hover:text-slate-900"
              activeProps={{ className: "text-sm font-medium text-teal-700" }}
              activeOptions={{ exact: item.to === "/" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-6">
        <Outlet />
      </main>
      <footer className="mx-auto max-w-4xl px-4 pb-6 text-xs text-slate-500">
        Doky helps you understand your documents. It is not a medical device and does not provide
        diagnoses.
      </footer>
    </div>
  );
}
