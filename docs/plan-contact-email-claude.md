# Add Andrew's contact email to the top of the site (Claude)

## Context
Andrew asked for his personal email, andrewaldr@gmail.com, at the top of the website "in a fashionable way". CLAUDE.md
says not to commit anything personal. This is his own explicit request for his own public contact address, so it
overrides that rule for this one item. I'll record the decision in the process log.
- **Spam risk:** an address on a public page and in a public repo can be collected by spam bots. Hiding it from bots
  would mean showing it as an image or building it with JavaScript, which hurts accessibility and only slows scrapers.
  So I'll publish it plainly as he asked, and mention the risk in my reply.
- **Name:** the site credits him as "Andrew" (his earlier choice), so the new line uses "Andrew" too.

## Design: an author chip in the Overview hero, plus the footer
The header bar is already full (wordmark, 7 tabs and the theme toggle; on phones the tabs already scroll sideways), so
the address doesn't go there. Instead, it sits at the very top of the landing view, above the hero eyebrow:

- **`site/index.html`:** a new `<p class="author-chip">` as the first item in `.hero-copy`, containing:
  - a small round monogram "A" in the accent colour;
  - "By Andrew" in medium weight, then a thin divider dot;
  - an envelope icon and the address as a link (`<a href="mailto:andrewaldr@gmail.com">andrewaldr@gmail.com</a>`);
  - an accessible label: "Email Andrew: andrewaldr@gmail.com".
- **Footer, so it's reachable from every tab:** add "Contact: andrewaldr@gmail.com" (a mailto link) to the PROJECT
  column, next to the GitHub link.
- **`site/css/style.css`, the `.author-chip` style:** a pill shape with a soft accent border, a faint accent tint behind
  it, and small text.
  - On hover or keyboard focus, the border and the email text brighten to the accent colour, with the site's normal
    transition timing. The site's standard focus ring applies.
  - It works in light and dark themes, reusing the existing colour variables.
  - On phones it may wrap onto two lines; the address is allowed to break, so the page never scrolls sideways.
- **`tests/browser-content.mjs`:** a check that the chip and the footer link both point to
  `mailto:andrewaldr@gmail.com`, and that the chip is visible at phone width with no horizontal overflow.
- **Docs:**
  - add Part 30 to `docs/process-log.md` (prompt 50, verbatim), noting the CLAUDE.md exception;
  - bump the AI tab prompt count to 50;
  - save this plan as `docs/plan-contact-email-claude.md`.

## Verification
- Run `npm test`, the content, a11y and smoke tests, and the sweep (overflow, console).
- Take screenshots of the hero on desktop and phone, in light and dark themes.
- Commit to `claude/site-build`, fast-forward `main`, and wait for CI, including the live-site tests, to pass.
