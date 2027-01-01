# Schedule Us

Goals for the year, broken into steps, on your own or with a group.

- **Overview:** the next step for every goal that has started, most urgent first.
- **Goals:** filter by group, category and status. Each filter lives in the URL, so a view can be bookmarked.
- **Year plan:** every goal on one timeline, with its progress.
- **Groups:** share goals, chat, and invite people by link or email.

`Ctrl K` searches from anywhere and `N` starts a new goal.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **UI Components:** [Radix UI](https://www.radix-ui.com/) & [Shadcn UI](https://ui.shadcn.com/)
- **State Management:** React Hooks & Context API
- **Form Handling:** [React Hook Form](https://react-hook-form.com/) with [Zod](https://zod.dev/) for validation
- **Database & Auth:** [Firebase](https://firebase.google.com/)
- **API:** Next.js API Routes
- **Linting & Formatting:** [ESLint](https://eslint.org/)

## Getting Started

Follow these instructions to set up the project locally.

### Prerequisites

- [Node.js](https://nodejs.org/en/) 22.12 or later
- [pnpm](https://pnpm.io/) (`corepack enable` picks up the pinned version)
- Java 21 or later, only if you want to run the Firebase emulators

```bash
git clone https://github.com/hopekali04/schedule-us.git
cd schedule-us
pnpm install
```

### Run locally without a Firebase project

The emulators give you a throwaway database with sample data, so nothing touches production.

```bash
pnpm emulators      # terminal 1
pnpm seed           # terminal 2, once the emulators are up
pnpm dev:emulator   # terminal 2
```

Open `http://localhost:3000` and sign in with the demo account printed by `pnpm seed`. Emulator data is cleared when the emulators stop.

### Run against a real Firebase project

Copy `example.env` to `.env.local`, fill in the values, then run `pnpm dev`. The comments in `example.env` say which variables are optional. The service account goes in `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY`; `firebase.json` is only emulator and deploy configuration and must never hold credentials.

## Available Scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` | Development server using `.env.local` |
| `pnpm dev:emulator` | Development server using the local emulators |
| `pnpm emulators` | Start the Auth and Firestore emulators |
| `pnpm seed` | Reset the emulators to the sample data |
| `pnpm build` / `pnpm start` | Production build and server |
| `pnpm lint` / `pnpm typecheck` / `pnpm test` | The checks CI runs on every pull request |

## Project Structure

The project follows a standard Next.js App Router structure.

```
/src
├── app/                # Main application routes
│   ├── (app)/          # Authenticated routes
│   ├── (auth)/         # Authentication routes
│   └── api/            # API endpoints
├── components/         # Reusable components
├── hooks/              # Custom React hooks
├── lib/                # Shared helpers, schemas and the API client
│   └── server/         # Data access and authorisation (server only)
└── types/              # TypeScript type definitions
```

## API Endpoints

The application includes several API endpoints for handling data and business logic.

- **/api/auth/session**: Manages user sessions.
- **/api/ai/generate-suggestions**: Generates goal suggestions using AI.
- **/api/categories**: Manages categories.
- **/api/goals**: Manages goals and their steps.
- **/api/groups**: Manages groups, members, invites and chat.
- **/api/invite**: Accepts or declines an invite.
- **/api/me**: Reads and updates your profile.
