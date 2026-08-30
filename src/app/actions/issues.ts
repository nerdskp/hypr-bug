"use server";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export type IssueStatus =
  | "triage"
  | "open"
  | "in_progress"
  | "blocked"
  | "resolved"
  | "closed";

export type IssueSeverity = "P1" | "P2" | "P3";

export type IssueListView = "inbox" | "all" | "closed" | "assigned";

export type IssueListItem = {
  id: string;
  issueKey: string;
  projectId: string;
  projectSlug: string;
  projectName: string;
  reporterName: string;
  reporterInitials: string;
  assigneeName?: string;
  assigneeInitials?: string;
  assigneeId?: string;
  title: string;
  status: IssueStatus;
  severity: IssueSeverity;
  createdAt: string;
};

export type IssueDetail = IssueListItem & {
  description: string | null;
  reproSteps: string | null;
  stackTrace: string | null;
  suggestedPatchDiff: string | null;
};

export type FetchInboxIssuesInput = {
  projectId?: string;
  projectSlug?: string;
  view?: IssueListView;
  query?: string;
};

type IssueRow = {
  id: string;
  issue_key: string;
  project_id: string;
  reporter_id: string;
  title: string;
  status: IssueStatus;
  severity: IssueSeverity;
  description: string | null;
  repro_steps: string | null;
  stack_trace: string | null;
  suggested_patch_diff: string | null;
  created_at: string;
  projects: {
    id: string;
    name: string;
    slug: string;
  } | null;
  reporter: {
    id: string;
    name: string;
    initials: string;
  } | null;
  assignee: {
    id: string;
    name: string;
    initials: string;
  } | null;
};

async function getSupabaseServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing Supabase environment variables.");
  }

  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components can read but not write cookies. Server Actions can
          // write them, so this keeps the helper safe in either call path.
        }
      },
    },
  });
}

function toIssueListItem(row: IssueRow): IssueListItem {
  return {
    id: row.id,
    issueKey: row.issue_key,
    projectId: row.project_id,
    projectSlug: row.projects?.slug ?? "",
    projectName: row.projects?.name ?? "Unknown project",
    reporterName: row.reporter?.name ?? "Unknown reporter",
    reporterInitials: row.reporter?.initials ?? "?",
    assigneeId: row.assignee?.id,
    assigneeName: row.assignee?.name,
    assigneeInitials: row.assignee?.initials,
    title: row.title,
    status: row.status,
    severity: row.severity,
    createdAt: row.created_at,
  };
}

function toIssueDetail(row: IssueRow): IssueDetail {
  return {
    ...toIssueListItem(row),
    description: row.description,
    reproSteps: row.repro_steps,
    stackTrace: row.stack_trace,
    suggestedPatchDiff: row.suggested_patch_diff,
  };
}

export async function fetchInboxIssues(
  input: FetchInboxIssuesInput = {},
): Promise<IssueListItem[]> {
  const supabase = await getSupabaseServerClient();
  const view = input.view ?? "inbox";

  let query = supabase
    .from("issues")
    .select(
      `
        id,
        issue_key,
        project_id,
        reporter_id,
        title,
        status,
        severity,
        description,
        repro_steps,
        stack_trace,
        suggested_patch_diff,
        created_at,
        projects!inner(id, name, slug),
        reporter:users!issues_reporter_id_fkey(id, name, initials),
        assignee:users!issues_assignee_id_fkey(id, name, initials)
      `,
    )
    .order("created_at", { ascending: false });

  if (input.projectId) {
    query = query.eq("project_id", input.projectId);
  }

  if (input.projectSlug) {
    query = query.eq("projects.slug", input.projectSlug);
  }

  if (view === "inbox") {
    query = query.in("status", ["triage", "open", "in_progress", "blocked"]);
  }

  if (view === "closed") {
    query = query.in("status", ["resolved", "closed"]);
  }

  if (view === "assigned") {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      query = query.eq("assignee_id", user.id);
    } else {
      return [];
    }
  }

  const searchTerm = input.query
    ?.trim()
    .replace(/[,%()]/g, " ")
    .replace(/\s+/g, " ")
    .slice(0, 100);

  if (searchTerm) {
    query = query.or(
      `title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,stack_trace.ilike.%${searchTerm}%`,
    );
  }

  const { data, error } = await query.returns<IssueRow[]>();

  if (error) {
    throw new Error(`Unable to fetch issues: ${error.message}`);
  }

  return (data ?? []).map(toIssueListItem);
}

