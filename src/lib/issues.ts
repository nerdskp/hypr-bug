export type IssueStatus =
  | "triage"
  | "open"
  | "in_progress"
  | "blocked"
  | "resolved"
  | "closed";

export type IssueSeverity = "P1" | "P2" | "P3";

export type IssueView = "inbox" | "assigned" | "all";

export type ProjectSummary = {
  id: string;
  name: string;
  slug: string;
  accent: "cyan" | "purple" | "amber";
};

export type Issue = {
  id: string;
  issueKey: string;
  projectId: string;
  projectSlug: string;
  projectName: string;
  reporterName: string;
  reporterInitials: string;
  assigneeInitials: string | null;
  title: string;
  status: IssueStatus;
  severity: IssueSeverity;
  description: string;
  reproSteps: string | null;
  stackTrace: string | null;
  suggestedPatchDiff: string | null;
  patchFile: string | null;
  createdAt: string;
};

export type IssueFilters = {
  view: IssueView;
  projectSlug: string | null;
  query: string;
};

export const projects: ProjectSummary[] = [
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    name: "hypr-web",
    slug: "hypr-web",
    accent: "cyan",
  },
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    name: "hypr-api",
    slug: "hypr-api",
    accent: "purple",
  },
  {
    id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    name: "hypr-design",
    slug: "hypr-design",
    accent: "amber",
  },
];

export const issues: Issue[] = [
  {
    id: "48248248-2482-4482-8482-482482482482",
    issueKey: "HYP-482",
    projectId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    projectSlug: "hypr-web",
    projectName: "hypr-web",
    reporterName: "akshat",
    reporterInitials: "AK",
    assigneeInitials: "AK",
    title: "Hydration mismatch on settings route",
    status: "open",
    severity: "P1",
    description:
      "Production is throwing a hydration error when navigating directly to the settings route. It only reproduces when the account_switcher flag is enabled. The server renders the empty state, then the client immediately resolves the active account and paints the switcher.",
    reproSteps:
      "Open /settings with a cold cache while account_switcher is enabled. Check the browser console after the first paint.",
    stackTrace:
      "Error: Hydration failed because the initial UI does not match\n  at throwOnHydrationMismatch (react-dom.development.js:12507)\n  at tryToClaimNextHydratableInstance (react-dom.development.js:12520)\n  at updateHostComponent (react-dom.development.js:19931)\n  at AccountSwitcher (account-switcher.tsx:42:18)\n  at renderWithHooks (react-dom.development.js:16305)",
    suggestedPatchDiff:
      "40   const account = useAccount()\n41   if (!account) return null\n42 - return <Switcher account={account} />\n42 + return account ? <Switcher account={account} /> : null\n43 }",
    patchFile: "account-switcher.tsx",
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
  },
  {
    id: "48148148-1481-4481-8481-481481481481",
    issueKey: "HYP-481",
    projectId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    projectSlug: "hypr-web",
    projectName: "hypr-web",
    reporterName: "akshat",
    reporterInitials: "AK",
    assigneeInitials: "AK",
    title: "Command palette loses focus after action",
    status: "open",
    severity: "P2",
    description:
      "The command palette blurs after a quick action completes, forcing keyboard users to click before entering the next command.",
    reproSteps:
      "Open command palette, run Assign to me, then immediately type another command.",
    stackTrace:
      "FocusTrapError: active element moved outside palette\n  at CommandPalette.restoreFocus (command-palette.tsx:88:11)\n  at runCommand (commands.ts:144:7)",
    suggestedPatchDiff:
      '86 - await command.run()\n87 - inputRef.current?.blur()\n86 + await command.run()\n87 + inputRef.current?.focus()',
    patchFile: "command-palette.tsx",
    createdAt: new Date(Date.now() - 34 * 60 * 1000).toISOString(),
  },
  {
    id: "47947947-9479-4479-8479-479479479479",
    issueKey: "HYP-479",
    projectId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    projectSlug: "hypr-api",
    projectName: "hypr-api",
    reporterName: "maya",
    reporterInitials: "MY",
    assigneeInitials: null,
    title: "Webhook retries do not respect backoff",
    status: "blocked",
    severity: "P1",
    description:
      "Failed webhook deliveries retry immediately instead of using exponential backoff, causing noisy duplicate events for downstream integrations.",
    reproSteps:
      "Register a failing webhook endpoint, trigger three events, and inspect retry timestamps.",
    stackTrace:
      "RetryPolicyViolation: expected delay >= 30000ms, received 500ms\n  at scheduleRetry (webhooks/retry.ts:67:9)",
    suggestedPatchDiff:
      "65 - const delay = DEFAULT_RETRY_DELAY\n66 + const delay = getBackoffDelay(attempt)\n67   await queue.enqueue(job, { delay })",
    patchFile: "webhooks/retry.ts",
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: "47647647-6476-4476-8476-476476476476",
    issueKey: "HYP-476",
    projectId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    projectSlug: "hypr-web",
    projectName: "hypr-web",
    reporterName: "maya",
    reporterInitials: "MY",
    assigneeInitials: null,
    title: "Safari clips virtualized issue list",
    status: "in_progress",
    severity: "P2",
    description:
      "The virtualized queue clips the final item in Safari when the detail pane is open and the viewport height is below 760px.",
    reproSteps:
      "Open Inbox in Safari, resize below 760px high, navigate to the bottom with j.",
    stackTrace:
      "ResizeObserver loop completed with undelivered notifications\n  at VirtualQueue.measure (virtual-queue.tsx:112:15)",
    suggestedPatchDiff:
      "110 - height: calc(100vh - 88px)\n110 + min-height: 0\n111 + height: 100%",
    patchFile: "virtual-queue.css",
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "47047047-0470-4470-8470-470470470470",
    issueKey: "HYP-470",
    projectId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    projectSlug: "hypr-design",
    projectName: "hypr-design",
    reporterName: "akshat",
    reporterInitials: "AK",
    assigneeInitials: null,
    title: "Dark mode token missing in email preview",
    status: "triage",
    severity: "P3",
    description:
      "Email preview renders the correct layout but misses the dark mode background token in the design review panel.",
    reproSteps:
      "Open Design previews, switch to dark mode, inspect the first incident digest.",
    stackTrace: null,
    suggestedPatchDiff: "12 + --email-preview-bg: var(--background)",
    patchFile: "email-preview.css",
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "46646646-6466-4466-8466-466466466466",
    issueKey: "HYP-466",
    projectId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    projectSlug: "hypr-api",
    projectName: "hypr-api",
    reporterName: "akshat",
    reporterInitials: "AK",
    assigneeInitials: "AK",
    title: "Remove stale feature flag telemetry",
    status: "resolved",
    severity: "P3",
    description:
      "Telemetry still emits legacy feature flag events after rollout completed, polluting the release dashboard.",
    reproSteps:
      "Run the event collector in staging and filter for feature_flag.legacy.enabled.",
    stackTrace: null,
    suggestedPatchDiff:
      '21 - emit("feature_flag.legacy.enabled")\n21 + // Removed stale flag telemetry after permanent rollout.',
    patchFile: "telemetry.ts",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
];

export function formatIssueAge(createdAt: string) {
  const elapsedMs = Math.max(0, Date.now() - new Date(createdAt).getTime());
  const elapsedMinutes = Math.floor(elapsedMs / 60000);

  if (elapsedMinutes < 60) {
    return `${Math.max(1, elapsedMinutes)}m`;
  }

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) {
    return `${elapsedHours}h`;
  }

  return `${Math.floor(elapsedHours / 24)}d`;
}

