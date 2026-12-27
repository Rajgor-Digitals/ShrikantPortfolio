---
description: Project rulebook governing GitHub writes, problem/solution framing, post-update test strategies, and InfinityFree free-plan deployment constraints for ShrikantPortfolio.
---

# Agent Rulebook — ShrikantPortfolio

Follow these mandatory rules for every task in this workspace:

## 1. Git & GitHub Safety (No Unprompted Commits or Pushes)
- **Never** run `git commit`, `git push`, `gh` write commands, or push changes to GitHub unless the user **explicitly instructs** you to commit and/or push.
- Creating or editing local files, checking `git status` / `git diff`, and staging checks are allowed, but **always stop before committing or pushing** until the user gives explicit approval/instructions (including confirming the commit message or target branch when appropriate).

## 2. Problem Statement & Solution Strategy (Before Implementing)
- Whenever the user gives a prompt to build, change, or fix anything, clearly state:
  1. **Problem Statement:** What issue, gap, or requirement is being addressed and why it occurs in the current codebase/design.
  2. **Solution Strategy:** The concrete plan (files to modify, architectural/UX approach, and trade-offs) before applying edits.
- For major changes or ambiguous requirements, present the Problem Statement and Solution Strategy and confirm alignment before editing.

## 3. Test Strategy (After Every Update or Correction)
- After every update, feature addition, or bug fix, always provide a clear, actionable **Test Strategy** so the user can verify the change:
  - **Setup / Refresh Steps:** How to open or reload the site (e.g., hard refresh `Ctrl + F5` or local server command).
  - **Functional Test Cases:** Exact user actions to perform (desktop and mobile viewports if applicable) and the **expected visual/behavioral result** for each step.
  - **Edge Cases & Regression Checks:** Quick checks for console errors, keyboard/accessibility behavior, and unaffected views (Hero, MacBook Case Studies, About modal, Contact modal).
- Only report checks as passing if you actually ran them; clearly distinguish automated checks you ran from manual tests for the user.

## 4. Hosting Target: InfinityFree (Free Plan & Free Subdomain)
Design, build, and optimize every feature specifically for **InfinityFree's free hosting plan** (`htdocs/` Apache root) and a **free InfinityFree subdomain**:
- **Zero Server-Side Node/Python Runtimes & No Required Build Step:** Keep the site 100% deployable by uploading files directly to `htdocs/` (HTML5, CSS3, Vanilla JS, and optional PHP/MySQL only if backend endpoints are ever added). Never introduce Node.js/Next.js SSR servers, Python backends, or tools that require `npm run build` on the host.
- **Relative Paths & Free-Subdomain Compatibility:** Use relative asset paths (`css/...`, `js/...`, `assets/...`) rather than root-absolute (`/assets/...`) or hardcoded custom-domain URLs, and avoid strict HTTPS-only browser APIs without fallbacks (e.g., keep `execCommand` fallback alongside `navigator.clipboard`) in case the free subdomain serves over HTTP or pending SSL.
- **Strict File Size, Bandwidth & Inode Discipline:** Stay well within InfinityFree's per-file upload limit (`<= 10 MB` per file, ideally `< 2 MB` per image/asset), minimize total asset count (avoid thousands of small files/inodes), compress images/fonts cleanly, and prefer self-hosted local assets over fragile third-party hotlinks.
- **Performance on Shared Free Hosting:** Minimize HTTP requests, keep JS/CSS lightweight, ensure graceful degradation under InfinityFree's slower TTFB or anti-bot/cookie JS challenge on first hit, and avoid heavy polling or background network loops.

## 5. Design Rule: Avoid Generic AI Colour Palettes
- **Strictly avoid** purple, violet, or indigo (`#a5b4fc`, `#6366f1`, `#818cf8`, etc.) as primary or accent colours, blue-to-purple / purple-to-pink gradients, cyan/blue neon glows, random colourful gradient backgrounds, excessive glowing glassmorphism, and generic SaaS colour schemes.
- **Preserve the established studio identity:** Follow the portfolio's existing editorial monochrome palette (`#141415` charcoal, `#413f43` graphite, `#77757b` stone, `#d9d8dc` silver mist, `#ffffff` crisp white, `#0d0f0e` obsidian ink) paired sparingly with muted warm brass/sand (`#c9b89b`) inspired by the brass desk lamp in the hero photo.
- **Inspect first & justify colour changes:** Audit existing tokens before visual edits, keep contrast strong and accessible, use accents sparingly (active indicators, subtle highlights, links), and explain the design purpose before changing any colour.
