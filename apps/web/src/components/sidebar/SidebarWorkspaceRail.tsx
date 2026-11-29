import { HexagonIcon, LayoutGridIcon, LeafIcon, PlusIcon, ZapIcon } from "lucide-react";
import type { ComponentType, ReactNode } from "react";

import { cn } from "../../lib/utils";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../ui/tooltip";

// Mock: workspaces are not in the contracts yet. Projects are dealt round-robin
// into these fictional workspaces, and picking one sets the sidebar project scope.
const MOCK_WORKSPACES: ReadonlyArray<{
  id: string;
  name: string;
  icon: ComponentType<{ className?: string }>;
  tile: string;
}> = [
  {
    id: "acme",
    name: "Acme Labs",
    icon: HexagonIcon,
    tile: "bg-linear-to-br from-orange-400 to-rose-500",
  },
  {
    id: "voltio",
    name: "Voltio",
    icon: ZapIcon,
    tile: "bg-linear-to-br from-sky-400 to-indigo-500",
  },
  {
    id: "verdant",
    name: "Verdant",
    icon: LeafIcon,
    tile: "bg-linear-to-br from-emerald-400 to-teal-600",
  },
];

function mockWorkspaceProjectKeys(projectKeys: readonly string[]) {
  return MOCK_WORKSPACES.map((workspace, index) => ({
    ...workspace,
    projectKeys: projectKeys.filter((_, keyIndex) => keyIndex % MOCK_WORKSPACES.length === index),
  }));
}

function sameKeys(left: readonly string[], right: readonly string[]) {
  return left.length === right.length && left.every((key) => right.includes(key));
}

function RailButton(props: {
  label: string;
  selected: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label={props.label}
            aria-pressed={props.selected}
            disabled={props.disabled}
            onClick={props.onClick}
            className="group/rail relative flex size-10 shrink-0 cursor-pointer items-center justify-center disabled:cursor-default disabled:opacity-40"
          >
            <span
              aria-hidden
              className={cn(
                "absolute -left-2 w-1 rounded-r-full bg-sidebar-foreground transition-[height]",
                props.selected ? "h-6" : "h-0 group-hover/rail:h-3",
              )}
            />
            {props.children}
          </button>
        }
      />
      <TooltipPopup side="right">{props.label}</TooltipPopup>
    </Tooltip>
  );
}

export function SidebarWorkspaceRail(props: {
  projectKeys: readonly string[];
  scopeKeys: readonly string[];
  onSelectScope: (keys: readonly string[]) => void;
}) {
  const workspaces = mockWorkspaceProjectKeys(props.projectKeys);
  const selectedId =
    props.scopeKeys.length === 0
      ? "all"
      : (workspaces.find(
          (workspace) =>
            workspace.projectKeys.length > 0 && sameKeys(workspace.projectKeys, props.scopeKeys),
        )?.id ?? null);

  return (
    <nav
      aria-label="Workspaces"
      className="flex w-14 shrink-0 flex-col items-center gap-2 border-r border-sidebar-border pt-(--workspace-topbar-height) pb-3"
    >
      <RailButton
        label="All workspaces"
        selected={selectedId === "all"}
        onClick={() => props.onSelectScope([])}
      >
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-xl bg-sidebar-row-hover text-sidebar-foreground transition-[border-radius]",
            selectedId === "all" ? "rounded-lg" : "group-hover/rail:rounded-lg",
          )}
        >
          <LayoutGridIcon className="size-5" />
        </span>
      </RailButton>
      <span aria-hidden className="h-px w-6 bg-sidebar-border" />
      {workspaces.map((workspace) => {
        const Icon = workspace.icon;
        const selected = selectedId === workspace.id;
        const count = workspace.projectKeys.length;
        return (
          <RailButton
            key={workspace.id}
            label={`${workspace.name} · ${count} ${count === 1 ? "project" : "projects"}`}
            selected={selected}
            disabled={count === 0}
            onClick={() => props.onSelectScope(workspace.projectKeys)}
          >
            <span
              className={cn(
                "flex size-10 items-center justify-center rounded-xl text-white shadow-sm/10 transition-[border-radius]",
                workspace.tile,
                selected ? "rounded-lg" : "group-hover/rail:rounded-lg",
              )}
            >
              <Icon className="size-5" />
            </span>
          </RailButton>
        );
      })}
      <RailButton label="New workspace (coming soon)" selected={false} disabled>
        <span className="flex size-10 items-center justify-center rounded-xl border border-dashed border-sidebar-border text-sidebar-muted-foreground">
          <PlusIcon className="size-4" />
        </span>
      </RailButton>
    </nav>
  );
}
