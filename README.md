# GreenBasket Client

Responsive Next.js storefront and role-based dashboards for the GreenBasket grocery marketplace. This is the frontend project; the Express API in `app/` runs separately.

## Live demo

No public client deployment URL is configured yet. For local development, open [http://localhost:3000](http://localhost:3000) after starting the client and server.

## Stack

- Node.js 20.19+
- Next.js 16 App Router with Turbopack
- React 19 and React Compiler
- Tailwind CSS 4
- Lucide icons and Framer Motion

## Run locally

Open a terminal at the project root:

```powershell
cd web
npm install
```

Create `web/.env.local` (Next.js also reads `.env`) with the frontend settings:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Express API origin; defaults to `http://localhost:8000` |
| `NEXT_PUBLIC_APP_URL` | Frontend origin; defaults to the current browser origin |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe browser configuration, if needed by the payment UI |
| `GOOGLE_CLIENT_ID` | Google sign-in OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google sign-in OAuth client secret; server-side only |

If you enable the optional Better Auth integration, configure its `BETTER_AUTH_*` values server-side. The marketplace's protected API requests use the Express-issued JWT.

Start the frontend in a separate terminal from the API:

```powershell
npm run dev
```

Open `http://localhost:3000`. The API must also be running at the configured `NEXT_PUBLIC_API_URL`; otherwise requests show a server connection error.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the production application |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Main experiences

- **Shop:** search and filter groceries by category, price, store, and availability; browse paginated results.
- **Cart and checkout:** update quantities, provide a delivery address, and choose Stripe or cash on delivery.
- **Customer dashboard:** order history, delivery tracking, wishlist, reviews, and profile settings.
- **Store manager dashboard:** store-scoped products, image uploads, inventory, customer orders, and profile.
- **Admin dashboard:** customer and manager accounts, store assignment, products, orders, transactions, and platform analytics.
- **Grocery assistant:** Gemini-powered meal ideas, weekly lists, unit guidance, and in-stock product alternatives.

## Authentication and integrations

The API uses JWTs for protected requests. The client reads the signed-in token and sends it as a Bearer token. Google sign-in uses the same OAuth client ID on the frontend and backend; register this local callback URL in Google Cloud:

```text
http://localhost:3000/api/auth/callback/google
```

Stripe, ImgBB, SMTP, and Gemini credentials belong in server-side environment variables—never expose secret keys through `NEXT_PUBLIC_*`. See [the server setup guide](../app/README.md) for backend configuration.

## Troubleshooting

- **“Server couldn't be reached”:** run the API and check `NEXT_PUBLIC_API_URL`.
- **CORS errors:** set the API's `FRONTEND_URL` to the exact frontend origin.
- **Google sign-in fails:** check the OAuth client ID/secret and authorized callback URL.
- **AI assistant reports it is unconfigured:** set `GEMINI_API_KEY` in the server environment.
- **Image upload is unavailable:** configure `IMGBB_API_KEY` on the server or enter an image URL.

## Project structure

```text
web/
└── src/
    ├── app/          # Storefront, auth, checkout, dashboards, and payment pages
    ├── components/   # Shared navigation, cards, and profile UI
    ├── context/      # Authentication and cart state
    └── lib/          # API and client utilities
```