export function getIssueTone(severity: IssueSeverity) {
  if (severity === "P1") {
    return "critical";
  }

  if (severity === "P2") {
    return "warning";
  }

  return "neutral";
}

export function getStatusLabel(status: IssueStatus) {
  return status.replace("_", " ").toUpperCase();
}

export function filterIssues(filters: IssueFilters) {
  const normalizedQuery = filters.query.trim().toLowerCase();

  return issues.filter((issue) => {
    const matchesProject =
      filters.projectSlug === null || issue.projectSlug === filters.projectSlug;
    const matchesView =
      filters.view === "all" ||
      (filters.view === "assigned" && issue.assigneeInitials === "AK") ||
      (filters.view === "inbox" &&
        ["triage", "open", "in_progress", "blocked"].includes(issue.status));
    const matchesQuery =
      normalizedQuery.length === 0 ||
      [
        issue.issueKey,
        issue.title,
        issue.projectName,
        issue.description,
        issue.reproSteps ?? "",
        issue.stackTrace ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);

    return matchesProject && matchesView && matchesQuery;
  });
}

export function getIssueCounts() {
  const inboxIssues = filterIssues({
    view: "inbox",
    projectSlug: null,
    query: "",
  });
  const assignedIssues = filterIssues({
    view: "assigned",
    projectSlug: null,
    query: "",
  });

  return {
    inbox: inboxIssues.length,
    assigned: assignedIssues.length,
    all: issues.length,
    byProject: Object.fromEntries(
      projects.map((project) => [
        project.slug,
        issues.filter((issue) => issue.projectSlug === project.slug).length,
      ]),
    ) as Record<string, number>,
  };
}
