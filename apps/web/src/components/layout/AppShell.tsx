import { Outlet } from "react-router-dom";
import { GlassSurface, ScrollArea } from "@/components/ui";
import { NavMenu } from "@/features/nav/NavMenu";
import { navModeLabel, nextNavMode } from "@/features/nav/shareLogic/nav";
import { useNavMode } from "@/features/nav/NavProvider";
import { ThemeButton } from "@/features/theme/ThemeButton";
import { cn } from "@/shareLogic/utils";

const SHELL_CONTENT_CLASS =
  "mt-[var(--drawer-push-top,0px)] mb-[var(--drawer-push-bottom,0px)] ml-[var(--drawer-push-left,0px)] min-w-0 flex-1 transition-[margin] duration-200 ease-out";

export function AppShell() {
  const { mode } = useNavMode();
  const topNav = mode === "top";
  const collapsed = mode === "collapsed";
  const expanded = mode === "expanded";

  return (
    <div className="h-svh">
      <ScrollArea axis="y" flush className="h-full" viewportClassName="h-full">
        <div className="min-h-full p-4">
          <div
            className={cn(
              "flex min-h-[calc(100svh-2rem)] min-w-0",
              topNav ? "flex-col" : "gap-[var(--shell-gap)]",
            )}
          >
            {topNav ? null : (
              <GlassSurface
                tint={0.4}
                radius={24}
                panel
                opacityVar="--glass-opacity-shell"
                className={cn(
                  "sticky top-4 h-[calc(100svh-2rem)] shrink-0 transition-[width] duration-200 ease-out",
                  collapsed ? "w-[var(--nav-collapsed-width)]" : "hidden w-[var(--nav-width)] md:block",
                )}
                contentClassName="flex h-full min-h-0 flex-col p-2"
              >
                <Brand collapsed={collapsed} />
                <NavMenu collapsed={collapsed} />
                {collapsed ? null : (
                  <p className="mt-2 px-2 text-base leading-6 text-muted-foreground">
                    Enterprise Console
                  </p>
                )}
              </GlassSurface>
            )}

            <div
              key="shell-slot"
              data-shell-slot=""
              className={cn(
                "flex min-w-0 flex-1 flex-col",
                topNav ? "min-h-[calc(100svh-2rem)]" : null,
              )}
            >
              <div
                key="shell-column"
                data-shell-column=""
                className="mr-[var(--drawer-push-right,0px)] flex min-w-0 flex-1 flex-col gap-4 transition-[margin] duration-200 ease-out"
              >
                {topNav ? (
                  <div className="sticky top-4 z-20 flex flex-col gap-4">
                    <GlassSurface
                      tint={0.4}
                      radius={24}
                      panel
                      opacityVar="--glass-opacity-shell"
                      contentClassName="flex min-h-[var(--header-height)] items-start gap-[var(--shell-gap)] px-4 py-2"
                    >
                      <Brand compact />
                      <NavMenu horizontal />
                    </GlassSurface>
                    <ShellHeader topNav />
                  </div>
                ) : (
                  <ShellHeader expanded={expanded} />
                )}

                <GlassSurface
                  key="shell-content"
                  tint={0.4}
                  radius={24}
                  panel
                  opacityVar="--glass-opacity-shell"
                  className={SHELL_CONTENT_CLASS}
                  data-shell-content=""
                  contentClassName="px-4 py-4 md:px-[var(--space-card-px)] md:py-[var(--space-card-py)]"
                >
                  <Outlet />
                </GlassSurface>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

function ShellHeader({
  expanded = false,
  topNav = false,
}: {
  expanded?: boolean;
  topNav?: boolean;
}) {
  if (topNav) {
    return (
      <GlassSurface
        tint={0.4}
        radius={24}
        panel
        opacityVar="--glass-opacity-shell"
        data-shell-header=""
        contentClassName="flex min-h-[var(--header-height)] items-center justify-between gap-[var(--shell-gap)] px-4 py-2"
      >
        <p className="truncate text-base leading-6 text-muted-foreground">
          自訂管理平台
        </p>
        <ThemeButton />
      </GlassSurface>
    );
  }

  return (
    <GlassSurface
      tint={0.4}
      radius={24}
      panel
      opacityVar="--glass-opacity-shell"
      className="sticky top-4 z-20"
      data-shell-header=""
      contentClassName="flex min-h-[var(--header-height)] flex-col gap-2 px-4 py-2"
    >
      <div className="flex min-h-[var(--control-height)] items-center justify-between gap-[var(--shell-gap)]">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          {expanded ? (
            <span className="md:hidden">
              <Brand compact />
            </span>
          ) : null}
          <p className="truncate text-base leading-6 text-muted-foreground">
            自訂管理平台
          </p>
        </div>
        <ThemeButton />
      </div>
      {expanded ? (
        <div className="md:hidden">
          <NavMenu horizontal />
        </div>
      ) : null}
    </GlassSurface>
  );
}

function Brand({
  compact = false,
  collapsed = false,
}: {
  compact?: boolean;
  collapsed?: boolean;
}) {
  const { mode, cycleMode } = useNavMode();
  const nextLabel = navModeLabel(nextNavMode(mode));

  return (
    <button
      type="button"
      onClick={cycleMode}
      aria-label={`目前為${navModeLabel(mode)}，點擊切換為${nextLabel}`}
      className={cn(
        "flex items-center gap-2 rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-ring",
        collapsed ? "mb-4 justify-center p-2" : compact ? "shrink-0" : "mb-4 px-2 py-2",
      )}
    >
      <span className="grid size-[var(--logo-size)] place-items-center rounded-2xl bg-primary text-base font-semibold text-primary-foreground">
        BD
      </span>
      {collapsed ? null : (
        <span className={cn(compact ? "hidden sm:block" : "")}>
          <span className="block text-base leading-6 tracking-wide text-muted-foreground uppercase">
            baseDisign
          </span>
          <strong className="block text-base leading-6 font-semibold">管理平台</strong>
        </span>
      )}
    </button>
  );
}
