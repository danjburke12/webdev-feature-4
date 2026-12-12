import { useState } from "react";
import { NavLink, Outlet } from "react-router";
import { RefreshCw, User } from "lucide-react";
import { getCurrentUser } from "../Common/Services/Auth/AuthService";
import { cn } from "@/lib/utils";
import Logo from "./Logo";

const navLinkClass = ({ isActive }) =>
  cn(
    "rounded-xl border-2 border-foreground px-3.5 py-1.5 text-sm font-bold tracking-wider uppercase shadow-[3px_3px_0_var(--foreground)] transition-[translate,box-shadow] duration-100 outline-none hover:-translate-x-px hover:-translate-y-px hover:shadow-[4px_4px_0_var(--foreground)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:ring-4 focus-visible:ring-ring",
    isActive
      ? "bg-accent text-accent-foreground"
      : "bg-card text-card-foreground"
  );

const Layout = () => {
  // a page can put a Refresh button in the nav: { run, busy }, or null for none
  const [refresh, setRefresh] = useState(null);
  const user = getCurrentUser();
  const displayName = user?.get("firstName") || user?.get("email") || "Account";
  // every page uses the full window width with the same side margins
  return (
    <div className="flex min-h-svh w-full flex-col gap-4 px-4 pb-6 sm:px-6">
      {/* Floating nav: a pill that stays near the top while the page scrolls
          under it. The wrapper ignores clicks so only the pill is interactive. */}
      <header className="pointer-events-none sticky top-0 z-30 flex items-start justify-between gap-3 pt-4">
        <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-start gap-x-4 gap-y-2 rounded-2xl border-2 border-foreground bg-card px-3 py-2 text-card-foreground shadow-[4px_4px_0_var(--foreground)]">
          <NavLink to="/home" aria-label="Life Hub home" className="rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-ring">
            <Logo className="size-10" />
          </NavLink>
          <nav className="flex flex-wrap gap-2">
            <NavLink to="/home" className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/locations" className={navLinkClass}>
              Locations
            </NavLink>
            <NavLink to="/games" className={navLinkClass}>
              Games
            </NavLink>
            <NavLink to="/settings" className={navLinkClass}>
              Settings
            </NavLink>
          </nav>
        </div>
        <div className="pointer-events-none mt-2 flex shrink-0 items-start gap-3">
        {refresh && (
          <button
            type="button"
            onClick={refresh.run}
            disabled={refresh.busy}
            className="pointer-events-auto flex shrink-0 items-center gap-2 rounded-2xl border-2 border-foreground bg-card px-4 py-3 text-sm font-bold tracking-wider text-card-foreground uppercase shadow-[4px_4px_0_var(--foreground)] transition-[translate,box-shadow] duration-100 outline-none hover:-translate-x-px hover:-translate-y-px hover:shadow-[5px_5px_0_var(--foreground)] focus-visible:ring-4 focus-visible:ring-ring active:translate-x-[3px] active:translate-y-[3px] active:shadow-none disabled:cursor-wait disabled:opacity-70"
          >
            <RefreshCw aria-hidden="true" className={cn("size-4", refresh.busy && "animate-spin")} />
            {refresh.busy ? "Refreshing..." : "Refresh"}
          </button>
        )}
          {/* floating account chip: first name and a person icon, opens Settings */}
          <NavLink
            to="/settings"
            aria-label={`${displayName}, account settings`}
            className="pointer-events-auto flex max-w-40 items-center gap-2 rounded-2xl border-2 border-foreground bg-card px-4 py-3 text-sm font-bold text-card-foreground shadow-[4px_4px_0_var(--foreground)] transition-[translate,box-shadow] duration-100 outline-none hover:-translate-x-px hover:-translate-y-px hover:shadow-[5px_5px_0_var(--foreground)] focus-visible:ring-4 focus-visible:ring-ring active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
          >
            <span className="truncate">{displayName}</span>
            <User aria-hidden="true" className="size-4 shrink-0" />
          </NavLink>
        </div>
      </header>
      <main className="flex flex-col gap-8 pb-10">
        <Outlet context={{ setRefresh }} />
      </main>
    </div>
  );
};
export default Layout;
