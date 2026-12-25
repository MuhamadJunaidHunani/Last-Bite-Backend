# Last Bite - Backend

Node.js + Express 5 + MongoDB (Mongoose), CommonJS.

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and set `MONGO_URI` and `JWT_SECRET`. Health check: `GET /api/v1/health`.

## Deploy (Vercel)

The `.env` file is not pushed to GitHub, so set these in the Vercel project under Settings, Environment Variables, then redeploy:

| Name                | Value                                        |
| ------------------- | -------------------------------------------- |
| `MONGO_URI`         | the MongoDB connection string                |
| `JWT_SECRET`        | a long random string                         |
| `IMAGE_BB_API_KEY`  | key from api.imgbb.com                       |
| `CLIENT_URL`        | https://last-bite-food.vercel.app (no slash) |

In Atlas, Network Access must allow `0.0.0.0/0`. Then open `/api/v1/health`: it should say `connected`, and it names what is wrong if not.

## Demo data

```bash
npm run seed         # made-up shops and food around your first real shop (or Karachi)
npm run seed:clear   # remove it again
```

Run `seed` again before showing the app: food has closing times, so old demo posts run out.
Sign in with `demo.buyer@example.com`, `demo.bakery@example.com` or `demo.hall@example.com`, password `demo1234`.
Photos in `scripts/demo-photos` are openly licensed; see `CREDITS.md` there.

## API (`/api/v1`)

| Method | Route                      | Who    | Purpose                              |
| ------ | -------------------------- | ------ | ------------------------------------ |
| POST   | `/signup`, `/login`        | anyone | Accounts (buyer, or seller + shop)   |
| GET    | `/get-me`                  | both   | The signed-in user                   |
| PATCH  | `/me`, `/me/password`      | both   | Profile, shop settings, password     |
| GET    | `/me/stats`                | both   | Food saved, money saved or earned    |
| GET    | `/listings`                | buyer  | Available food, with filters         |
| GET    | `/listings/:id`            | buyer  | One post                             |
| GET    | `/listings/mine`           | seller | Own posts                            |
| POST   | `/listings`                | seller | Post food                            |
| PATCH  | `/listings/:id`, `/close`  | seller | Change or take down a post           |
| GET    | `/shops/:id`, `/favorites` | buyer  | A shop and its food, saved shops     |
| POST   | `/shops/:id/favorite`      | buyer  | Save or unsave a shop                |
| POST   | `/orders`                  | buyer  | Reserve food, for pickup or delivery |
| GET    | `/orders`, `/orders/:id`   | both   | Own orders                           |
| PATCH  | `/orders/:id/status`       | both   | Accept, ready, hand over, cancel     |
| POST   | `/orders/:id/rating`       | buyer  | Rate a completed order               |
| GET    | `/notifications`           | both   | Messages; `PATCH .../read` marks all |
| GET    | `/images/:id`              | anyone | A stored photo                       |

Every post carries a `reason` (why it is cheap or free) and an optional `reasonNote`. The list of reasons is in `Utils/Constants.js`; the frontend has the same keys in `src/Enums/Reasons.js`.

One email holds one account. Sellers are paid in cash at pickup or delivery.
