# Deploying (Vercel)

One Vercel project serves both parts, configured in `/vercel.json` (Vercel Services, beta):

- `web`: the Next.js app in `apps/web`.
- `engine`: the FastAPI engine in `services/engine` (`main:app`), reachable at `/api/engine/*`.
  Its build step copies `rulebook/` next to the service. Swiss Ephemeris comes from `pysweph` (prebuilt wheels).

## First deploy

1. Merge the pull request into `main` and make `main` the default branch.
2. vercel.com → sign up with GitHub → Add New → Project → import `nisakyl/Astrology`.
   Keep **Root Directory** as the repository root (do not pick `apps/web`), so `vercel.json` is used.
3. Environment variables (Settings → Environment Variables):
   - `ANTHROPIC_API_KEY`: from console.anthropic.com → API keys ("Somewhere else"). Needed for written readings.
   - `READING_MODEL` (optional): defaults to `claude-haiku-5-5` (well under a cent per reading). `claude-opus-5-5` gives deeper readings at about 6 cents each.
4. Deploy. Every push to `main` deploys again; pull requests get preview links.

## Notes

- Hobby (free) plan is for personal, non-commercial use. Move to Pro before going public.
- Readings are cached in memory per server instance; a database cache comes with accounts.
- Without `ANTHROPIC_API_KEY` the site works and shows a note where the reading would be.
