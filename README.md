# TravelLoop

TravelLoop is a MERN-style travel planning app that uses PostgreSQL as the relational database instead of MongoDB.

## Stack

- React + Vite frontend
- Node.js + Express backend
- PostgreSQL + Prisma ORM
- JWT-ready authentication structure

## Run Locally

```bash
cd travelLoop
npm run install:all
copy server\.env.example server\.env
npm run prisma:generate
npm run dev
```

Update `server/.env` with your local PostgreSQL connection string before running migrations:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/travelloop?schema=public"
JWT_SECRET="replace-with-a-long-secret"
PORT=4000
```

Then run:

```bash
npm run prisma:migrate
npm run prisma:seed
```

The client runs on `http://localhost:5173` and the API runs on `http://localhost:4000`.

To view the built frontend without hot reload:

```bash
npm run build
npm run preview:client
```

That preview runs on `http://127.0.0.1:4173`.

## Included Screens

- Login and signup
- Dashboard home
- Create trip
- My trips
- Itinerary builder
- Itinerary view with budget
- City and activity search
- Packing checklist
- Public itinerary/community
- Profile/settings
- Trip notes/journal
- Admin analytics
- Expense invoice
