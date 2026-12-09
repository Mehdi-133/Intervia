# Intervia Frontend

React frontend architecture for the Client and Technician workspaces.

## Structure
- `pages/`: route-level screens organized by role.
- `components/ui/`: reusable visual controls and feedback states.
- `components/layout/`: sidebar and header shared by workspaces.
- `components/map/`: shared map, location picker and intervention markers.
- `components/interventions/`: cards, timelines and observations shared across roles.
- `layouts/`: authentication and workspace compositions.
- `routes/`: route definitions and authentication/role access guard.
- `services/`: HTTP client and API resource calls; services do not render UI.
- `contexts/`: shared session state.
- `hooks/`: reusable React behavior.
- `config/`: environment configuration entry point.
- `utils/`: pure formatting and validation helpers.
- `styles/`: shared design tokens and global styles.
- `assets/`: project images and icons imported by components.
- `public/`: static files served directly.
- `tests/unit/`: future unit tests.

## Responsibilities
Pages compose components and coordinate their data. Components receive data through props. API calls are centralized in services. Authentication state belongs to the auth context, and reusable React behavior belongs to hooks.

Completed, assigned and in-progress views share their respective detail pages; loading, empty and error states reuse common components. Frontend route guards support the user experience; authorization is enforced by the backend.

## Setup stage
This is the IN-74 architecture scaffold. Source files are placeholders. Package initialization, dependency installation, scripts, environment configuration and technical startup are handled in IN-75. Docker is handled in IN-76. Feature code is implemented through the user stories.

## API proxy in local development

Open the platform at `http://localhost:5174`. React uses `/api` as the API base URL
(from `src/config/env.js`), so browser requests stay on the frontend origin.
Vite forwards `/api` requests without stripping the prefix:

- Docker Compose: `http://backend:3000` through `API_PROXY_TARGET`.
- Local startup: `http://localhost:3000` through the frontend `.env`.

`API_PROXY_TARGET` is a server-side Vite setting; it is not exposed as a browser
`VITE_*` variable. Keep `CLIENT_ORIGIN=http://localhost:5174` on the backend:
Docker service names do not change the browser's origin.

Example request from a page on port 5174: `fetch('/api/health')`.
The Vite proxy is for development. A production deployment needs its own reverse
proxy or an explicitly configured public API address.

## Authentication UI

Open `/login` for the approved illustration-and-form layout. The introduction is
preserved at `/`, with a Sign in link. `/register` explains how to request an
organization-provided account; it does not implement self-registration.

The screen is split by responsibility:

| File | Responsibility |
| --- | --- |
| `layouts/AuthLayout.jsx` | Shared illustration and authentication panel layout. |
| `components/ui/Brand.jsx` | Reusable Intervia branding. |
| `components/ui/Input.jsx`, `Button.jsx` | Reusable form controls. |
| `components/auth/PasswordInput.jsx` | Password visibility toggle. |
| `components/auth/LoginForm.jsx` | Input state, labels, submission and pending/error display. |
| `pages/auth/LoginPage.jsx` | Connect the form to the login mutation and session context. |
| `contexts/AuthContext.jsx`, `hooks/useAuth.js` | Shared session, restoration, logout and session errors. |
| `routes/ProtectedRoute.jsx` | Wait for restoration, require authentication and restrict role access. |
| `config/auth.js` | Role-specific entry paths. |
| `styles/auth.css`, `components/ui/form-controls.css` | Auth layout and reusable control styles. |

Login redirects to `/client` or `/technician`. These protected entry screens are
placeholders for future workspace functionality and include Sign out. Frontend
route guards guide navigation; backend authorization remains authoritative.

The form shows loading and error states, supports browser autofill, and never
stores passwords. Session checks that return 401 clear the saved token. Temporary
server/network errors show retry and sign-out controls. Logout clears the token
and query cache. The interface adapts to narrow windows without changing the
approved desktop composition.

Verification: `npm run build`; browser checks covered client login with the
local API, wrong-password feedback, reload/session restoration, role restriction,
logout, missing/invalid tokens, the account-access link and narrow layout. The
technician redirect was checked with mocked auth responses. These browser checks
do not replace the remaining Jira acceptance checks or backend tests.
