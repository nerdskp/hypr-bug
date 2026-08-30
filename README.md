<div align="center">
  <img src="public/dashboard-preview.png" alt="HyprBug Dashboard" width="100%" />

  <h1>HyprBug 🐛⚡</h1>
  <p><strong>Triage bugs at the speed of thought. A keyboard-first incident workspace for elite engineering teams.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" alt="Next.js" />
    <img src="https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase" alt="Supabase" />
    <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript" alt="TypeScript" />
  </p>
</div>

---

## 🚀 The Vision

In modern engineering organizations, bug tracking tools have become bloated, slow, and overly complex. Engineers spend more time navigating through menus, fighting with Jira workflows, and waiting for heavy single-page applications to load than they do actually fixing the bugs.

**HyprBug** is the antidote. Built entirely around speed, focus, and keyboard-driven workflows, HyprBug allows engineers to navigate, assign, and resolve issues without their hands ever leaving the keyboard. 

We strip away the noise and give you a brutalist, high-performance workspace that respects your time.

## ✨ Core Features

* **⌨️ Keyboard-First Architecture:** Navigate through issues with `J` and `K`. Open details with `Enter`. Close with `Esc`. Zero context switching required.
* **🤖 AI Patch Suggestions:** (Concept) Instant diff patches generated from stack traces and error context.
* **👥 Real-Time Collaboration:** Assign issues to teammates instantly. See status updates propagate across the workspace without a page refresh.
* **💬 Integrated Activity Feed:** Contextual comments and activity timeline directly within the issue pane. 
* **🌑 Premium Dark Mode:** A meticulously crafted brutalist dark theme designed to reduce eye strain during late-night debugging sessions.
* **⚡ Blazing Fast SSR:** Built on Next.js App Router for instant page loads and seamless transitions.

---

## 🏗️ Architecture & Data Flow

HyprBug relies on a modern, decoupled architecture leveraging Next.js Server Components, Supabase PostgreSQL, and Zustand for highly responsive client-side state management.

```mermaid
graph TD
    %% User Actions
    User((Engineer))
    
    %% Frontend Layer
    subgraph Frontend [Next.js Client & Server]
        Landing[Landing Page /home]
        AuthUI[Login / Signup Form]
        Dashboard[3-Pane Dashboard /]
        Store[Zustand State Manager]
        ServerActions[Next.js Server Actions]
    end
    
    %% Backend Layer
    subgraph Backend [Supabase Backend]
        Auth[Supabase Auth]
        PostgreSQL[(PostgreSQL Database)]
        
        subgraph Tables
            Users[Users Table]
            Projects[Projects Table]
            Issues[Issues Table]
            Comments[Comments Table]
        end
    end

    %% Flow
    User -->|Visits| Landing
    User -->|Authenticates| AuthUI
    AuthUI -->|Validates via SSR Middleware| Auth
    Auth -->|Returns Session| Dashboard
    
    User -->|Keypress J/K| Store
    Store -->|Updates UI State| Dashboard
    
    User -->|Updates Issue / Comments| ServerActions
    ServerActions -->|PostgREST API| PostgreSQL
    
    PostgreSQL --> Users
    PostgreSQL --> Projects
    PostgreSQL --> Issues
    PostgreSQL --> Comments
```

### Application State Lifecycle

1. **Hydration:** On initial load, Next.js Server Actions fetch the user's session and the initial state of the inbox (unresolved issues). 
2. **Client State:** Zustand takes over the UI state (sidebar collapsed state, active views, currently selected issue ID).
3. **Optimistic Updates:** When a user assigns an issue or changes its status, Zustand updates the local UI instantly while the Next.js Server Action makes the asynchronous call to Supabase in the background.

---

## 🛠️ Tech Stack Deep Dive

### Frontend
* **Framework:** [Next.js 14](https://nextjs.org/) (App Router)
* **Styling:** Vanilla CSS with custom CSS variables (ensuring zero-runtime CSS overhead for maximum performance)
* **Icons:** [Lucide React](https://lucide.dev/)
* **State Management:** [Zustand](https://github.com/pmndrs/zustand) (Minimal, un-opinionated state management)

### Backend (BaaS)
* **Database:** [Supabase](https://supabase.com/) (PostgreSQL)
* **Authentication:** Supabase Auth (Email/Password) with SSR integration via `@supabase/ssr`
* **API:** Next.js Server Actions (direct database interactions without intermediate API routes)

---

## 📂 Project Structure

```text
hypr-bug/
├── app/
│   ├── home/           # Public landing page
│   ├── login/          # Authentication flows
│   ├── globals.css     # Design system tokens and styling
│   ├── layout.tsx      # Root layout
│   └── page.tsx        # Main application dashboard
├── src/
│   ├── app/actions/    # Next.js Server Actions (DB operations)
│   ├── components/     # Reusable UI components (Toast, etc.)
│   ├── lib/            # Utilities and constants
│   └── store/          # Zustand state management
├── supabase/
│   ├── migrations/     # SQL schema migrations
│   └── seed.sql        # Initial mock data for development
└── middleware.ts       # Route protection and session management
```

---

## 🏁 Getting Started (Local Development)

Want to run HyprBug locally? Follow these steps.

### Prerequisites
* Node.js (v18 or higher)
* npm, pnpm, or yarn
* Docker (required for running Supabase locally)
* Supabase CLI (`npm install -g supabase`)

### 1. Clone the repository
```bash
git clone https://github.com/nerdskp/hypr-bug.git
cd hypr-bug
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the local database
HyprBug uses the Supabase CLI to run a local instance of PostgreSQL and Auth.
```bash
supabase start
```
*This command will output your local API keys. You don't need to copy them manually, as Next.js will automatically pick up the environment variables from local development.*

### 4. Apply Database Migrations & Seed Data
```bash
supabase db reset
```
*This sets up the `users`, `projects`, `issues`, and `comments` tables, applies Row Level Security (RLS) policies, and injects mock data.*

### 5. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result. You can log in using the seed credentials:
* **Email:** `demo@hyprbug.io`
* **Password:** `password123`

---

## 🤖 GitHub Automation (Bots)

We utilize standard GitHub bots to keep the repository clean and secure:

* **Dependabot:** Automatically creates pull requests to keep dependencies secure and up-to-date.
* **Stale Bot:** Automatically closes issues and PRs that have been inactive for over 30 days to keep the backlog manageable.

*(See the `.github` directory for configuration files).*

---

## 🤝 Contributing

We welcome contributions! Especially for hackathons.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 👥 Core Contributors

* **[@nerdskp](https://github.com/nerdskp)** - Lead Developer / Creator

---

<div align="center">
  <p>Built with ❤️ during the CloneFest Hackathon.</p>
</div>