export async function fetchIssueById(
  issueId: string,
): Promise<IssueDetail | null> {
  const supabase = await getSupabaseServerClient();

  const { data, error } = await supabase
    .from("issues")
    .select(
      `
        id,
        issue_key,
        project_id,
        reporter_id,
        title,
        status,
        severity,
        description,
        repro_steps,
        stack_trace,
        suggested_patch_diff,
        created_at,
        projects!inner(id, name, slug),
        reporter:users!issues_reporter_id_fkey(id, name, initials),
        assignee:users!issues_assignee_id_fkey(id, name, initials)
      `,
    )
    .eq("id", issueId)
    .maybeSingle<IssueRow>();

  if (error) {
    throw new Error(`Unable to fetch issue ${issueId}: ${error.message}`);
  }

  return data ? toIssueDetail(data) : null;
}

export async function fetchIssueCounts(projectId?: string) {
  const supabase = await getSupabaseServerClient();

  let inboxQuery = supabase
    .from("issues")
    .select("id", { count: "exact", head: true })
    .in("status", ["triage", "open", "in_progress", "blocked"]);

  let allQuery = supabase
    .from("issues")
    .select("id", { count: "exact", head: true });

  let closedQuery = supabase
    .from("issues")
    .select("id", { count: "exact", head: true })
    .in("status", ["resolved", "closed"]);

  let assignedQuery: any = supabase
    .from("issues")
    .select("id", { count: "exact", head: true })
    .not("assignee_id", "is", null);

  // Try to get current user for personalized assigned count
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    assignedQuery = supabase
      .from("issues")
      .select("id", { count: "exact", head: true })
      .eq("assignee_id", user.id);
  }

  if (projectId) {
    inboxQuery = inboxQuery.eq("project_id", projectId);
    allQuery = allQuery.eq("project_id", projectId);
    closedQuery = closedQuery.eq("project_id", projectId);
    assignedQuery = assignedQuery.eq("project_id", projectId);
  }

  const [inboxResult, allResult, closedResult, assignedResult] = await Promise.all([
    inboxQuery,
    allQuery,
    closedQuery,
    assignedQuery,
  ]);

  return {
    inbox: inboxResult.count ?? 0,
    all: allResult.count ?? 0,
    closed: closedResult.count ?? 0,
    assigned: assignedResult.count ?? 0,
  };
}

export async function createIssue(data: {
  title: string;
  projectId: string;
  severity: IssueSeverity;
  description?: string;
}) {
  const supabase = await getSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Generate a random issue key for now (e.g. LAB-123)
  const projectRes = await supabase.from('projects').select('slug').eq('id', data.projectId).single();
  if (projectRes.error) throw new Error("Project not found");
  
  const prefix = projectRes.data.slug.substring(0, 3).toUpperCase();
  const issueKey = `${prefix}-${Math.floor(Math.random() * 10000)}`;

  const { data: resultData, error } = await supabase.from('issues').insert({
    issue_key: issueKey,
    project_id: data.projectId,
    reporter_id: user.id,
    title: data.title,
    severity: data.severity,
    description: data.description,
    status: 'triage',
  }).select('id').single();

  if (error) throw new Error(error.message);
  
  return resultData.id;
}

export async function updateIssueStatus(issueId: string, status: IssueStatus) {
  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.from('issues').update({ status }).eq('id', issueId);
  if (error) throw new Error(error.message);
}

export async function assignIssue(issueId: string, assigneeId: string | null) {
  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.from('issues').update({ assignee_id: assigneeId }).eq('id', issueId);
  if (error) throw new Error(error.message);
}

export async function deleteIssue(issueId: string) {
  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.from('issues').delete().eq('id', issueId);
  if (error) throw new Error(error.message);
}

export async function fetchUsers() {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase.from('users').select('id, name, initials').order('name');
  if (error) throw new Error(error.message);
  return data || [];
}

export type Comment = {
  id: string;
  body: string;
  createdAt: string;
  authorName: string;
  authorInitials: string;
};

export async function fetchComments(issueId: string): Promise<Comment[]> {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from('comments')
    .select(`
      id,
      body,
      created_at,
      users!comments_author_id_fkey(name, initials)
    `)
    .eq('issue_id', issueId)
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);

  return (data || []).map((c: any) => ({
    id: c.id,
    body: c.body,
    createdAt: c.created_at,
    authorName: c.users?.name ?? 'Unknown',
    authorInitials: c.users?.initials ?? '?',
  }));
}

export async function addComment(issueId: string, body: string) {
  const supabase = await getSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase.from('comments').insert({
    issue_id: issueId,
    author_id: user.id,
    body,
  });

  if (error) throw new Error(error.message);
}
