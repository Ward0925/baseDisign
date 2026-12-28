import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { ScrollArea } from "@/components/ui";
import { cn } from "@/shareLogic/utils";
import {
  NAV_MENU,
  findNavTrail,
  groupContainsPath,
  isNavGroup,
  navMark,
  type NavGroup,
  type NavNode,
  type NavPage,
} from "./shareLogic/menu";
import { FlyoutChainContext } from "./shareLogic/flyout-chain";
import { FlyoutMenu, NavFlyout } from "./NavFlyout";
import { useFlyoutDismiss, useFlyoutHover, useFlyoutSlot } from "./shareLogic/useFlyoutHover";

type NavMenuProps = {
  collapsed?: boolean;
  horizontal?: boolean;
};

export function NavMenu({ collapsed = false, horizontal = false }: NavMenuProps) {
  const { pathname } = useLocation();
  const trailIds = useMemo(
    () => findNavTrail(pathname).filter(isNavGroup).map((node) => node.id),
    [pathname],
  );
  const [openIds, setOpenIds] = useState<string[]>(trailIds);

  useEffect(() => {
    setOpenIds((current) => Array.from(new Set([...current, ...trailIds])));
  }, [trailIds]);

  function toggleGroup(id: string) {
    setOpenIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  if (collapsed) {
    return (
      <ScrollArea axis="y" scrollbar="hidden" dragScroll className="min-h-0 flex-1" viewportClassName="pr-0">
        <nav className="grid gap-2" aria-label="主選單">
          {NAV_MENU.map((node) => (
            <CollapsedItem key={node.id} node={node} pathname={pathname} />
          ))}
        </nav>
      </ScrollArea>
    );
  }

  if (horizontal) {
    return (
      <ScrollArea axis="x" scrollbar="hidden" dragScroll className="min-w-0 flex-1">
        <nav className="flex w-max items-center gap-2" aria-label="主選單">
          {NAV_MENU.map((node) =>
            node.kind === "page" ? (
              <PageLink key={node.id} node={node} />
            ) : (
              <HorizontalGroup key={node.id} group={node} pathname={pathname} />
            ),
          )}
        </nav>
      </ScrollArea>
    );
  }

  return (
    <ScrollArea axis="y" scrollbar="hidden" dragScroll className="min-h-0 flex-1">
      <nav className="grid gap-2" aria-label="主選單">
        {NAV_MENU.map((node) => (
          <SidebarNode
            key={node.id}
            node={node}
            depth={0}
            openIds={openIds}
            pathname={pathname}
            onToggle={toggleGroup}
          />
        ))}
      </nav>
    </ScrollArea>
  );
}

function SidebarNode({
  node,
  depth,
  openIds,
  pathname,
  onToggle,
}: {
  node: NavNode;
  depth: number;
  openIds: string[];
  pathname: string;
  onToggle: (id: string) => void;
}) {
  if (node.kind === "page") {
    return <PageLink node={node} depth={depth} />;
  }

  const open = openIds.includes(node.id);
  const active = groupContainsPath(node, pathname);

  return (
    <div className="grid">
      <GroupButton
        group={node}
        open={open}
        active={active}
        depth={depth}
        onToggle={() => onToggle(node.id)}
      />
      <Accordion open={open}>
        {node.children.map((child) => (
          <SidebarNode
            key={child.id}
            node={child}
            depth={depth + 1}
            openIds={openIds}
            pathname={pathname}
            onToggle={onToggle}
          />
        ))}
      </Accordion>
    </div>
  );
}

function Accordion({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        "grid transition-[grid-template-rows] duration-200 ease-out",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
      )}
    >
      <div className="min-h-0 overflow-hidden" inert={!open} aria-hidden={!open}>
        <div className="grid gap-2 pt-2">{children}</div>
      </div>
    </div>
  );
}

