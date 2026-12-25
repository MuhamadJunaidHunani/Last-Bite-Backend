# Last Bite - Backend

Node.js + Express 5 + MongoDB (Mongoose), CommonJS.

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and set `MONGO_URI` and `JWT_SECRET`.
Health check: `GET /api/v1/health`.

## API (`/api/v1`)

| Method | Route                   | Who    | Purpose                             |
| ------ | ----------------------- | ------ | ----------------------------------- |
| POST   | `/signup`, `/login`     | anyone | Accounts                            |
| GET    | `/get-me`               | both   | The signed-in user                  |
| PATCH  | `/me/location`          | both   | Save city, area and coordinates     |
| GET    | `/listings`             | buyer  | Available food, with filters        |
| POST   | `/listings`             | seller | Post food                           |
| GET    | `/listings/mine`        | seller | Own posts and who is coming         |
| PATCH  | `/listings/:id/close`   | seller | Stop new claims                     |
| GET    | `/listings/:id/photo`   | anyone | Photo of a post                     |
| POST   | `/listings/:id/claims`  | buyer  | Reserve a quantity                  |
| GET    | `/claims/mine`          | buyer  | Own reservations and pickup codes   |
| PATCH  | `/claims/:id/cancel`    | buyer  | Cancel; the food becomes free again |
| PATCH  | `/claims/:id/collect`   | seller | Mark as collected                   |

One email holds one account.
