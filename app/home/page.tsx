import Link from 'next/link'

export const metadata = {
  title: 'HyprBug — Brutally Fast Bug Triage for Engineering Teams',
  description: 'HyprBug is a keyboard-first incident triage workspace. Triage bugs 10× faster with AI-powered patch suggestions, real-time collaboration, and zero context switching.',
}

function GridBg() {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
      backgroundImage: `
        linear-gradient(rgba(0,217,255,0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0,217,255,0.03) 1px, transparent 1px)
      `,
      backgroundSize: '60px 60px',
    }} />
  )
}

function GlowOrb({ color, top, left, size }: { color: string; top: string; left: string; size: string }) {
  return (
    <div style={{
      position: 'absolute', top, left, width: size, height: size,
      background: `radial-gradient(circle, ${color}22 0%, transparent 70%)`,
      borderRadius: '50%', pointerEvents: 'none', filter: 'blur(60px)',
    }} />
  )
}

export default function HomePage() {
  return (
    <div style={{
      minHeight: '100vh', background: '#050505', color: '#e9edf0',
      fontFamily: "'Geist Mono', 'SFMono-Regular', Consolas, monospace",
      fontSize: '12px', lineHeight: 1.45, position: 'relative', overflow: 'hidden',
    }}>
      <GridBg />
      <GlowOrb color="#00d9ff" top="-200px" left="20%" size="600px" />
      <GlowOrb color="#9d7cff" top="400px" left="70%" size="500px" />
      <GlowOrb color="#00d9ff" top="1200px" left="10%" size="400px" />

      {/* ─── NAV ─── */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 clamp(16px, 4vw, 48px)', height: '56px',
        borderBottom: '1px solid #252a2f',
        background: 'rgba(5,5,5,0.85)', backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, letterSpacing: '.08em' }}>
          <span style={{ color: '#00d9ff', fontSize: '20px', lineHeight: 0 }}>+</span>
          <span>HYPRBUG</span>
        </div>
        <nav style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
          <a href="#features" style={{ color: '#737b82', textDecoration: 'none', letterSpacing: '.08em', fontSize: '11px' }}>FEATURES</a>
          <a href="#how-it-works" style={{ color: '#737b82', textDecoration: 'none', letterSpacing: '.08em', fontSize: '11px' }}>HOW IT WORKS</a>
          <a href="#stats" style={{ color: '#737b82', textDecoration: 'none', letterSpacing: '.08em', fontSize: '11px' }}>IMPACT</a>
          <Link href="/login" style={{
            background: '#00d9ff', color: '#001115', padding: '6px 16px',
            fontWeight: 700, fontSize: '10px', letterSpacing: '.1em',
            textDecoration: 'none', border: 'none',
          }}>GET STARTED</Link>
        </nav>
      </header>

      {/* ─── HERO ─── */}
      <section style={{
        position: 'relative', zIndex: 1,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        textAlign: 'center', padding: '120px 24px 80px', maxWidth: '900px', margin: '0 auto',
      }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          border: '1px solid #252a2f', padding: '4px 14px', marginBottom: '28px',
          fontSize: '10px', letterSpacing: '.1em', color: '#737b82',
        }}>
          <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#50e3a4', boxShadow: '0 0 8px #50e3a477' }} />
          NOW IN ALPHA
        </div>
        <h1 style={{
          fontSize: 'clamp(36px, 6vw, 72px)', fontWeight: 600,
          lineHeight: 1.05, letterSpacing: '-.05em', margin: '0 0 24px',
          background: 'linear-gradient(135deg, #e9edf0 30%, #00d9ff 70%, #9d7cff)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          Triage bugs at the<br />speed of thought
        </h1>
        <p style={{
          fontSize: '14px', lineHeight: 1.7, color: '#737b82', maxWidth: '540px', margin: '0 0 40px',
        }}>
          HyprBug is a keyboard-first incident triage workspace for engineering teams.
          Navigate, assign, and resolve issues without ever touching your mouse.
          AI-powered patch suggestions included.
        </p>
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link href="/login" style={{
            background: '#00d9ff', color: '#001115', padding: '12px 32px',
            fontWeight: 700, fontSize: '11px', letterSpacing: '.1em',
            textDecoration: 'none', border: 'none', boxShadow: '0 0 30px #00d9ff44',
          }}>START TRIAGING →</Link>
          <a href="#features" style={{
            border: '1px solid #3a4148', color: '#e9edf0', padding: '12px 32px',
            fontWeight: 500, fontSize: '11px', letterSpacing: '.1em',
            textDecoration: 'none', background: 'transparent',
          }}>SEE FEATURES</a>
        </div>

        {/* Terminal Preview */}
        <div style={{
          marginTop: '80px', width: '100%', maxWidth: '700px',
          border: '1px solid #252a2f', background: '#0a0d0f',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(0,217,255,0.05)',
        }}>
          <div style={{
            height: '32px', display: 'flex', alignItems: 'center', gap: '6px',
            padding: '0 12px', borderBottom: '1px solid #252a2f',
          }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ff4d57' }} />
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ffb84d' }} />
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#50e3a4' }} />
            <span style={{ marginLeft: 'auto', color: '#737b82', fontSize: '10px', letterSpacing: '.08em' }}>INCIDENT ROOM</span>
          </div>
          <pre style={{
            padding: '20px', margin: 0, fontSize: '11px', lineHeight: 1.8,
            color: '#bac1c6', overflow: 'auto',
          }}>
{`  > hypr triage --inbox
  
  P1  HYP-482   Hydration mismatch on settings route
  P2  HYP-481   Command palette loses focus after action
  P1  HYP-479   Webhook retries do not respect backoff
  P2  HYP-476   Safari clips virtualized issue list
  
  `}<span style={{ color: '#00d9ff' }}>▌</span>{` 4 issues triaged · 0 remaining · avg 12s/issue`}
          </pre>
        </div>

        {/* Product Screenshot */}
        <div style={{
          display: 'block', marginTop: '40px', width: '100%', maxWidth: '900px',
          border: '1px solid #252a2f', background: '#0a0d0f',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(0,217,255,0.05)',
          overflow: 'hidden', position: 'relative', textDecoration: 'none'
        }}>
          <div style={{
            height: '32px', display: 'flex', alignItems: 'center', gap: '6px',
            padding: '0 12px', borderBottom: '1px solid #252a2f',
          }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ff4d57' }} />
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ffb84d' }} />
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#50e3a4' }} />
            <span style={{ marginLeft: 'auto', color: '#737b82', fontSize: '10px', letterSpacing: '.08em' }}>HYPRBUG — INTERACTIVE DEMO</span>
          </div>
          
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/demo-tour.webp" alt="HyprBug Keyboard Navigation Demo" style={{ width: '100%', display: 'block' }} />
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section id="features" style={{
        position: 'relative', zIndex: 1,
        padding: '100px 24px', maxWidth: '1000px', margin: '0 auto',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <div style={{ color: '#00d9ff', fontSize: '10px', letterSpacing: '.15em', marginBottom: '12px' }}>FEATURES</div>
          <h2 style={{ fontSize: 'clamp(24px, 3.5vw, 40px)', fontWeight: 500, letterSpacing: '-.03em', margin: 0 }}>
            Built for speed. Designed for focus.
          </h2>
        </div>

        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1px', background: '#252a2f',
        }}>
          {[
            { icon: '⌨️', title: 'KEYBOARD-FIRST', desc: 'Navigate, triage, and assign with J/K/Enter. Your hands never leave the keyboard.' },
            { icon: '🤖', title: 'AI PATCH SUGGESTIONS', desc: 'Get instant diff patches generated from stack traces and error context.' },
            { icon: '👥', title: 'TEAM ASSIGNMENT', desc: 'Assign issues to teammates with a single keystroke. See who owns what.' },
            { icon: '⚡', title: 'REAL-TIME TRIAGE', desc: 'Issues stream in live. Status updates propagate instantly across the workspace.' },
            { icon: '🔍', title: 'INSTANT SEARCH', desc: 'Fuzzy search across all issues, projects, and stack traces. Press / to activate.' },
            { icon: '🎯', title: 'ZERO CONTEXT SWITCH', desc: 'View issue details, stack traces, and patches in a single pane — no tab juggling.' },
          ].map((f, i) => (
            <div key={i} style={{
              background: '#0a0d0f', padding: '32px 24px',
              display: 'flex', flexDirection: 'column', gap: '12px',
            }}>
              <span style={{ fontSize: '24px' }}>{f.icon}</span>
              <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '.1em', color: '#e9edf0' }}>{f.title}</div>
              <p style={{ margin: 0, color: '#737b82', lineHeight: 1.65 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how-it-works" style={{
        position: 'relative', zIndex: 1,
        padding: '80px 24px 100px', maxWidth: '800px', margin: '0 auto',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <div style={{ color: '#9d7cff', fontSize: '10px', letterSpacing: '.15em', marginBottom: '12px' }}>HOW IT WORKS</div>
          <h2 style={{ fontSize: 'clamp(24px, 3.5vw, 40px)', fontWeight: 500, letterSpacing: '-.03em', margin: 0 }}>
            Three steps to incident zero
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
          {[
            { step: '01', title: 'Connect your project', desc: 'Link your GitHub repo, error tracker, or custom webhook. Issues flow into HyprBug automatically.', color: '#00d9ff' },
            { step: '02', title: 'Triage at speed', desc: 'Use keyboard shortcuts to navigate issues, view stack traces, assign to teammates, and change status — all in one screen.', color: '#9d7cff' },
            { step: '03', title: 'Apply the patch', desc: 'HyprBug generates a suggested diff from each issue\'s context. Copy it, apply it, ship the fix.', color: '#50e3a4' },
          ].map((s, i) => (
            <div key={i} style={{
              display: 'grid', gridTemplateColumns: '60px 1fr', gap: '20px',
              padding: '32px 0',
              borderBottom: i < 2 ? '1px solid #252a2f' : 'none',
            }}>
              <div style={{
                fontSize: '28px', fontWeight: 700, color: s.color,
                letterSpacing: '-.03em', opacity: 0.6,
              }}>{s.step}</div>
              <div>
                <h3 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 600, letterSpacing: '-.02em' }}>{s.title}</h3>
                <p style={{ margin: 0, color: '#737b82', lineHeight: 1.65 }}>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── STATS ─── */}
      <section id="stats" style={{
        position: 'relative', zIndex: 1,
        padding: '80px 24px', borderTop: '1px solid #252a2f', borderBottom: '1px solid #252a2f',
      }}>
        <div style={{
          maxWidth: '900px', margin: '0 auto',
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '40px', textAlign: 'center',
        }}>
          {[
            { value: '10×', label: 'FASTER TRIAGE', color: '#00d9ff' },
            { value: '< 12s', label: 'AVG ISSUE TIME', color: '#9d7cff' },
            { value: '0', label: 'CONTEXT SWITCHES', color: '#50e3a4' },
            { value: '100%', label: 'KEYBOARD DRIVEN', color: '#ffb84d' },
          ].map((s, i) => (
            <div key={i}>
              <div style={{
                fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 700,
                letterSpacing: '-.04em', color: s.color,
                textShadow: `0 0 30px ${s.color}33`,
              }}>{s.value}</div>
              <div style={{ color: '#737b82', fontSize: '10px', letterSpacing: '.15em', marginTop: '8px' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section style={{
        position: 'relative', zIndex: 1,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        textAlign: 'center', padding: '100px 24px',
      }}>
        <h2 style={{
          fontSize: 'clamp(24px, 4vw, 44px)', fontWeight: 600,
          letterSpacing: '-.04em', margin: '0 0 16px',
        }}>
          Ready to ship fixes faster?
        </h2>
        <p style={{ color: '#737b82', fontSize: '13px', maxWidth: '400px', margin: '0 0 32px', lineHeight: 1.65 }}>
          Join teams already triaging bugs at terminal speed.
        </p>
        <Link href="/login" style={{
          background: '#00d9ff', color: '#001115', padding: '14px 40px',
          fontWeight: 700, fontSize: '12px', letterSpacing: '.1em',
          textDecoration: 'none', border: 'none',
          boxShadow: '0 0 40px #00d9ff33',
        }}>START FOR FREE →</Link>
      </section>

      {/* ─── FOOTER ─── */}
      <footer style={{
        borderTop: '1px solid #252a2f', padding: '40px 24px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        maxWidth: '1000px', margin: '0 auto', flexWrap: 'wrap', gap: '16px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, letterSpacing: '.08em' }}>
          <span style={{ color: '#00d9ff', fontSize: '16px', lineHeight: 0 }}>+</span>
          <span style={{ fontSize: '11px' }}>HYPRBUG</span>
          <span style={{ color: '#737b82', fontSize: '10px' }}>© 2026</span>
        </div>
        <div style={{ display: 'flex', gap: '24px', color: '#737b82', fontSize: '10px', letterSpacing: '.08em' }}>
          <span>TERMS</span>
          <span>PRIVACY</span>
          <span>DOCS</span>
          <a href="https://github.com" target="_blank" rel="noopener" style={{ color: '#737b82', textDecoration: 'none' }}>GITHUB</a>
        </div>
      </footer>
    </div>
  )
}
