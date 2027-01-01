# Schedule Us

Welcome to **Schedule Us**, a powerful and intuitive application designed to streamline your scheduling and goal management processes. This application provides a comprehensive suite of tools for individuals and teams to organize tasks, track progress, and collaborate effectively. With a modern user interface and a robust set of features, Schedule Us helps you stay on top of your personal and professional goals.

## Key Features

- **Goal Management:** Create, track, and manage your personal and team goals with ease.
- **Group Collaboration:** Form groups, share goals, and track collective progress.
- **Dashboard Analytics:** Visualize your progress with insightful charts and statistics.
- **AI-Powered Suggestions:** Leverage AI to get suggestions for your next goals.
- **Secure Authentication:** Safe and secure user authentication using Firebase.

## Tech Stack

This project is built with a modern tech stack to ensure a high-quality user experience and robust performance.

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

---

Thank you for using Schedule Us! We hope this application helps you achieve your goals and stay organized.