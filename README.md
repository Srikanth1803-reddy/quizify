# Quizify

Quizify is a full-stack assessment platform for creating quizzes, taking self-paced exams, reviewing performance, and hosting real-time quiz sessions with a 6-digit game PIN.

**Live application:** [https://quizify-rho-three.vercel.app/login](https://quizify-rho-three.vercel.app/login)

## Features

- Role-based access for students, hosts, and administrators
- JWT authentication and protected application routes
- Quiz creation and editing with subjects, categories, difficulty levels, questions, and marks
- Published and draft quiz states
- Student quiz attempts with detailed results and answer review
- Attempt history, accuracy, average score, personal best, and pass-rate analytics
- Host dashboards with quiz and learner performance reports
- Real-time live quiz rooms powered by Socket.IO
- Six-digit game PIN joining for guests and registered users
- Custom attempt policies and per-question countdown timers
- Admin controls for hosts, students, attempts, and platform statistics

## Tech Stack

### Frontend

- React 18
- Vite 5
- React Router
- Tailwind CSS
- Axios
- Socket.IO Client
- Lucide React

### Backend

- Node.js
- Express
- MongoDB with Mongoose
- JSON Web Tokens
- bcryptjs
- Socket.IO
- Multer

## User Roles

| Role | Capabilities |
| --- | --- |
| Student | Browse quizzes, submit attempts, review answers, view history and personal statistics, join live rooms |
| Host | Create and manage quiz decks, launch live sessions, configure timers and attempt limits, view learner analytics |
| Admin | Manage host and student accounts, review platform activity, monitor quizzes and attempts, update account credentials |

## Project Structure

```text
quizify/
├── client/                 # React and Vite frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # Authentication context
│   │   ├── hooks/          # Reusable React hooks
│   │   ├── layouts/        # Shared page layouts
│   │   ├── pages/          # Application routes and screens
│   │   └── services/       # API and quiz service modules
│   ├── .env.example
│   └── vercel.json
└── server/                 # Express, MongoDB, and Socket.IO backend
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── socket/
    ├── config/
    ├── uploads/
    ├── .env.example
    └── seed.js
```

## Local Development

### Prerequisites

- Node.js 18 or later
- npm
- MongoDB or MongoDB Atlas

### 1. Clone the repository

```bash
git clone https://github.com/Srikanth1803-reddy/quizify.git
cd quizify
```

### 2. Configure the backend

```bash
cd server
npm install
cp .env.example .env
```

Update `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/quizify
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173

# Optional default seed accounts
ADMIN_NAME=Platform Director
ADMIN_EMAIL=director@quizify.app
ADMIN_PASSWORD=replace_with_a_secure_password

HOST_NAME=Dr. Maya Lin
HOST_EMAIL=maya@quizify.app
HOST_PASSWORD=replace_with_a_secure_password

STUDENT_NAME=Rohan Verma
STUDENT_EMAIL=rohan@quizify.app
STUDENT_PASSWORD=replace_with_a_secure_password

# Set to true only when the seed accounts should be reset
RESET_SEEDED_USERS=false
```

Start the API:

```bash
npm run dev
```

The API will be available at `http://localhost:5000`. The health endpoint is `http://localhost:5000/api/health`.

### 3. Configure the frontend

Open a second terminal:

```bash
cd client
npm install
cp .env.example .env
```

Update `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Start the development server:

```bash
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

## Seed Data

Populate MongoDB with the default admin, host, student, and sample quiz decks:

```bash
cd server
npm run seed
```

If no seed passwords are configured in `server/.env`, the seeder uses these development defaults:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `director@quizify.app` | `QuizifyAdmin#2026` |
| Host | `maya@quizify.app` | `QuizifyHost#2026` |
| Student | `rohan@quizify.app` | `QuizifyLearner#2026` |

These credentials are intended for local demonstration only. Replace them and use `RESET_SEEDED_USERS=false` or set the environment variables before deploying.

## Available Scripts

### Frontend

```bash
npm run dev      # Start Vite development server
npm run build    # Create a production build
npm run preview  # Preview the production build
npm run lint     # Run ESLint
```

### Backend

```bash
npm run dev      # Start the server with nodemon
npm start        # Start the server with Node.js
npm run seed     # Seed users and sample quizzes
```

## API Overview

| Area | Base route | Purpose |
| --- | --- | --- |
| Authentication | `/api/auth` | Register, login, retrieve profile, and update credentials |
| Quizzes | `/api/quizzes` | List, create, update, publish, delete, and attempt quizzes |
| Attempts | `/api/attempts` | Read personal attempt history and result details |
| Live rooms | `/api/live` | Create live sessions, join by PIN, and retrieve results |
| Administration | `/api/admin` | Manage accounts and retrieve platform-wide statistics |
| Health | `/api/health` | Check API and database status |

Protected routes require a bearer token:

```text
Authorization: Bearer <jwt-token>
```

## Deployment

### Frontend: Vercel

Deploy the `client` directory to Vercel. Set:

```env
VITE_API_URL=https://<your-api-domain>/api
VITE_SOCKET_URL=https://<your-api-domain>
```

The included `vercel.json` rewrites browser routes to `index.html`, supporting direct navigation and client-side routing.

### Backend

Deploy `server` to a Node.js hosting provider. Configure `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and the optional seed account variables in the provider environment.

Set `CLIENT_URL` to the exact deployed frontend origin. It is used for Socket.IO CORS; if multiple origins are required, update the CORS configuration accordingly.

## Security Notes

- Always generate a strong, unique `JWT_SECRET`
- Never commit `.env` files or real credentials
- Replace all default seed passwords before deploying
- Restrict database and hosting credentials to the minimum required scope
- Use HTTPS for deployed frontend and backend origins

## Contributing

1. Fork the repository.
2. Create a feature branch:

   ```bash
   git checkout -b feature/your-feature
   ```

3. Make your changes and run the relevant checks.
4. Commit the changes and open a pull request.

## Project Information

- Repository: [Srikanth1803-reddy/quizify](https://github.com/Srikanth1803-reddy/quizify)
- Live demo: [quizify-rho-three.vercel.app](https://quizify-rho-three.vercel.app/login)
