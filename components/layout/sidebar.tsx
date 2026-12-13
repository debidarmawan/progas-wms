"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { navIconMap } from "@/components/ui/icons";
import { comingSoonModules, visibleNavigation, type NavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils/cn";

const SIDEBAR_STORAGE_KEY = "progas:sidebar-collapsed";
const SIDEBAR_EVENT = "progas:sidebar-collapsed-change";

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function groupHasActiveChild(pathname: string, item: NavItem) {
  return item.children?.some((child) => isActive(pathname, child.href)) ?? false;
}

// shortcut: localStorage makes the first paint expanded; switch to a cookie if the server
// ever needs to render the collapsed rail.
function subscribeSidebar(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(SIDEBAR_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(SIDEBAR_EVENT, onStoreChange);
  };
}

function getCollapsedSnapshot() {
  return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
}

function getCollapsedServerSnapshot() {
  return false;
}

function RailTooltip({ label }: { label: string }) {
  return (
    <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 hidden -translate-y-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 lg:block">
      {label}
    </span>
  );
}

function Chevron({ open, className }: { open: boolean; className?: string }) {
  return (
    <svg
      className={cn(
        "h-4 w-4 shrink-0 transition-transform duration-200",
        open && "rotate-180",
        className,
      )}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function ChildLink({
  child,
  pathname,
  onNavigate,
}: {
  child: NavItem;
  pathname: string;
  onNavigate: () => void;
}) {
  const active = isActive(pathname, child.href);
  return (
    <Link
      href={child.href}
      onClick={onNavigate}
      className={cn(
        "block rounded-lg px-3 py-2 text-xs font-medium transition-colors",
        active
          ? "bg-indigo-700 text-white shadow-sm shadow-indigo-700/15"
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-800",
      )}
    >
      {child.label}
    </Link>
  );
}

function NavDropdown({
  item,
  pathname,
  collapsed,
  onExpand,
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  collapsed: boolean;
  onExpand: () => void;
  onNavigate: () => void;
}) {
  const childActive = groupHasActiveChild(pathname, item);
  // Sections are folded by default (state is not persisted), so every fresh page load
  // starts compact and only the section holding the current route is revealed.
  const [toggle, setToggle] = useState<{ pathname: string; open: boolean } | null>(
    null,
  );
  const open = toggle?.pathname === pathname ? toggle.open : childActive;
  const Icon = item.icon ? navIconMap[item.icon] : null;

  const fullNav = (
    <div>
      <button
        type="button"
        onClick={() => setToggle({ pathname, open: !open })}
        aria-expanded={open}
        className={cn(
          "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
          childActive
            ? "bg-indigo-50 text-indigo-900"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
        )}
      >
        {Icon ? (
          <Icon
            className={cn(
              "shrink-0",
              childActive
                ? "text-indigo-600"
                : "text-slate-400 group-hover:text-indigo-600",
            )}
          />
        ) : null}
        <span className="flex-1 text-left">{item.label}</span>
        <Chevron
          open={open}
          className={childActive ? "text-indigo-500" : "text-slate-400"}
        />
      </button>

      <div
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows] duration-200 ease-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <div className="ml-9 mt-1 space-y-0.5 border-l border-slate-200 pl-3 pb-1">
            {item.children?.map((child) => (
              <ChildLink
                key={child.href}
                child={child}
                pathname={pathname}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  if (!collapsed) return fullNav;

  return (
    <>
      <div className="group relative hidden lg:block">
        <button
          type="button"
          aria-label={`${item.label} (buka daftar)`}
          aria-haspopup="true"
          onClick={onExpand}
          className={cn(
            "flex w-full justify-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
            childActive
              ? "bg-indigo-50 text-indigo-900"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
          )}
        >
          {Icon ? (
            <Icon
              className={cn(
                "shrink-0",
                childActive
                  ? "text-indigo-600"
                  : "text-slate-400 group-hover:text-indigo-600",
              )}
            />
          ) : (
            <span className="text-xs font-semibold">{item.label.charAt(0)}</span>
          )}
        </button>

        <div className="absolute left-full top-0 z-50 hidden pl-2 group-hover:block group-focus-within:block">
          <div className="w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
            <p className="px-3 pb-1 pt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {item.label}
            </p>
            <div className="space-y-0.5">
              {item.children?.map((child) => (
                <ChildLink
                  key={child.href}
                  child={child}
                  pathname={pathname}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="lg:hidden">{fullNav}</div>
    </>
  );
}

function NavLink({
  item,
  pathname,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  collapsed: boolean;
  onNavigate: () => void;
}) {
  const active = isActive(pathname, item.href);
  const Icon = item.icon ? navIconMap[item.icon] : null;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-label={collapsed ? item.label : undefined}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
        collapsed && "lg:justify-center",
        active
          ? "bg-indigo-700 text-white shadow-md shadow-indigo-700/20"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
      )}
    >
      {Icon ? (
        <Icon
          className={cn(
            "shrink-0",
            active ? "text-white" : "text-slate-400 group-hover:text-indigo-600",
          )}
        />
      ) : null}
      <span className={cn(collapsed && "lg:hidden")}>{item.label}</span>
      {collapsed ? <RailTooltip label={item.label} /> : null}
    </Link>
  );
}

function CollapseIcon({ collapsed }: { collapsed: boolean }) {
  return (
    <svg
      className={cn(
        "h-4 w-4 transition-transform duration-200",
        collapsed && "rotate-180",
      )}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  );
}

export function Sidebar({
  permissions,
  mobileOpen,
  onNavigate,
}: {
  permissions: string[];
  mobileOpen: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    getCollapsedSnapshot,
    getCollapsedServerSnapshot,
  );
  const navigation = visibleNavigation(permissions);

  function updateCollapsed(next: boolean) {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
    window.dispatchEvent(new Event(SIDEBAR_EVENT));
  }

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex h-dvh w-[17.5rem] shrink-0 flex-col overflow-visible border-r border-slate-200/80 bg-white/90 shadow-2xl backdrop-blur-xl transition-[width,transform] duration-200 lg:static lg:z-auto lg:h-auto lg:translate-x-0 lg:shadow-none print:hidden",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
        collapsed ? "lg:w-20" : "lg:w-[17.5rem]",
      )}
    >
      <div className={cn("py-6", collapsed ? "px-2" : "px-5")}>
        <div className={cn("flex items-center gap-3", collapsed && "lg:flex-col lg:gap-2")}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-rose-700 text-sm font-bold text-white shadow-lg shadow-indigo-700/20">
            P
          </div>
          <div
            className={cn(
              "transition-all duration-200",
              collapsed && "lg:w-0 lg:overflow-hidden lg:opacity-0",
            )}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Progas
            </p>
            <h1 className="text-base font-semibold leading-tight text-slate-900">
              WMS Gas
            </h1>
          </div>
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Tutup menu"
            className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-indigo-200 hover:text-indigo-600 lg:hidden"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => updateCollapsed(!collapsed)}
            title={collapsed ? "Lebarkan sidebar" : "Ciutkan sidebar"}
            aria-label={collapsed ? "Lebarkan sidebar" : "Ciutkan sidebar"}
            aria-expanded={!collapsed}
            className={cn(
              "hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-indigo-200 hover:text-indigo-600 lg:flex",
              collapsed ? null : "lg:ml-auto",
            )}
          >
            <CollapseIcon collapsed={collapsed} />
          </button>
        </div>
      </div>

      <nav
        className={cn(
          "flex-1 space-y-1 overflow-y-auto pb-4",
          collapsed && "lg:overflow-visible",
          collapsed ? "px-2" : "px-3",
        )}
      >
        {navigation.map((item) =>
          item.children && item.children.length > 0 ? (
            <NavDropdown
              key={item.label}
              item={item}
              pathname={pathname}
              collapsed={collapsed}
              onExpand={() => updateCollapsed(false)}
              onNavigate={onNavigate}
            />
          ) : (
            <NavLink
              key={item.href}
              item={item}
              pathname={pathname}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ),
        )}
      </nav>

      <div
        className={cn(
          "m-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/80 p-4",
          collapsed && "lg:hidden",
        )}
      >
        <p className="text-xs font-semibold text-slate-500">Segera hadir</p>
        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-400">
          {comingSoonModules.slice(0, 3).map((item) => (
            <li key={item}>{item}</li>
          ))}
          <li className="text-slate-300">
            +{comingSoonModules.length - 3} modul lainnya
          </li>
        </ul>
      </div>
    </aside>
  );
}

