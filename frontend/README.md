# Box Office: frontend

React client for the event booking API in `../backend`.

## Run it

1. Start the backend (`npm run dev` in `../backend`). It listens on port 5000.
2. In this folder:

```bash
npm install
npm run dev
```

To use a different API address, copy `.env.example` to `.env` and change `VITE_API_URL`.

Registration always creates a customer. To open `/admin`, set `role` to `"admin"` on a user in MongoDB, then log in again.

## Check it

```bash
npm run lint
npm test
npm run build
```

Tests render the whole app and fake only the network. On Windows, run them from a path with a capital drive letter (`C:\`, not `c:\`); Vitest can't find its runner otherwise.

## Structure

| Folder | Contents |
|---|---|
| `src/api` | Axios client, saved session, one module per API resource |
| `src/app` | Routes, access rules, page layout |
| `src/components` | Shared UI |
| `src/features` | `home`, `auth`, `events`, `bookings` and `admin`, each with its pages, logic and tests |
| `src/hooks`, `src/utils` | Data loading, forms, formatting |
