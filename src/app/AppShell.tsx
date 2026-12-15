import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Circle, Moon, Sun } from "lucide-react";
import { Wordmark } from "../components/Nav";
import { useTheme } from "../theme";

export function AppShell() {
  const { theme, toggle } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  const navItems = [
    { to: "/app", label: "Start" },
    { to: "/app/create", label: "Create a Circle" },
    { to: "/pricing", label: "Pricing" },
    { to: "/account", label: "Account" },
  ];

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/88 backdrop-blur-md">
        <div className="shell flex h-16 items-center justify-between gap-4 md:h-[4.5rem]">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-ink/40"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </button>
          <Link to="/" className="text-ink" aria-label="DropCircle — home">
            <Wordmark />
          </Link>
          <nav aria-label="App" className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-2 font-display text-[0.875rem] font-medium tracking-[-0.01em] transition-all ${
                    isActive ? "bg-ink text-paper" : "text-ink/60 hover:bg-ink/8 hover:text-ink"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggle}
              aria-pressed={theme === "dark"}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              className="theme-toggle inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-ink/40"
            >
              {theme === "dark" ? <Sun aria-hidden="true" className="h-4 w-4" /> : <Moon aria-hidden="true" className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink md:hidden"
            >
              <Circle aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav aria-label="App mobile" className="shell menu-in border-t border-ink/10 py-3 md:hidden">
            <div className="flex flex-col">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-ink/10 py-3.5 font-display text-lg font-medium text-ink last:border-b-0"
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="shell border-t border-ink/10 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Wordmark className="text-ink/70" />
          <nav aria-label="Legal" className="flex flex-wrap gap-5">
            <Link to="/legal/privacy" className="link-quiet font-display text-sm">Privacy</Link>
            <Link to="/legal/terms" className="link-quiet font-display text-sm">Terms</Link>
            <Link to="/pricing" className="link-quiet font-display text-sm">Pricing</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return <div className="shell page-in py-10 md:py-14">{children}</div>;
}

export function StatusPill({ tone, children }: { tone: "lime" | "ink" | "muted"; children: ReactNode }) {
  const classes =
    tone === "lime"
      ? "bg-lime text-lime-ink"
      : tone === "ink"
        ? "bg-ink text-paper"
        : "bg-ink/8 text-ink/70";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-display text-[0.75rem] font-medium ${classes}`}>
      {children}
    </span>
  );
}

interface NoticeProps {
  tone: "error" | "success" | "info";
  message: string;
  onRetry?: () => void;
  onClose?: () => void;
}

export function Notice({ tone, message, onRetry, onClose }: NoticeProps) {
  if (!message) return null;
  const styles =
    tone === "error"
      ? "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-200"
      : tone === "success"
        ? "border-lime/60 bg-lime/15 text-ink"
        : "border-blue/40 bg-blue/10 text-ink";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`notice-in flex items-start justify-between gap-3 rounded-[10px] border px-4 py-3 text-[0.9375rem] ${styles}`}>
      <p>{message}</p>
      <div className="flex shrink-0 items-center gap-2">
        {onRetry && (
          <button type="button" onClick={onRetry} className="font-display text-sm font-semibold underline underline-offset-4">
            Retry
          </button>
        )}
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Dismiss" className="font-display text-sm font-semibold">
            ×
          </button>
        )}
      </div>
    </div>
  );
}

export function FieldLabel({ htmlFor, children, hint }: { htmlFor: string; children: ReactNode; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className="block">
      <span className="font-display text-[0.8125rem] font-semibold tracking-[-0.01em] text-ink">{children}</span>
      {hint && <span className="mt-0.5 block text-[0.875rem] leading-snug text-ink/55">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full rounded-[10px] border border-ink/15 bg-screen px-3.5 py-3 font-display text-[0.9375rem] text-ink shadow-[inset_0_1px_2px_rgba(16,24,39,0.04)] placeholder:text-ink/35 outline-none transition-all focus:border-blue focus:ring-4 focus:ring-blue/20";

export function AppForm({ onSubmit, children }: { onSubmit: (event: FormEvent) => void; children: ReactNode }) {
  return <form onSubmit={onSubmit}>{children}</form>;
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "Yes, do it",
  cancelLabel = "Cancel",
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div className="dialog-backdrop fixed inset-0 z-[70] flex items-end justify-center bg-night/60 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="screen dialog-in w-full max-w-md p-6">
        <h2 className="display-3 text-ink">{title}</h2>
        <p className="mt-2 text-ink/70">{body}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={onConfirm} className="btn btn-primary">
            {confirmLabel}
          </button>
          <button type="button" onClick={onCancel} className="btn btn-ghost">
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
