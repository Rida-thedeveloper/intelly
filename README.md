# Intelly waitlist website

A responsive, dependency-free website for Intelly, the smart writing keyboard in development for Android. It uses the supplied owl portrait and four transparent pose crops in `assets/`; the demo switches expressions with each writing tone, while gentle scroll parallax and section reveals add depth.

## Run locally

Requires Node.js 22 or newer. From this folder:

```powershell
npm start
```

Open `http://localhost:3000`. The hero keeps Intelly’s keyboard anchored while cycling through platform-specific WhatsApp, Gmail, Instagram, and LinkedIn screens. Each screen has its own colors, layout, message or email composer, and matching owl pose from the supplied sticker sheet; visitors can choose a scene or pause the rotation. The phone and owl artwork use restrained scroll-linked movement while the copy stays aligned. The interactive rewrite demo, mobile navigation, and FAQ work without any third-party packages. The waitlist form validates in the browser and sends a same-origin request to `/api/waitlist`.

## Connect Supabase

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`schema.sql`](./schema.sql). The table has a unique case-insensitive email index, row-level security enabled, and no public table permissions.
3. Copy `.env.example` to `.env` and set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from your project. Keep the service-role key only in the server environment; never use a `NEXT_PUBLIC_` or other browser-exposed variable for it.
4. Restart the server. Without both variables, the endpoint returns `503`, and the form displays an error instead of a success message.

The server accepts valid sign-ups through a server-side Supabase REST request. A successful `201` is sent only after Supabase accepts the insert. Duplicate emails receive a separate message. The endpoint checks request origin, content type, body size, and input lengths. For a public deployment, put the Node server behind HTTPS and add deployment-level rate limiting and monitoring appropriate to the host.

## Before launch

- Replace `hello@intelly.example` with a monitored contact address.
- Have the Privacy Policy and Terms of Service reviewed and updated for the final product, providers, and retention practices.
- Configure the real Supabase project and verify a sign-up in its `waitlist` table before announcing the form.
- Add approved social profiles and any finalized Android compatibility, language, pricing, and launch details when confirmed.

No Android compatibility details, launch date, language roadmap, or pricing have been assumed in the page copy.
