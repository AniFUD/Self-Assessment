import Image from "next/image";
import Link from "next/link";

export interface TopBarProps {
  parentLabel?: string;
  parentHref?: string;
  currentLabel: string;
  userName?: string;
  hasUnreadNotifications?: boolean;
  hideBrandOnDesktop?: boolean;
}

export function TopBar({
  parentLabel = "Returns filing",
  parentHref = "/returns",
  currentLabel,
  userName = "Hassan",
  hasUnreadNotifications = true,
  hideBrandOnDesktop = false,
}: TopBarProps) {
  return (
    <header className="flex h-[49px] w-full shrink-0 items-center border-b border-border-subtle bg-surface">
      <div
        className={`flex h-12 shrink-0 items-center px-4 ${
          hideBrandOnDesktop ? "lg:hidden" : ""
        }`}
      >
        <Link
          href="/returns"
          className="flex items-center gap-2 rounded-[4px] focus-visible:outline-2"
        >
          <span className="relative flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-[8px]">
            {/* Official Figma Brand Logo (35a184dffe0fcd34.png) */}
            <Image
              src="/assets/figma/35a184dffe0fcd34.png"
              alt="eTax"
              width={24}
              height={24}
              priority
              className="h-6 w-6 object-cover"
            />
          </span>
          <span className="text-[12px] font-medium leading-none tracking-[-0.0084em] text-text-secondary whitespace-nowrap">
            eTax
          </span>
        </Link>
      </div>

      <div className="flex h-12 min-w-0 flex-1 items-center justify-between gap-2 px-4">
        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
          <ol className="flex items-center gap-1 truncate text-[12px] leading-[18px]">
            <li className="shrink-0">
              <Link
                href={parentHref}
                className="font-normal text-neutral-600 transition-colors hover:text-neutral-900"
              >
                {parentLabel}
              </Link>
            </li>
            <li aria-current="page" className="truncate font-medium text-neutral-900">
              <span aria-hidden="true">/ </span>
              {currentLabel}
            </li>
          </ol>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label={
              hasUnreadNotifications
                ? "Notifications (unread alerts)"
                : "Notifications"
            }
            className="relative flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-surface-subtle transition-colors hover:bg-surface-muted"
          >
            {/* Official Figma Notification Bell (28d2f37566bf280c.svg) */}
            <Image
              src="/assets/figma/28d2f37566bf280c.svg"
              alt=""
              aria-hidden="true"
              width={12}
              height={12}
              unoptimized
              className="h-3 w-3"
            />
            {hasUnreadNotifications ? (
              <Image
                src="/assets/figma/8bb513a6a777c633.svg"
                alt=""
                aria-hidden="true"
                width={4}
                height={4}
                unoptimized
                className="pointer-events-none absolute left-[13px] top-[7px] h-1 w-1"
              />
            ) : null}
          </button>

          <button
            type="button"
            aria-label={`Welcome ${userName}, account menu`}
            className="flex h-6 shrink-0 cursor-pointer items-center rounded-full transition-colors hover:bg-surface-subtle"
          >
            {/* Official Figma Profile Avatar (33416e7194fa6c1d.png) */}
            <Image
              src="/assets/figma/33416e7194fa6c1d.png"
              alt=""
              aria-hidden="true"
              width={24}
              height={24}
              priority
              className="h-6 w-6 shrink-0 rounded-full object-cover"
            />
            <span className="hidden pl-1.5 pr-0.5 text-[10px] font-medium leading-[1.2] tracking-[-0.0084em] text-neutral-900 sm:inline">
              Welcome {userName}
            </span>
            <span className="flex items-center px-1 py-1.5">
              {/* Official Figma Chevron Down (59930fb355970a85.svg) */}
              <Image
                src="/assets/figma/59930fb355970a85.svg"
                alt=""
                aria-hidden="true"
                width={12}
                height={12}
                unoptimized
                className="h-3 w-3"
              />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
