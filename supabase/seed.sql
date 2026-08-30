-- HyprBug demo data.
-- This seed mirrors the v0 UI so local demos and Supabase-backed demos tell
-- the same story.

insert into auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change_token_current,
  email_change,
  phone,
  phone_change,
  phone_change_token,
  reauthentication_token
)
values
  (
    '11111111-1111-4111-8111-111111111111',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'surya@hyprbug.io',
    '$2a$10$Wf4qk74vFXW7.umv4DWlW.CfOBIif0cY5Ww95QkxH0MfqOy4Uu48i',
    now(),
    now(),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"name":"surya"}',
    '', '', '', '', '', '111', '', '', ''
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'alice@hyprbug.io',
    '$2a$10$Wf4qk74vFXW7.umv4DWlW.CfOBIif0cY5Ww95QkxH0MfqOy4Uu48i',
    now(),
    now(),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"name":"alice"}',
    '', '', '', '', '', '222', '', '', ''
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'bob@hyprbug.io',
    '$2a$10$Wf4qk74vFXW7.umv4DWlW.CfOBIif0cY5Ww95QkxH0MfqOy4Uu48i',
    now(),
    now(),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"name":"bob"}',
    '', '', '', '', '', '333', '', '', ''
  )
on conflict (id) do nothing;

insert into auth.identities (
  id,
  provider_id,
  user_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
values
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', '{"sub":"11111111-1111-4111-8111-111111111111","name":"surya","email":"surya@hyprbug.io","email_verified":true,"phone_verified":false}'::jsonb, 'email', now(), now(), now()),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222', '{"sub":"22222222-2222-4222-8222-222222222222","name":"alice","email":"alice@hyprbug.io","email_verified":true,"phone_verified":false}'::jsonb, 'email', now(), now(), now()),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', '{"sub":"33333333-3333-4333-8333-333333333333","name":"bob","email":"bob@hyprbug.io","email_verified":true,"phone_verified":false}'::jsonb, 'email', now(), now(), now())
on conflict (provider_id, provider) do nothing;

insert into public.users (id, name, initials)
values
  ('11111111-1111-4111-8111-111111111111', 'Surya (Dev Lead)', 'SU'),
  ('22222222-2222-4222-8222-222222222222', 'Alice (Triager)', 'AL'),
  ('33333333-3333-4333-8333-333333333333', 'Bob (Security)', 'BO')
on conflict (id) do update
set name = excluded.name,
    initials = excluded.initials;

insert into public.projects (id, name, slug)
values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'hypr-web', 'hypr-web'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'hypr-api', 'hypr-api'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'hypr-design', 'hypr-design')
on conflict (slug) do update
set name = excluded.name;

insert into public.issues (
  id,
  issue_key,
  project_id,
  reporter_id,
  assignee_id,
  title,
  status,
  severity,
  description,
  repro_steps,
  stack_trace,
  suggested_patch_diff,
  created_at
)
values
  (
    '48248248-2482-4482-8482-482482482482',
    'HYP-482',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    '22222222-2222-4222-8222-222222222222',
    '11111111-1111-4111-8111-111111111111',
    'Hydration mismatch on settings route',
    'open',
    'P1',
    'Production is throwing a hydration error when navigating directly to the settings route. It only reproduces when the account_switcher flag is enabled. The server renders the empty state, then the client immediately resolves the active account and paints the switcher.',
    'Open /settings with a cold cache while account_switcher is enabled. Check the browser console after the first paint.',
    'Error: Hydration failed because the initial UI does not match\n  at throwOnHydrationMismatch (react-dom.development.js:12507)\n  at tryToClaimNextHydratableInstance (react-dom.development.js:12520)\n  at updateHostComponent (react-dom.development.js:19931)\n  at AccountSwitcher (account-switcher.tsx:42:18)\n  at renderWithHooks (react-dom.development.js:16305)',
    '40   const account = useAccount()\n41   if (!account) return null\n42 - return <Switcher account={account} />\n42 + return account ? <Switcher account={account} /> : null\n43 }',
    now() - interval '12 minutes'
  ),
  (
    '48148148-1481-4481-8481-481481481481',
    'HYP-481',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    '22222222-2222-4222-8222-222222222222',
    '11111111-1111-4111-8111-111111111111',
    'Command palette loses focus after action',
    'open',
    'P2',
    'The command palette blurs after a quick action completes, forcing keyboard users to click before entering the next command.',
    'Open command palette, run Assign to me, then immediately type another command.',
    'FocusTrapError: active element moved outside palette\n  at CommandPalette.restoreFocus (command-palette.tsx:88:11)\n  at runCommand (commands.ts:144:7)',
    '86 - await command.run()\n87 - inputRef.current?.blur()\n86 + await command.run()\n87 + inputRef.current?.focus()',
    now() - interval '34 minutes'
  ),
  (
    '47947947-9479-4479-8479-479479479479',
    'HYP-479',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    'Webhook retries do not respect backoff',
    'blocked',
    'P1',
    'Failed webhook deliveries retry immediately instead of using exponential backoff, causing noisy duplicate events for downstream integrations.',
    'Register a failing webhook endpoint, trigger three events, and inspect retry timestamps.',
    'RetryPolicyViolation: expected delay >= 30000ms, received 500ms\n  at scheduleRetry (webhooks/retry.ts:67:9)',
    '65 - const delay = DEFAULT_RETRY_DELAY\n66 + const delay = getBackoffDelay(attempt)\n67   await queue.enqueue(job, { delay })',
    now() - interval '1 hour'
  ),
  (
    '47647647-6476-4476-8476-476476476476',
    'HYP-476',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    '11111111-1111-4111-8111-111111111111',
    null,
    'Safari clips virtualized issue list',
    'in_progress',
    'P2',
    'The virtualized queue clips the final item in Safari when the detail pane is open and the viewport height is below 760px.',
    'Open Inbox in Safari, resize below 760px high, navigate to the bottom with j.',
    'ResizeObserver loop completed with undelivered notifications\n  at VirtualQueue.measure (virtual-queue.tsx:112:15)',
    '110 - height: calc(100vh - 88px)\n110 + min-height: 0\n111 + height: 100%',
    now() - interval '3 hours'
  ),
  (
    '47047047-0470-4470-8470-470470470470',
    'HYP-470',
    'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    '33333333-3333-4333-8333-333333333333',
    null,
    'Dark mode token missing in email preview',
    'triage',
    'P3',
    'Email preview renders the correct layout but misses the dark mode background token in the design review panel.',
    'Open Design previews, switch to dark mode, inspect the first incident digest.',
    null,
    '12 + --email-preview-bg: var(--background)',
    now() - interval '6 hours'
  ),
  (
    '46646646-6466-4466-8466-466466466466',
    'HYP-466',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    '33333333-3333-4333-8333-333333333333',
    '33333333-3333-4333-8333-333333333333',
    'Remove stale feature flag telemetry',
    'resolved',
    'P3',
    'Telemetry still emits legacy feature flag events after rollout completed, polluting the release dashboard.',
    'Run the event collector in staging and filter for feature_flag.legacy.enabled.',
    null,
    '21 - emit("feature_flag.legacy.enabled")\n21 + // Removed stale flag telemetry after permanent rollout.',
    now() - interval '1 day'
  )
on conflict (issue_key) do update
set title = excluded.title,
    status = excluded.status,
    severity = excluded.severity,
    description = excluded.description,
    repro_steps = excluded.repro_steps,
    stack_trace = excluded.stack_trace,
    suggested_patch_diff = excluded.suggested_patch_diff,
    created_at = excluded.created_at;
