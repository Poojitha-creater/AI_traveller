Frontend scaffold: Next.js + Tailwind starter. Run `npm install` then `npm run dev`.

Environment variables:

- `NEXT_PUBLIC_API_URL` — base URL of the backend (e.g., `https://my-backend.example.com`). When running locally, defaults to `http://localhost:5000`.

Docker:

```bash
cd frontend
docker build -t ai-travel-frontend .
docker run -e NEXT_PUBLIC_API_URL="http://localhost:5000" -p 3000:3000 ai-travel-frontend
```

Deploy to Vercel: push this repo to GitHub and connect the `frontend` folder as a Vercel project; set `NEXT_PUBLIC_API_URL` in project settings.