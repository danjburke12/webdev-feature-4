import { NavLink, Outlet } from "react-router";
import { cn } from "@/lib/utils";
import Logo from "./Logo";

const navLinkClass = ({ isActive }) =>
  cn(
    "rounded-md border-2 border-foreground px-3 py-1.5 text-sm font-bold tracking-wider uppercase shadow-[3px_3px_0_var(--foreground)] transition-[translate,box-shadow] duration-100 outline-none hover:-translate-x-px hover:-translate-y-px hover:shadow-[4px_4px_0_var(--foreground)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:ring-4 focus-visible:ring-ring",
    isActive
      ? "bg-accent text-accent-foreground"
      : "bg-card text-card-foreground"
  );

const Layout = () => {
  // every page uses the full window width with the same side margins
  return (
    <div className="flex min-h-svh w-full flex-col gap-4 px-4 pb-6 sm:px-6">
      {/* Floating nav: stays at the top while the page scrolls underneath. The
          blurred backdrop is a separate layer that fades out at its bottom edge. */}
      <header className="sticky top-0 z-30 -mx-4 flex flex-wrap items-center justify-between gap-4 px-4 pt-6 pb-6 sm:-mx-6 sm:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -bottom-4 -z-10 bg-background/70 backdrop-blur-md [mask-image:linear-gradient(to_bottom,black_65%,transparent)]"
        />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <NavLink to="/home" aria-label="Life Hub home" className="rounded-md outline-none focus-visible:ring-4 focus-visible:ring-ring">
          <Logo className="size-10" />
        </NavLink>
        <nav className="flex flex-wrap gap-3">
          <NavLink to="/home" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/locations" className={navLinkClass}>
            Locations
          </NavLink>
          <NavLink to="/settings" className={navLinkClass}>
            Settings
          </NavLink>
        </nav>
        </div>
      </header>
      <main className="flex flex-col gap-8 pb-10">
        <Outlet />
      </main>
    </div>
  );
};
export default Layout;
