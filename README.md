# Tutorly

Tutorly is a voice tutor you talk to. You create a tutor for a subject, give it your class notes if you have them, and then have an actual spoken conversation with it. When the call ends you get the full transcript and a short summary with the key points.

Live: [tutorly-live.vercel.app](https://tutorly-ai.vercel.app)

![Landing page](docs/screenshots/landing.png)

## What it does

You pick a subject (maths, science, history, language, coding or economics), write the topic you want to cover, and choose a voice, a teaching style and how long the session should be. That's your companion. Start a session and it talks to you like a tutor would: you ask questions out loud, it explains, you interrupt, it adjusts.

If you upload notes, the tutor searches them while you talk. Ask "what's the memory trick in my notes?" and it answers from your notes, not from general knowledge. PDFs, .txt and .md files all work, or you can paste text.

After each session Tutorly saves the transcript and writes a summary, so you can look back at what you covered.

There's a free plan with 15 voice minutes a month and a Pro plan with 300. Payments go through Stripe, which runs in test mode on the live site.

## Features

**Companions**

- Create, edit and delete companions with a subject, topic, voice, teaching style and session length
- Make a companion public so others can find it in the library, or keep it private
- Search the library by name or topic and filter by subject
- Bookmark companions you want to come back to

**Voice sessions**

- Real-time voice conversations through Vapi, with a live transcript on screen
- Mute and end the call at any time
- Sessions stop automatically when you run out of minutes
- When the call ends you land on the session page, which updates on its own once the transcript and summary are saved

**Your notes**

- Upload a PDF (up to 5 MB), a .txt or .md file, or paste notes
- Notes are split into chunks, embedded with Gemini and stored in Postgres with pgvector
- During a call the tutor searches them with a tool call and answers from what it finds
- PDFs are stored privately in Supabase Storage and can be opened again from the companion page

**Summaries and history**

- Every session keeps its transcript, duration and date
- Gemini writes a short summary and a few key points after each call
- The dashboard shows your recent sessions and how many minutes you have left

**Accounts and billing**

- Sign up with email and password or with Google
- Email confirmation and password reset
- Free and Pro plans with monthly voice minutes and a companion limit on the free plan
- Stripe Checkout for upgrading and the Stripe customer portal for cancelling or changing cards
- Pro minutes reset with the billing period, free minutes on the 1st of each month

## Screenshots

### Sign in and sign up

| Sign in                                       | Sign up                                       |
| --------------------------------------------- | --------------------------------------------- |
| ![Sign in page](docs/screenshots/sign-in.png) | ![Sign up page](docs/screenshots/sign-up.png) |

### Dashboard

Minutes used this month and your latest sessions.

![Dashboard](docs/screenshots/dashboard.png)

### Companion library

Public companions from everyone, plus your own private ones.

![Companion library](docs/screenshots/library.png)

| My companions                                        | Bookmarks                                                |
| ---------------------------------------------------- | -------------------------------------------------------- |
| ![My companions](docs/screenshots/my-companions.png) | ![Bookmarked companions](docs/screenshots/bookmarks.png) |

### Creating a companion

![Create a companion form](docs/screenshots/new-companion.png)

### Companion page and notes

| Companion with notes                                                  | Adding notes                                        |
| --------------------------------------------------------------------- | --------------------------------------------------- |
| ![Companion page with uploaded notes](docs/screenshots/companion.png) | ![Add notes dialog](docs/screenshots/add-notes.png) |

### Session room

Where the call happens. The transcript appears under the tutor while you talk.

![Session room before a call](docs/screenshots/session-room.png)

### Sessions

| All sessions                                    | Session summary and transcript                                                       |
| ----------------------------------------------- | ------------------------------------------------------------------------------------ |
| ![Sessions list](docs/screenshots/sessions.png) | ![Session details with summary and transcript](docs/screenshots/session-details.png) |

### Billing and account

| Billing                                                               | Account menu                                                           |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| ![Billing page with Free and Pro plans](docs/screenshots/billing.png) | ![Account menu on the landing page](docs/screenshots/account-menu.png) |

## Tech stack

- **Next.js 16** (App Router, Server Actions, Cache Components) with **React 19** and **TypeScript**
- **Supabase**: Auth (email and Google), Postgres with row level security, Storage for PDFs, Realtime for live updates, pgvector for note search and pg_cron for cleaning up stuck sessions
- **Vapi** for the voice calls (Deepgram for speech to text, ElevenLabs voices)
- **Google Gemini** for embeddings and session summaries
- **Stripe** for subscriptions, Checkout and the customer portal
- **Tailwind CSS 4** and **shadcn/ui** (Base UI)
- **React Hook Form** and **Zod** for forms and validation
- **LangChain text splitters** for chunking notes and **unpdf** for reading PDFs
- **Vitest** for tests, **GitHub Actions** for CI and **Vercel** for hosting

## Running it locally

You'll need Node 22, pnpm, Docker (for local Supabase) and accounts with Vapi, Gemini and Stripe. Stripe and Vapi both need to reach your machine for webhooks, so you'll also want the [Stripe CLI](https://docs.stripe.com/stripe-cli) and a tunnel like [ngrok](https://ngrok.com).

**1. Install and start Supabase**

```bash
git clone https://github.com/sherycodes/tutorly.git
cd tutorly
pnpm install
pnpm supabase start
```

`supabase start` runs all the migrations and loads `supabase/seed.sql`, which adds a demo user and a few public companions. It also prints the local API URL and keys you need in the next step.

**2. Add your environment variables**

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=   # "Publishable" key from supabase start
SUPABASE_SECRET_KEY=                    # "Secret" key from supabase start

NEXT_PUBLIC_VAPI_PUBLIC_KEY=
VAPI_PRIVATE_KEY=
VAPI_WEBHOOK_URL=https://<your-tunnel>/api/vapi/webhook
VAPI_TOOLS_URL=https://<your-tunnel>/api/vapi/tools

GEMINI_API_KEY=

STRIPE_SECRET_KEY=                      # test mode key
STRIPE_PRO_PRICE_ID=                    # a recurring monthly price
STRIPE_WEBHOOK_SECRET=                  # printed by stripe listen

# only needed for Google sign in
SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=
SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=
```

**3. Forward webhooks**

In two separate terminals:

```bash
ngrok http 3000
```

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Put the ngrok URL into `VAPI_WEBHOOK_URL` and `VAPI_TOOLS_URL`, and the `whsec_...` secret from `stripe listen` into `STRIPE_WEBHOOK_SECRET`.

**4. Run the app**

```bash
pnpm dev
```

Open [localhost:3000](http://localhost:3000) and sign up. Local Supabase doesn't send real emails: confirmation links show up in Mailpit at [localhost:54324](http://localhost:54324).

To upgrade to Pro, use Stripe's test card `4242 4242 4242 4242` with any future date and any CVC.

**Other commands**

```bash
pnpm test:run    # unit tests
pnpm lint
pnpm typecheck
pnpm db:types    # regenerate database types after changing a migration
```