function CollapsedItem({ node, pathname }: { node: NavNode; pathname: string }) {
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const flyout = useFlyoutHover();
  useFlyoutSlot(0, flyout.open, flyout.closeNow);
  useFlyoutDismiss(flyout.open, triggerRef, flyout.closeNow);
  const active =
    node.kind === "page" ? node.path === pathname : groupContainsPath(node, pathname);

  return (
    <FlyoutChainContext.Provider value={{ enter: flyout.openNow, leave: flyout.closeSoon }}>
    <div
      ref={triggerRef}
      onPointerEnter={flyout.openNow}
      onPointerLeave={flyout.closeSoon}
    >
      {node.kind === "page" ? (
        <NavLink
          to={node.path}
          end={node.path === "/"}
          title={node.label}
          aria-label={node.label}
          className={({ isActive }) =>
            cn(
              "nav-item flex h-12 items-center justify-center rounded-2xl text-base leading-6 transition-colors",
              isActive ? "nav-item-active" : null,
            )
          }
          onFocus={flyout.openNow}
        >
          <span className="grid size-8 place-items-center text-base font-semibold">
            {navMark(node.label)}
          </span>
        </NavLink>
      ) : (
        <button
          type="button"
          title={node.label}
          aria-label={node.label}
          aria-expanded={flyout.open}
          aria-haspopup="menu"
          className={cn(
            "nav-item flex h-12 w-full items-center justify-center rounded-2xl text-base leading-6 transition-colors",
            active || flyout.open ? "nav-item-active" : null,
          )}
          onClick={flyout.openNow}
          onFocus={flyout.openNow}
        >
          <span className="grid size-8 place-items-center text-base font-semibold">
            {navMark(node.label)}
          </span>
        </button>
      )}
      <NavFlyout
        open={flyout.open}
        anchorRef={triggerRef}
        side="right"
        onMouseEnter={flyout.openNow}
        onMouseLeave={flyout.closeSoon}
      >
        {node.kind === "page" ? (
          <FlyoutMenu nodes={[node]} />
        ) : (
          <>
            <p className="px-4 py-2 text-base leading-6 font-semibold">{node.label}</p>
            <FlyoutMenu nodes={node.children} />
          </>
        )}
      </NavFlyout>
    </div>
    </FlyoutChainContext.Provider>
  );
}

function HorizontalGroup({ group, pathname }: { group: NavGroup; pathname: string }) {
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const flyout = useFlyoutHover();
  useFlyoutSlot(0, flyout.open, flyout.closeNow);
  useFlyoutDismiss(flyout.open, triggerRef, flyout.closeNow);
  const Icon = group.icon;
  const active = groupContainsPath(group, pathname);

  return (
    <FlyoutChainContext.Provider value={{ enter: flyout.openNow, leave: flyout.closeSoon }}>
    <div
      ref={triggerRef}
      onPointerEnter={flyout.openNow}
      onPointerLeave={flyout.closeSoon}
    >
      <button
        type="button"
        aria-expanded={flyout.open}
        aria-haspopup="menu"
        className={cn(
          "nav-item flex min-h-12 items-center gap-2 rounded-2xl px-4 py-2 text-left text-base leading-6 transition-colors",
          active || flyout.open ? "nav-item-active" : null,
        )}
        onClick={flyout.openNow}
        onFocus={flyout.openNow}
      >
        <Icon className="size-4 shrink-0" />
        <span className="whitespace-nowrap">{group.label}</span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 transition-transform duration-200",
            flyout.open ? "rotate-180" : null,
          )}
        />
      </button>
      <NavFlyout
        open={flyout.open}
        anchorRef={triggerRef}
        side="bottom"
        onMouseEnter={flyout.openNow}
        onMouseLeave={flyout.closeSoon}
      >
        <FlyoutMenu nodes={group.children} />
      </NavFlyout>
    </div>
    </FlyoutChainContext.Provider>
  );
}

function PageLink({
  node,
  depth = 0,
}: {
  node: NavPage;
  depth?: number;
}) {
  const Icon = node.icon;

  return (
    <NavLink
      to={node.path}
      end={node.path === "/"}
      title={node.label}
      className={({ isActive }) =>
        cn(
          "nav-item flex min-h-12 items-center gap-2 rounded-2xl px-4 py-2 text-base leading-6 transition-colors",
          depth === 1 ? "ml-4" : null,
          depth >= 2 ? "ml-8" : null,
          isActive ? "nav-item-active" : null,
        )
      }
    >
      <Icon className="size-4 shrink-0" />
      <span className="whitespace-nowrap">{node.label}</span>
    </NavLink>
  );
}

function GroupButton({
  group,
  open,
  active,
  depth = 0,
  onToggle,
}: {
  group: NavGroup;
  open: boolean;
  active: boolean;
  depth?: number;
  onToggle: () => void;
}) {
  const Icon = group.icon;

  return (
    <button
      type="button"
      aria-expanded={open}
      title={group.label}
      className={cn(
        "nav-item flex min-h-12 items-center gap-2 rounded-2xl px-4 py-2 text-left text-base leading-6 transition-colors",
        depth === 1 ? "ml-4" : null,
        depth >= 2 ? "ml-8" : null,
        active ? "nav-item-group" : null,
      )}
      onClick={onToggle}
    >
      <Icon className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 whitespace-nowrap">{group.label}</span>
      <ChevronDown
        className={cn(
          "size-4 shrink-0 transition-transform duration-200",
          open ? "rotate-0" : "-rotate-90",
        )}
      />
    </button>
  );
}
