# How I Used AI During This Build

This document records how I used Cursor while building the Flash Sale Store take-home assignment.

**Important:** I treated the AI as an accelerator, not the architect. I wrote the prompts, reviewed every diff, questioned weak decisions, and drove structural changes — especially around layering, requirements gaps, and UX. When the AI moved too fast or made assumptions, I caught it and redirected.

---

## My approach

- **I set the requirements** — each phase started with a clear prompt describing what I wanted and why.
- **I reviewed before accepting** — I read generated code, ran the app, and opened multiple tabs to verify behavior.
- **I pushed back on structure** — when `lib/db` felt unclear, I proposed a controller → service → db layout and had the AI refactor to match.
- **I caught missed requirements** — the AI shipped partial solutions (e.g. stock updates only in your own tab); I identified the gap and asked for the fix.
- **I owned the documentation** — I requested `ARCHITECTURE.md`, asked for polling trade-offs to be documented honestly, and wrote this file to show my process.

## Mistakes & corrections (summary)

| Issue | AI behavior | My response |
|-------|-------------|-------------|
| Random product images | Picked unrelated stock photos | Flagged mismatch; fixed with real product images |
| Image cache / empty `src` | Didn’t anticipate Next.js image cache + stale singleton | Reported browser symptoms; retested after fixes |
| Live stock for all users | Only local optimistic updates | Asked if requirement was met; requested polling |
| `lib/db` clarity | Conventionally fine but unclear | Proposed `db/` + `server/` split |
| Username validation | Only checked non-empty string | Specified 2–30 chars, alphanumeric only, client + server validation, tests |
| Username UX (layout) | First layout didn’t match spec | Two rounds of layout feedback |
| Dev server path | AI assumed correct cwd | I hit `ENOENT` on `package.json`; fixed working directory |


**Structural:**

> “Separate controllers, services, validation, and db layers — like `db/` and `server/services/`.”



## Closing note

The AI wrote a lot of code quickly. The parts that make this submission defensible — layered architecture, server-side validation, concurrency-aware repository design, live stock polling with documented trade-offs, and honest UX iteration — came from **my prompts, my reviews, and my corrections**.

Use AI to move fast; **you** still need to drive architecture, verify requirements, and catch what it misses.
