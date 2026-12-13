# HAQEEQA — Vercel starter

This is a small, deployable reference implementation of HAQEEQA's secure Anthropic connection.
It does not replace your existing HAQEEQA website design. If you already have a frontend, keep it
and copy/adapt `api/verify.mjs`; make the browser send `POST /api/verify` with JSON `{ "claim": "..." }`.

## Deploy

1. Upload this folder to a GitHub repository (or import the ZIP contents into your existing repo).
2. Import the repository into Vercel.
3. In Vercel → Project → Settings → Environment Variables, add:
   - `ANTHROPIC_API_KEY` = your Anthropic API key (secret)
   - `ANTHROPIC_MODEL` = `claude-sonnet-4-5` (or another model ID enabled for your Anthropic account)
4. Apply the variables to Production (and Preview if needed), save, then redeploy.
5. Open your Vercel deployment URL. Enter a test claim and click **Analyze claim**.

## Important

- Do not put the API key in `index.html`, browser JavaScript, GitHub, or any public file.
- This starter provides AI-assisted analysis only. It does not search the web or independently authenticate sources.
- The output must not be represented as conclusive fact-checking. Add trusted-source retrieval and human editorial review before presenting verdicts as verified.
- If using your existing site, do not overwrite it with `public/index.html`. Keep your existing design and connect its form to `/api/verify`.
- Vercel serves `public/index.html` as the static page and `api/verify.mjs` as the serverless function.
