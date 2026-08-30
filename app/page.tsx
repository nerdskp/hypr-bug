'use client'

import { useEffect, useState } from 'react'
import { ChevronDown, ChevronRight, CircleDot, FileCode2, Folder, GitBranch, Inbox, Kanban, Layers3, LayoutList, MessageSquare, PanelLeft, Search, Send, Settings2, Tag, TerminalSquare, X } from 'lucide-react'
import { formatIssueAge, getIssueTone, getStatusLabel, projects } from '@/src/lib/issues'
import { useHyprBindings, useHyprStore } from '@/src/store/useHyprStore'
import { fetchInboxIssues, fetchIssueCounts, fetchIssueById, IssueListItem, IssueDetail, IssueStatus, IssueSeverity, createIssue, updateIssueStatus, assignIssue, deleteIssue, fetchUsers, fetchComments, addComment, Comment } from '@/src/app/actions/issues'
import { getCurrentUser, logout } from '@/src/app/actions/auth'
import { ToastProvider, useToast } from '@/src/components/Toast'

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="section-label">{children}</div>
}

function DiffLine({ line }: { line: string }) {
  const lineNumber = line.match(/^\d+/)?.[0] ?? ''
  const body = lineNumber ? line.slice(lineNumber.length) : line
  const lineClass = body.includes('- ') ? 'diff-minus' : body.includes('+ ') ? 'diff-plus' : 'code-muted'

  return (
    <>
      <span className="line-number">{lineNumber}</span> <span className={lineClass}>{body}</span>
    </>
  )
}

