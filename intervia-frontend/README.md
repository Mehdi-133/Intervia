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
