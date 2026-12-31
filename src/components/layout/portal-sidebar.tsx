"use client";

import Image from "next/image";
import Link from "next/link";
import * as React from "react";

interface NavItem {
  label: string;
  href: string;
  icon: string;
  active?: boolean;
}

interface NavSection {
  id: string;
  title: string;
  items: readonly NavItem[];
}

const PORTAL_NAV_SECTIONS: readonly NavSection[] = [
  {
    id: "home",
    title: "Home",
    items: [
      { label: "Dashboard", href: "/returns", icon: "/assets/figma/5f8f57e250dce15f.svg" },
      { label: "Account", href: "/returns", icon: "/assets/figma/0a7ab39628b187f8.svg" },
    ],
  },
  {
    id: "bill-management",
    title: "Bill management",
    items: [
      { label: "Generate Bill", href: "/returns", icon: "/assets/figma/96aa0c44f28a6bb3.svg" },
      { label: "Pay Bill", href: "/returns", icon: "/assets/figma/1c855c235953ccc4.svg" },
      { label: "Bill History", href: "/returns", icon: "/assets/figma/0cd255dcf3e500fe.svg" },
    ],
  },
  {
    id: "assessment",
    title: "Assessment",
    items: [
      { label: "My assessment", href: "/returns", icon: "/assets/figma/fe408e029df86b06.svg" },
      { label: "Objections", href: "/returns", icon: "/assets/figma/af052cab60f91e53.svg" },
    ],
  },
  {
    id: "services",
    title: "Services",
    items: [
      {
        label: "Returns Filing",
        href: "/returns",
        icon: "/assets/figma/1d55a40a39770543.svg",
        active: true,
      },
      { label: "Account Merging", href: "/returns", icon: "/assets/figma/e96f12fbc1586cb7.svg" },
      { label: "Validate ARR", href: "/returns", icon: "/assets/figma/c2c3a7d94b842f22.svg" },
      { label: "Requests", href: "/returns", icon: "/assets/figma/e31164a404297692.svg" },
    ],
  },
  {
    id: "tax-offices",
    title: "Tax offices",
    items: [
      {
        label: "List of Tax Offices",
        href: "/returns",
        icon: "/assets/figma/d34a703dbe1b9e36.svg",
      },
    ],
  },
];

export interface PortalSidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function PortalSidebar({
  collapsed = false,
  onToggleCollapse,
}: PortalSidebarProps) {
  const [openSections, setOpenSections] = React.useState<Record<string, boolean>>({
    home: true,
    "bill-management": true,
    assessment: true,
    services: true,
    "tax-offices": true,
  });

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside
      aria-label="Portal navigation"
      className={`hidden shrink-0 flex-col border-r border-border bg-surface-canvas lg:flex ${
        collapsed ? "w-[64px]" : "w-[256px]"
      } transition-[width]`}
    >
      <div className="flex h-[49px] shrink-0 items-center justify-between border-b border-border pl-4 pr-3">
        <Link href="/returns" className="flex items-center gap-2 rounded-[4px]">
          <span className="relative flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-[8px]">
            <Image
              src="/assets/figma/35a184dffe0fcd34.png"
              alt="eTax"
              width={24}
              height={24}
              priority
              className="h-6 w-6 object-cover"
            />
          </span>
          {!collapsed ? (
            <span className="text-[12px] font-medium leading-none tracking-[-0.0084em] text-text-secondary whitespace-nowrap">
              eTax
            </span>
          ) : null}
        </Link>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar navigation" : "Collapse sidebar navigation"}
          className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[4px] hover:bg-surface-muted"
        >
          <Image
            src="/assets/figma/fc751cb54a45580b.svg"
            alt=""
            aria-hidden="true"
            width={14}
            height={14}
            unoptimized
            className={`h-[14px] w-[14px] ${collapsed ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      <nav aria-label="Main menu" className="flex flex-1 flex-col overflow-y-auto pt-2 pb-4">
        {PORTAL_NAV_SECTIONS.map((section) => {
          const isOpen = openSections[section.id] ?? true;
          return (
            <div key={section.id} className="flex w-full flex-col">
              {!collapsed ? (
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleSection(section.id)}
                  className="flex h-8 w-full cursor-pointer items-end justify-between pb-2 pl-[18px] pr-3 pt-1 text-left"
                >
                  <span className="text-[12px] font-medium leading-none tracking-[-0.0084em] text-neutral-500">
                    {section.title}
                  </span>
                  <Image
                    src="/assets/figma/5f384c4d1d9bb05c.svg"
                    alt=""
                    aria-hidden="true"
                    width={14}
                    height={14}
                    unoptimized
                    className={`h-[14px] w-[14px] transition-transform ${
                      isOpen ? "" : "-rotate-90"
                    }`}
                  />
                </button>
              ) : null}

              {isOpen ? (
                <ul className="flex flex-col px-2">
                  {section.items.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        aria-current={item.active ? "page" : undefined}
                        title={collapsed ? item.label : undefined}
                        className={`flex h-10 items-center gap-2 rounded-[4px] px-2.5 py-2 text-[14px] font-medium leading-[1.15] tracking-[-0.0084em] transition-colors ${
                          item.active
                            ? "bg-chip-active-bg text-brand-900"
                            : "text-neutral-700 hover:bg-surface-muted"
                        }`}
                      >
                        <Image
                          src={item.icon}
                          alt=""
                          aria-hidden="true"
                          width={14}
                          height={14}
                          unoptimized
                          className="h-[14px] w-[14px] shrink-0"
                        />
                        {!collapsed ? <span className="truncate">{item.label}</span> : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
