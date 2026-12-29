# GreenBasket Client

Responsive Next.js storefront and role-based dashboards for the GreenBasket grocery marketplace. This is the frontend project; the Express API in `app/` runs separately.

## Live demo

No public client deployment URL is configured yet. For local development, open [https://greenbasket-client-drab.vercel.app/](https://greenbasket-client-drab.vercel.app/) after starting the client and server.

## Architecture

```text
Browser
  └── Next.js App Router
        ├── storefront, cart, checkout, and role dashboards
        ├── auth and payment return pages
        └── shared API client ── HTTP/JSON + JWT ──> Express API ──> MongoDB
```

GreenBasket is split into two independent Node.js projects: this Next.js client and the Express API in [`app/`](../app/README.md). Each project has its own dependencies and commands.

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

Create `web/.env.local` (Next.js also reads `.env`) with the client settings:

| Variable                                             | Required       | Purpose                                                   |
| ---------------------------------------------------- | -------------- | --------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`                                | No             | Express API origin; defaults to `http://localhost:8000`   |
| `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_SERVER_URL` | No             | Legacy API-origin fallbacks; prefer `NEXT_PUBLIC_API_URL` |
| `NEXT_PUBLIC_APP_URL`                                | No             | Frontend origin; defaults to the current browser origin   |
| `GEMINI_API_KEY`                                      | AI assistant   | Gemini API key; server-side only                           |
| `GEMINI_MODEL`                                        | No             | Gemini model; defaults to `gemini-3.8-flash`               |
| `CHATBOT_REQUIRE_AUTH`                                | No             | Require a signed-in API user when set to `true`             |
| `GOOGLE_CLIENT_ID`                                   | Google sign-in | OAuth client ID; use the same client ID on the API        |
| `GOOGLE_CLIENT_SECRET`                               | Google sign-in | OAuth client secret; server-side only                     |

The marketplace API uses an Express-issued JWT for protected requests. The optional Better Auth route is separate from this API-token flow; configure `BETTER_AUTH_*` server-side only if enabling that integration. Stripe Checkout is hosted by Stripe and created by the Express API, so the client does not need a Stripe secret key.

Start the frontend in a separate terminal from the API:

```powershell
npm run dev
```

Open `http://localhost:3000`. The API must also be running at the configured `NEXT_PUBLIC_API_URL`; otherwise requests show a server connection error.

## Commands

| Command         | Description                      |
| --------------- | -------------------------------- |
| `npm run dev`   | Start the development server     |
| `npm run build` | Build the production application |
| `npm start`     | Serve the production build       |
| `npm run lint`  | Run ESLint                       |

## Main experiences

- **Shop:** search and filter groceries by category, price, store, and availability; browse paginated results.
- **Cart and checkout:** update quantities, provide a delivery address, and choose Stripe or cash on delivery.
- **Customer dashboard:** order history, delivery tracking, wishlist, reviews, and profile settings.
- **Store manager dashboard:** store-scoped products, image uploads, inventory, customer orders, and profile.
- **Admin dashboard:** customer and manager accounts, store assignment, products, orders, transactions, and platform analytics.
- **AI assistant:** Gemini-powered answers to general questions, GreenBasket help, and live in-stock product recommendations.

## Application routes

| Route                                                  | Purpose                                                       |
| ------------------------------------------------------ | ------------------------------------------------------------- |
| `/`                                                    | Marketplace home                                              |
| `/shop`                                                | Search, filter, and paginate products                         |
| `/stores`                                              | Browse neighborhood stores                                    |
| `/cart`, `/checkout`                                   | Review the basket, enter delivery details, and select payment |
| `/login`, `/register`                                  | Sign in or create a customer account                          |
| `/forgot-password`, `/reset-password`                  | Password recovery                                             |
| `/dashboard/user`                                      | Customer orders, shopping activity, and profile               |
| `/dashboard/seller`                                    | Assigned-store inventory and order management                 |
| `/dashboard/admin`                                     | Platform management and analytics                             |
| `/ai-assistant`                                        | General questions, GreenBasket help, and catalogue recommendations |
| `/payment/success`, `/payment/fail`, `/payment/cancel` | Payment return and recovery flows                             |

## Authentication and integrations

The shared API client attaches the signed-in token as a Bearer token to protected API calls. Google sign-in uses the same OAuth client ID on the frontend and backend; register this local callback URL in Google Cloud:

```text
http://localhost:3000/api/auth/callback/google
```

Stripe secret, ImgBB, SMTP, and Gemini credentials belong in the server environment—never expose them through `NEXT_PUBLIC_*`. For production, set `NEXT_PUBLIC_API_URL` to the deployed API origin and allow the deployed frontend origin in the API's `FRONTEND_URL`.

## Quality checks

Run from `web/` before deployment:

```powershell
npm run lint
npm run build
```

There is no separate frontend unit-test or type-check script. The production build is the frontend compilation check.

## Deployment

Deploy `web/` as a Next.js application. Configure environment values in the hosting platform and register the production Google OAuth callback URL. `NEXT_PUBLIC_*` values are exposed to browser code and embedded at build time, so rebuild after changing them. The API must be deployed separately; see the [server deployment guide](../app/README.md#deployment).

## Troubleshooting

- **“Server couldn't be reached”:** run the API and check `NEXT_PUBLIC_API_URL`.
- **CORS errors:** set the API's `FRONTEND_URL` to the exact frontend origin.
- **Google sign-in fails:** check the OAuth client ID/secret and authorized callback URL.
- **AI assistant reports it is unconfigured:** set `GEMINI_API_KEY` in the web server environment and restart or redeploy the Next.js app.
- **AI assistant rejects sign-in:** confirm the Express API is running and `NEXT_PUBLIC_API_URL` points to it; the assistant validates the existing API JWT session.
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
