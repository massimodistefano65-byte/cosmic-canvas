# AGENTS.md

- English pages reuse the Italian route table: the single `BrowserRouter` in `src/App.tsx` gets `basename="/en"` when the URL starts with `/en`. Never duplicate routes or hard-code `/en` in links — why: Italian URLs must stay byte-identical and every `Link`/`navigate` keeps working unchanged.
- Language comes from the URL (`src/lib/localePath.ts`), not from storage; switch language only through `setLang` in `src/lib/i18n.tsx` — why: it rewrites the URL and notifies the router in one update.
- Code that needs the real browser path (analytics, share links, `history.replaceState`) must use `window.location.pathname` or `localizePath`, because router paths have the `/en` prefix stripped.
- `SEOHead` receives the Italian `canonicalPath` and derives canonical + hreflang for both languages; pages pass English title/description when `lang === "en"`.
