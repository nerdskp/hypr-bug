"use client";

import { useEffect } from "react";
import { create } from "zustand";
import type { IssueView } from "@/src/lib/issues";

export type HyprPane = "sidebar" | "list" | "detail";

export type HyprIssueListItem = {
  id: string;
};

export type SettingsView = 'releases' | 'settings' | null;

type HyprStoreState = {
  activePane: HyprPane;
  selectedIssueId: string | null;
  issueList: HyprIssueListItem[];
  isDetailOpen: boolean;
  isSearchOpen: boolean;
  isSidebarCollapsed: boolean;
  activeView: IssueView;
  activeProjectSlug: string | null;
  searchQuery: string;
  settingsView: SettingsView;
  viewMode: 'list' | 'kanban';
};

type HyprStoreActions = {
  setActivePane: (pane: HyprPane) => void;
  setIssueList: (issues: HyprIssueListItem[]) => void;
  setSelectedIssueId: (issueId: string | null) => void;
  selectNextIssue: () => void;
  selectPreviousIssue: () => void;
  openSelectedIssue: () => void;
  closeDetailPane: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  toggleSidebar: () => void;
  setActiveView: (view: IssueView) => void;
  setActiveProjectSlug: (projectSlug: string | null) => void;
  setSearchQuery: (query: string) => void;
  setSettingsView: (view: SettingsView) => void;
  toggleViewMode: () => void;
};

export type HyprStore = HyprStoreState & HyprStoreActions;

function getIssueIndex(
  issueList: HyprIssueListItem[],
  selectedIssueId: string | null,
) {
  if (!selectedIssueId) {
    return -1;
  }

  return issueList.findIndex((issue) => issue.id === selectedIssueId);
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName.toLowerCase();
  return (
    target.isContentEditable ||
    tagName === "input" ||
    tagName === "textarea" ||
    tagName === "select"
  );
}

export const useHyprStore = create<HyprStore>((set, get) => ({
  activePane: "list",
  selectedIssueId: null,
  issueList: [],
  isDetailOpen: true,
  isSearchOpen: false,
  isSidebarCollapsed: false,
  activeView: "inbox",
  activeProjectSlug: null,
  searchQuery: "",
  settingsView: null,
  viewMode: 'list',

  setActivePane: (pane) => {
    set({ activePane: pane });
  },

  setIssueList: (issues) => {
    const uniqueIssues = Array.from(
      new Map(issues.map((issue) => [issue.id, issue])).values(),
    );
    const selectedIssueId = get().selectedIssueId;
    const selectedIssueStillExists =
      selectedIssueId !== null &&
      uniqueIssues.some((issue) => issue.id === selectedIssueId);

    set({
      issueList: uniqueIssues,
      selectedIssueId: selectedIssueStillExists
        ? selectedIssueId
        : uniqueIssues[0]?.id ?? null,
    });
  },

  setSelectedIssueId: (issueId) => {
    const issueExists =
      issueId === null || get().issueList.some((issue) => issue.id === issueId);

    if (issueExists) {
      set({ selectedIssueId: issueId });
    }
  },

  selectNextIssue: () => {
    const { issueList, selectedIssueId } = get();
    if (issueList.length === 0) {
      set({ selectedIssueId: null });
      return;
    }

    const currentIndex = getIssueIndex(issueList, selectedIssueId);
    const nextIndex =
      currentIndex === -1
        ? 0
        : Math.min(currentIndex + 1, issueList.length - 1);

    set({ selectedIssueId: issueList[nextIndex].id, activePane: "list" });
  },

  selectPreviousIssue: () => {
    const { issueList, selectedIssueId } = get();
    if (issueList.length === 0) {
      set({ selectedIssueId: null });
      return;
    }

    const currentIndex = getIssueIndex(issueList, selectedIssueId);
    const previousIndex = currentIndex === -1 ? 0 : Math.max(currentIndex - 1, 0);

    set({ selectedIssueId: issueList[previousIndex].id, activePane: "list" });
  },

  openSelectedIssue: () => {
    if (!get().selectedIssueId) {
      return;
    }

    set({ activePane: "detail", isDetailOpen: true });
  },

  closeDetailPane: () => {
    set({ activePane: "list", isDetailOpen: false });
  },

  openSearch: () => {
    set({ isSearchOpen: true, activePane: "list" });
  },

  closeSearch: () => {
    set({ isSearchOpen: false, searchQuery: "" });
  },

  toggleSidebar: () => {
    set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed }));
  },

  setActiveView: (view) => {
    set({ activeView: view, activePane: "list", settingsView: null });
  },

  setActiveProjectSlug: (projectSlug) => {
    set({ activeProjectSlug: projectSlug, activePane: "list" });
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setSettingsView: (view) => {
    set({ settingsView: view, isDetailOpen: true, activePane: "detail" });
  },

  toggleViewMode: () => {
    set((state) => ({ viewMode: state.viewMode === 'list' ? 'kanban' : 'list' }));
  },
}));

export function useHyprBindings() {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const isShiftQ = event.shiftKey && event.key.toLowerCase() === "q";
      const isShortcut =
        event.key === "j" ||
        event.key === "k" ||
        event.key === "Enter" ||
        event.key === "/" ||
        isShiftQ;

      if (!isShortcut || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }

      if (isEditableTarget(event.target) && event.key !== "Escape") {
        return;
      }

      const store = useHyprStore.getState();

      if (store.isSearchOpen && event.key !== "Enter" && !isShiftQ) {
        return;
      }

      switch (event.key) {
        case "j":
          event.preventDefault();
          store.selectNextIssue();
          break;
        case "k":
          event.preventDefault();
          store.selectPreviousIssue();
          break;
        case "Enter":
          event.preventDefault();
          store.openSelectedIssue();
          break;
        case "/":
          event.preventDefault();
          store.openSearch();
          break;
        default:
          if (isShiftQ) {
            event.preventDefault();
            store.closeDetailPane();
          }
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
}