function App() {
  const activePane = useHyprStore((state) => state.activePane)
  const selectedIssueId = useHyprStore((state) => state.selectedIssueId)
  const isDetailOpen = useHyprStore((state) => state.isDetailOpen)
  const isSearchOpen = useHyprStore((state) => state.isSearchOpen)
  const isSidebarCollapsed = useHyprStore((state) => state.isSidebarCollapsed)
  const activeView = useHyprStore((state) => state.activeView)
  const activeProjectSlug = useHyprStore((state) => state.activeProjectSlug)
  const searchQuery = useHyprStore((state) => state.searchQuery)
  const settingsView = useHyprStore((state) => state.settingsView)
  const viewMode = useHyprStore((state) => state.viewMode)
  const setIssueList = useHyprStore((state) => state.setIssueList)
  const setSelectedIssueId = useHyprStore((state) => state.setSelectedIssueId)
  const openSearch = useHyprStore((state) => state.openSearch)
  const closeSearch = useHyprStore((state) => state.closeSearch)
  const toggleSidebar = useHyprStore((state) => state.toggleSidebar)
  const setActiveView = useHyprStore((state) => state.setActiveView)
  const setActiveProjectSlug = useHyprStore((state) => state.setActiveProjectSlug)
  const setSearchQuery = useHyprStore((state) => state.setSearchQuery)
  const closeDetailPane = useHyprStore((state) => state.closeDetailPane)
  const setSettingsView = useHyprStore((state) => state.setSettingsView)
  const openSelectedIssue = useHyprStore((state) => state.openSelectedIssue)
  const toggleViewMode = useHyprStore((state) => state.toggleViewMode)

  useHyprBindings()

  const [issues, setIssues] = useState<IssueListItem[]>([])
  const [counts, setCounts] = useState({ inbox: 0, all: 0, closed: 0, assigned: 0 })
  const [detailedTicket, setDetailedTicket] = useState<IssueDetail | null>(null)
  const [userProfile, setUserProfile] = useState<{ initials: string; name: string } | null>(null)
  
  const [isNewIssueOpen, setIsNewIssueOpen] = useState(false)
  const [newIssueTitle, setNewIssueTitle] = useState('')
  const [newIssueDesc, setNewIssueDesc] = useState('')
  const [newIssueSeverity, setNewIssueSeverity] = useState<IssueSeverity>('P3')
  const [newIssueProjectId, setNewIssueProjectId] = useState(projects[0]?.id || '')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [users, setUsers] = useState<{id: string, name: string, initials: string}[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [commentText, setCommentText] = useState('')
  const [isPostingComment, setIsPostingComment] = useState(false)

  const { toast } = useToast()

  useEffect(() => {
    fetchUsers().then(setUsers)
  }, [])

  useEffect(() => {
    async function loadUser() {
      const profile = await getCurrentUser()
      if (profile) {
        setUserProfile(profile)
      }
    }
    loadUser()
  }, [])

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      async function loadIssues() {
        const res = await fetchInboxIssues({
          view: activeView,
          projectSlug: activeProjectSlug ?? undefined,
          query: searchQuery,
        })
        if (active) {
          setIssues(res)
          setIssueList(res)
        }
      }
      loadIssues()
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    }
  }, [activeView, activeProjectSlug, searchQuery, setIssueList])

  useEffect(() => {
    async function loadCounts() {
      const res = await fetchIssueCounts()
      setCounts(res)
    }
    loadCounts()
  }, [])

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (selectedIssueId) {
        fetchIssueById(selectedIssueId).then(data => { if (active) setDetailedTicket(data) })
        fetchComments(selectedIssueId).then(data => { if (active) setComments(data) })
      } else {
        if (active) {
          setDetailedTicket(null)
          setComments([])
        }
      }
    }, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    }
  }, [selectedIssueId])

  const filteredIssues = issues
  const selected = Math.max(0, filteredIssues.findIndex((item) => item.id === selectedIssueId))
  const ticket = filteredIssues[selected] ?? filteredIssues[0] ?? null
  const queueLabel = activeView === 'all' ? 'ALL ISSUES' : activeView === 'assigned' ? 'ASSIGNED' : 'INBOX'
  const projectLabel = activeProjectSlug ? ` / ${activeProjectSlug.toUpperCase()}` : ' / TRIAGE'

  return (
    <main className={`workspace ${isDetailOpen ? '' : 'detail-collapsed'} ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <header className="topbar">
        <div className="brand"><span className="brand-mark">+</span><span>HYPRBUG</span><span className="brand-version">/ LOCAL</span></div>
        <div className="topbar-center"><span className="live-dot" /> INCIDENT ROOM <span className="muted">·</span> {counts.inbox.toString().padStart(2, '0')} OPEN</div>
        <div className="topbar-actions">
          <button className="icon-button" aria-label="Search" onClick={openSearch}><Search size={15} /></button>
          <span className="topbar-user" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {userProfile?.initials || '..'}
            <span className="online" />
          </span>
          <button onClick={() => logout()} style={{ background: 'transparent', border: '1px solid var(--line-strong)', padding: '2px 6px', fontSize: '10px', color: 'var(--muted)', cursor: 'pointer' }}>
            LOGOUT
          </button>
        </div>
      </header>

      <div className="panes">
        <aside className="nav-pane">
          <div className="pane-heading"><span>WORKSPACE</span><button className="icon-button" aria-label="Collapse navigation" onClick={toggleSidebar}><PanelLeft size={14} /></button></div>
          <div className="workspace-name" onClick={() => toast('Workspace switching coming soon', 'info')} style={{ cursor: 'pointer' }}><span className="workspace-square">H</span><span>hypr-labs</span><ChevronDown size={13} /></div>
          <SectionLabel>Views</SectionLabel>
          <nav className="nav-list" aria-label="Views">
            <button className={`nav-item ${activeView === 'inbox' ? 'active' : ''}`} onClick={() => setActiveView('inbox')}><Inbox size={14} /> Inbox <span className="count">{counts.inbox.toString().padStart(2, '0')}</span></button>
            <button className={`nav-item ${activeView === 'assigned' ? 'active' : ''}`} onClick={() => setActiveView('assigned')}><CircleDot size={14} /> Assigned to me <span className="count">{counts.assigned.toString().padStart(2, '0')}</span></button>
            <button className={`nav-item ${activeView === 'all' ? 'active' : ''}`} onClick={() => setActiveView('all')}><Tag size={14} /> All issues <span className="count">{counts.all.toString().padStart(2, '0')}</span></button>
          </nav>
          <SectionLabel>Projects</SectionLabel>
          <div className="tree-list">
            {projects.map((project) => (
              <button key={project.slug} className={`tree-item ${activeProjectSlug === project.slug ? 'active' : ''}`} onClick={() => setActiveProjectSlug(activeProjectSlug === project.slug ? null : project.slug)}><ChevronRight size={12} /><Folder size={14} className={project.accent} /> {project.name} <span className="tree-count">--</span></button>
            ))}
            <button className="tree-item child"><GitBranch size={13} /> main</button>
          </div>
          <div className="nav-bottom"><button className={`nav-item ${settingsView === 'releases' ? 'active' : ''}`} onClick={() => setSettingsView(settingsView === 'releases' ? null : 'releases')}><Layers3 size={14} /> Releases</button><button className={`nav-item ${settingsView === 'settings' ? 'active' : ''}`} onClick={() => setSettingsView(settingsView === 'settings' ? null : 'settings')}><Settings2 size={14} /> Settings</button></div>
        </aside>

        <section className="queue-pane" aria-label="Issue queue">
          <div className="pane-heading">
            <span>{queueLabel} <span className="muted">{projectLabel}</span></span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="icon-button" aria-label="Toggle View" onClick={toggleViewMode} style={{ marginRight: '8px' }}>
                {viewMode === 'list' ? <Kanban size={14} /> : <LayoutList size={14} />}
              </button>
              <button className="plain-button" onClick={() => setIsNewIssueOpen(true)}>+ NEW ISSUE</button>
              <button className="filter-button" onClick={() => setActiveProjectSlug(null)} style={{ opacity: activeProjectSlug ? 1 : 0.35 }}>CLEAR <ChevronDown size={12} /></button>
            </div>
          </div>
          <div className="queue-meta"><span>{String(filteredIssues.length).padStart(2, '0')} ISSUES</span><span className="muted">SORT: RECENT</span></div>
          
          {viewMode === 'list' ? (
            <div className="ticket-list">
              {filteredIssues.map((item, index) => <button key={item.id} className={`ticket ${index === selected ? 'selected' : ''}`} onClick={() => { setSelectedIssueId(item.id); openSelectedIssue() }}><div className="ticket-top"><span className={`severity ${getIssueTone(item.severity)}`}>{item.severity}</span><span className="ticket-id">{item.issueKey}</span><span className="ticket-age">{formatIssueAge(item.createdAt)}</span></div><div className="ticket-title">{item.title}</div><div className="ticket-bottom"><span>{item.projectName}</span><div style={{ display: 'flex', gap: '8px' }}><span className="status-open">● {getStatusLabel(item.status)}</span>{item.assigneeInitials && <span style={{ background: 'var(--cyan)', color: '#000', padding: '0 4px', borderRadius: '2px', fontWeight: 'bold' }}>{item.assigneeInitials}</span>}</div></div></button>)}
              {filteredIssues.length === 0 && <div className="empty-state">NO ISSUES MATCH CURRENT FILTER</div>}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '16px', padding: '16px', overflowX: 'auto', height: '100%' }}>
              {/* Kanban columns */}
              {[
                { title: 'TO DO', statuses: ['triage', 'open'] },
                { title: 'IN PROGRESS', statuses: ['in_progress'] },
                { title: 'BLOCKED', statuses: ['blocked'] },
                { title: 'DONE', statuses: ['resolved', 'closed'] }
              ].map(col => (
                <div key={col.title} style={{ flex: '0 0 280px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--muted)', letterSpacing: '0.1em' }}>{col.title}</div>
                  {filteredIssues.filter(i => col.statuses.includes(i.status)).map(item => (
                    <div key={item.id} onClick={() => { setSelectedIssueId(item.id); openSelectedIssue() }} style={{ background: 'var(--background-raised)', border: item.id === selectedIssueId ? '1px solid var(--cyan)' : '1px solid var(--line)', padding: '12px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}>
                        <span className={`severity ${getIssueTone(item.severity)}`}>{item.severity}</span>
                        <span style={{ color: 'var(--muted)' }}>{item.issueKey}</span>
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 500 }}>{item.title}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10px' }}>
                        <span style={{ color: 'var(--muted)' }}>{item.projectName}</span>
                        {item.assigneeInitials && <span className="avatar">{item.assigneeInitials}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          <div className="queue-footer"><span><kbd>J</kbd><kbd>K</kbd> NAVIGATE</span><span><kbd>↵</kbd> OPEN</span></div>
        </section>

        {isDetailOpen && ticket && (() => {
          const isLoadingDetails = !detailedTicket || detailedTicket.id !== ticket.id;
          return (
          <section className={`detail-pane ${activePane === 'detail' ? 'focused' : ''}`} aria-label="Issue detail">
            <div className="detail-top">
              <div><span className={`severity ${getIssueTone(ticket.severity)}`}>{ticket.severity}</span> <span className="detail-id">{ticket.issueKey}</span></div>
              <div className="detail-actions">
                <select className="plain-button" style={{ background: 'transparent', border: '1px solid var(--line)', outline: 'none', appearance: 'none', cursor: 'pointer', paddingRight: '20px' }} value={ticket.assigneeId || ''} onChange={async (e) => {
                  const val = e.target.value || null
                  await assignIssue(ticket.id, val)
                  const u = users.find(x => x.id === val)
                  const newAssigneeId = val || undefined
                  if (detailedTicket && detailedTicket.id === ticket.id) {
                    setDetailedTicket({...detailedTicket, assigneeId: newAssigneeId, assigneeName: u?.name, assigneeInitials: u?.initials})
                  }
                  setIssues(issues.map(i => i.id === ticket.id ? {...i, assigneeId: newAssigneeId, assigneeName: u?.name, assigneeInitials: u?.initials} : i))
                  toast(val ? `Assigned to ${u?.name}` : 'Unassigned', 'success')
                  fetchIssueCounts().then(setCounts)
                }}>
                  <option value="" style={{ color: '#000' }}>UNASSIGNED</option>
                  {users.map(u => <option key={u.id} value={u.id} style={{ color: '#000' }}>ASSIGN: {u.name}</option>)}
                </select>
                <button className="plain-button" style={{ color: 'var(--red)' }} onClick={async () => {
                  await deleteIssue(ticket.id)
                  if (detailedTicket?.id === ticket.id) setDetailedTicket(null)
                  setIssues(issues.filter(i => i.id !== ticket.id))
                  fetchIssueCounts().then(setCounts)
                  toast('Issue deleted', 'success')
                }}>DELETE</button>
                <button className="close-button" aria-label="Close issue" onClick={closeDetailPane}><X size={14} /></button>
              </div>
            </div>
            <div className="issue-content">
              <div className="issue-kicker">ISSUE / {ticket.projectName.toUpperCase()}</div>
              <h1>{ticket.title}</h1>
              <div className="issue-author">
                <span className="avatar">{ticket.reporterInitials}</span>
                <span>Reported by <strong>{ticket.reporterName}</strong> · {formatIssueAge(ticket.createdAt)} ago</span>
                <select className="pill" style={{ background: 'transparent', outline: 'none', appearance: 'none', cursor: 'pointer' }} value={ticket.status} onChange={async (e) => {
                  const val = e.target.value as IssueStatus
                  await updateIssueStatus(ticket.id, val)
                  if (detailedTicket && detailedTicket.id === ticket.id) {
                    setDetailedTicket({...detailedTicket, status: val})
                  }
                  setIssues(issues.map(i => i.id === ticket.id ? {...i, status: val} : i))
                  fetchIssueCounts().then(setCounts)
                  toast(`Status → ${getStatusLabel(val)}`, 'success')
                }}>
                  <option value="triage" style={{ color: '#000' }}>Triage</option>
                  <option value="open" style={{ color: '#000' }}>Open</option>
                  <option value="in_progress" style={{ color: '#000' }}>In Progress</option>
                  <option value="blocked" style={{ color: '#000' }}>Blocked</option>
                  <option value="resolved" style={{ color: '#000' }}>Resolved</option>
                  <option value="closed" style={{ color: '#000' }}>Closed</option>
                </select>
              </div>
              
              <div style={{ display: 'flex', gap: '12px', marginTop: '12px', paddingBottom: '16px', borderBottom: '1px solid var(--line)' }}>
                <span className="pill" style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--background-raised)' }}>
                  <GitBranch size={12} style={{ color: 'var(--cyan)' }} /> 
                  <span style={{ color: 'var(--muted)' }}>fix/</span>{ticket.issueKey.toLowerCase()}
                </span>
                <span className="pill" style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--background-raised)' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--green)' }}></span>
                  CI/CD Passing
                </span>
                <span className="pill" style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--background-raised)' }}>
                  <FileCode2 size={12} />
                  PR #{(parseInt(ticket.issueKey.split('-')[1] || '0') * 3).toString().substring(0, 4)} Linked
                </span>
              </div>

              <div style={{ opacity: isLoadingDetails ? 0.4 : 1, transition: 'opacity 0.15s ease' }}>
                <div className="markdown"><p>{isLoadingDetails ? 'Loading description...' : detailedTicket?.description}</p>{!isLoadingDetails && detailedTicket?.reproSteps && <div className="callout"><span className="callout-label">REPRO</span><span>{detailedTicket.reproSteps}</span></div>}<h2>Stack trace</h2></div>
                <pre className="stack">{isLoadingDetails ? 'Loading stack trace...' : (detailedTicket?.stackTrace ?? 'No stack trace attached.')}</pre>

                {/* ─── COMMENTS / ACTIVITY ─── */}
                <div style={{ borderTop: '1px solid var(--line)', marginTop: '24px', paddingTop: '20px' }}>
                  <h2 style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: '0 0 16px' }}><MessageSquare size={13} /> ACTIVITY {!isLoadingDetails && `(${comments.length})`}</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                    {!isLoadingDetails && comments.length === 0 && <div style={{ color: 'var(--muted)', fontSize: '10px', letterSpacing: '.08em' }}>NO COMMENTS YET</div>}
                    {!isLoadingDetails && comments.map(c => (
                      <div key={c.id} style={{ borderLeft: '2px solid var(--line-strong)', paddingLeft: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                          <span className="avatar">{c.authorInitials}</span>
                          <strong style={{ fontSize: '11px' }}>{c.authorName}</strong>
                          <span style={{ color: 'var(--muted)', fontSize: '10px' }}>· {formatIssueAge(c.createdAt)} ago</span>
                        </div>
                        <div style={{ color: '#bac1c6', lineHeight: 1.6 }}>{c.body}</div>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={async (e) => {
                    e.preventDefault()
                    if (!commentText.trim() || !detailedTicket) return
                    setIsPostingComment(true)
                    try {
                      await addComment(detailedTicket.id, commentText.trim())
                      setCommentText('')
                      const updated = await fetchComments(detailedTicket.id)
                      setComments(updated)
                      toast('Comment added', 'success')
                    } catch (err: any) {
                      toast(err.message, 'error')
                    } finally {
                      setIsPostingComment(false)
                    }
                  }} style={{ display: 'flex', gap: '8px' }}>
                    <input value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Add a comment..." style={{ flex: 1, background: 'transparent', border: '1px solid var(--line-strong)', padding: '8px 10px', color: 'var(--foreground)', fontSize: '11px' }} disabled={isLoadingDetails} />
                    <button type="submit" disabled={isPostingComment || isLoadingDetails} style={{ background: 'var(--cyan)', color: '#001115', border: 'none', padding: '8px 14px', fontWeight: 700, fontSize: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}><Send size={11} /> SEND</button>
                  </form>
                </div>
              </div>
            </div>
            <div className="diff-pane" style={{ opacity: isLoadingDetails ? 0.4 : 1, transition: 'opacity 0.15s ease' }}>
              <div className="diff-heading"><span><FileCode2 size={14} /> SUGGESTED PATCH</span><span className="muted">patch.diff</span></div>
              <pre className="diff">{isLoadingDetails ? 'Loading patch...' : (detailedTicket?.suggestedPatchDiff ?? 'No suggested patch yet.').split('\n').map((line, index) => <span key={`${line}-${index}`}><DiffLine line={line} />{'\n'}</span>)}</pre>
              <div className="diff-footer"><span className="diff-status">● PATCH READY</span><button className="copy-diff-button" onClick={() => navigator.clipboard?.writeText(detailedTicket?.suggestedPatchDiff ?? '')}><TerminalSquare size={13} /> COPY DIFF</button></div>
            </div>
          </section>
          )
        })()}

        {settingsView && <section className="detail-pane focused" aria-label="Settings">
          <div className="detail-top"><div><span className="detail-id">{settingsView === 'releases' ? 'RELEASES' : 'SETTINGS'}</span></div><div className="detail-actions"><button className="close-button" aria-label="Close" onClick={() => setSettingsView(null)}><X size={14} /></button></div></div>
          <div className="issue-content">
            {settingsView === 'releases' && <>
              <div className="issue-kicker">RELEASES</div>
              <h1>Release History</h1>
              <div className="markdown">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ borderLeft: '2px solid var(--green)', paddingLeft: '14px' }}>
                    <div style={{ color: 'var(--green)', fontSize: '10px', letterSpacing: '.1em', marginBottom: '4px' }}>● LATEST</div>
                    <div style={{ color: 'var(--foreground)', fontWeight: 500, marginBottom: '4px' }}>v0.3.0-alpha</div>
                    <p style={{ margin: 0 }}>Supabase auth flow, assignee support, issue mutations (create / update / delete), keyboard-first triage.</p>
                  </div>
                  <div style={{ borderLeft: '2px solid var(--line-strong)', paddingLeft: '14px' }}>
                    <div style={{ color: 'var(--muted)', fontSize: '10px', letterSpacing: '.1em', marginBottom: '4px' }}>PREVIOUS</div>
                    <div style={{ color: 'var(--foreground)', fontWeight: 500, marginBottom: '4px' }}>v0.2.0-alpha</div>
                    <p style={{ margin: 0 }}>Initial issue viewer, project filtering, search palette, dark UI.</p>
                  </div>
                  <div style={{ borderLeft: '2px solid var(--line-strong)', paddingLeft: '14px' }}>
                    <div style={{ color: 'var(--muted)', fontSize: '10px', letterSpacing: '.1em', marginBottom: '4px' }}>PREVIOUS</div>
                    <div style={{ color: 'var(--foreground)', fontWeight: 500, marginBottom: '4px' }}>v0.1.0-alpha</div>
                    <p style={{ margin: 0 }}>Project scaffolding, database schema, seed data.</p>
                  </div>
                </div>
              </div>
            </>}
            {settingsView === 'settings' && <>
              <div className="issue-kicker">SETTINGS</div>
              <h1>Workspace Configuration</h1>
              <div className="markdown">
                <h2>PROFILE</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                  <span className="avatar" style={{ width: '32px', height: '32px', fontSize: '13px' }}>{userProfile?.initials || '..'}</span>
                  <div>
                    <div style={{ color: 'var(--foreground)', fontWeight: 500 }}>{userProfile?.name || 'Loading...'}</div>
                    <div style={{ color: 'var(--muted)', fontSize: '10px' }}>Workspace: hypr-labs</div>
                  </div>
                </div>
                <h2>PREFERENCES</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--line)' }}><span>Theme</span><span style={{ color: 'var(--cyan)' }}>Dark (default)</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--line)' }}><span>Default view</span><span style={{ color: 'var(--cyan)' }}>Inbox</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--line)' }}><span>Notifications</span><span style={{ color: 'var(--green)' }}>Enabled</span></div>
                </div>
                <h2>DANGER ZONE</h2>
                <button onClick={() => logout()} style={{ border: '1px solid var(--red)', background: 'transparent', color: 'var(--red)', padding: '8px 16px', cursor: 'pointer', fontSize: '11px', letterSpacing: '.05em' }}>SIGN OUT</button>
              </div>
            </>}
          </div>
        </section>}
      </div>
      {isSearchOpen && <div className="search-overlay" role="dialog" aria-label="Quick search"><div className="search-box"><Search size={16} /><input autoFocus value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search issues, projects, commands..." onKeyDown={(event) => { if (event.key === 'Escape') closeSearch() }} /><kbd>ESC</kbd></div></div>}

      {isNewIssueOpen && (
        <div className="search-overlay" style={{ zIndex: 20 }}>
          <div className="search-box" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '16px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>NEW ISSUE</h2>
              <button className="close-button" onClick={() => setIsNewIssueOpen(false)}><X size={14} /></button>
            </div>
            <form onSubmit={async (e) => {
              e.preventDefault()
              setIsSubmitting(true)
              try {
                const newId = await createIssue({
                  title: newIssueTitle,
                  projectId: newIssueProjectId,
                  severity: newIssueSeverity,
                  description: newIssueDesc,
                })
                setIsNewIssueOpen(false)
                setNewIssueTitle('')
                setNewIssueDesc('')
                fetchIssueCounts().then(setCounts)
                const res = await fetchInboxIssues({ view: activeView, projectSlug: activeProjectSlug ?? undefined, query: searchQuery })
                setIssues(res)
                setIssueList(res)
                setSelectedIssueId(newId)
              } catch (err: any) {
                toast(err.message, 'error')
              } finally {
                setIsSubmitting(false)
              }
            }} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input required value={newIssueTitle} onChange={e => setNewIssueTitle(e.target.value)} placeholder="Issue title..." style={{ background: 'transparent', border: '1px solid var(--line-strong)', padding: '10px', color: 'var(--foreground)' }} />
              <textarea value={newIssueDesc} onChange={e => setNewIssueDesc(e.target.value)} placeholder="Description (Markdown supported)" rows={4} style={{ background: 'transparent', border: '1px solid var(--line-strong)', padding: '10px', color: 'var(--foreground)', resize: 'vertical' }} />
              <div style={{ display: 'flex', gap: '12px' }}>
                <select value={newIssueProjectId} onChange={e => setNewIssueProjectId(e.target.value)} style={{ flex: 1, background: 'transparent', border: '1px solid var(--line-strong)', padding: '10px', color: 'var(--foreground)' }}>
                  {projects.map(p => <option key={p.id} value={p.id} style={{ color: '#000' }}>{p.name}</option>)}
                </select>
                <select value={newIssueSeverity} onChange={e => setNewIssueSeverity(e.target.value as IssueSeverity)} style={{ flex: 1, background: 'transparent', border: '1px solid var(--line-strong)', padding: '10px', color: 'var(--foreground)' }}>
                  <option value="P1" style={{ color: '#000' }}>P1 - Critical</option>
                  <option value="P2" style={{ color: '#000' }}>P2 - High</option>
                  <option value="P3" style={{ color: '#000' }}>P3 - Normal</option>
                </select>
              </div>
              <button type="submit" disabled={isSubmitting} style={{ background: 'var(--cyan)', color: '#000', padding: '10px', fontWeight: 'bold', border: 'none', cursor: 'pointer', marginTop: '8px' }}>
                {isSubmitting ? 'CREATING...' : 'CREATE ISSUE'}
              </button>
            </form>
          </div>
        </div>
      )}

    </main>
  )
}

export default function WrappedApp() {
  return (
    <ToastProvider>
      <App />
    </ToastProvider>
  )
}
