Backend scaffold: Express + Mongoose starter. Run `npm install` then `npm run dev`. Ensure `.env` is configured.

Environment variables (example in `.env.example`):

- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — secret for signing JWTs
- `PORT` — server port (default 5000)
- `PUBLIC_URL` — optional, used to set allowed CORS origin and to build public share links

Docker:

Build and run locally:

```bash
cd backend
docker build -t ai-travel-backend .
docker run -e MONGO_URI="<your-mongo>" -e JWT_SECRET="<secret>" -p 5000:5000 ai-travel-backend
```

Health check: `GET /api/health`.