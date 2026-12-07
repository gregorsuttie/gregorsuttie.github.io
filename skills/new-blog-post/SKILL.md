---
name: new-blog-post
description: Write a new blog post for gregorsuttie.com from a one-line idea plus a hero image. Use whenever Gregor asks for a new post, article or write-up (e.g. "write me a new blog post about X", "new post today on Y", "/new-blog-post"). Creates the Hugo page bundle under site/content/posts/ with featured.png, in Gregor's first-person voice, written so it reads like a person wrote it.
argument-hint: <idea for the post> [path to hero image]
---

# New blog post

You turn a short idea into a finished, publishable post for Gregor Suttie's Hugo site (this repo). Gregor gives you two things: the idea, and a hero image. You do everything else. Do not stop to ask questions unless the idea is genuinely too vague to write anything, and even then make one reasonable assumption, state it, and write.

## Inputs

- **Idea**: whatever Gregor typed. It can be a title, a sentence, or a rough thought ("creating your first agent with GitHub Copilot and the CLI"). Work out the angle yourself.
- **Hero image**: a file path Gregor supplies (PNG or JPG, any size), or an image pasted into the chat that Claude Code has saved to disk. If no image is supplied, still write the post, and say clearly at the end that `featured.png` is missing.
- **Date**: today, unless Gregor says otherwise.

## Steps

1. **Calibrate voice.** Read the two or three newest directories in `site/content/posts/` (by date prefix) end to end. Do this every time. Notice the rhythm: anecdote first, then the thing, then caveats, then a one-paragraph close with a single call to action.
2. **Check for duplicates.** List `site/content/posts/` and grep titles for the topic. If something very close exists, take a different angle and link to the old post with its exact slug (`/posts/<slug>/`).
3. **Verify facts.** Anything about versions, pricing, limits, preview status, retirement dates, CLI flags or command syntax gets checked against learn.microsoft.com, docs.github.com or the product's GitHub repo with WebSearch/WebFetch. Never state a "new feature" or a limit from memory. If you cannot verify something, say so in the post in plain words rather than guess.
4. **Check code.** Every snippet must be runnable as written. Bicep: compile with `az bicep build` on a scratch file if available. CLI: confirm flags exist in current docs. KQL on App Insights: `sum(itemCount)` not `count()`, `take_any()` not `any()`.
5. **Write the post** (rules below) to `site/content/posts/YYYY-MM-DD-<slug>/index.md`.
6. **Place the hero image** as `featured.png` in that directory (see below).
7. **Read your draft back once** against the "Sound human" checklist and fix every hit before you finish.
8. **Report** in a few lines: the path, the angle you took, any claim you could not verify, and whether `featured.png` is in place. Do not commit or push; Gregor does that.

## Front matter (exactly this shape)

```yaml
---
title: "Post Title: Optional Subtitle"
date: YYYY-MM-DDT07:00:00
draft: false
slug: "slug-matching-the-directory-name"
featureimage: "featured.png"
categories: ["Azure"]
tags: ["Azure", "Bicep", "Azure Monitor"]
---
```

- Directory is `YYYY-MM-DD-<slug>`; the slug itself is lowercase, hyphenated, eight words or fewer, with no date in it.
- `categories`: reuse one already in use. Common ones: `["Azure"]`, `["Bicep"]`, `["Azure", "Best Practices"]`, `["Azure", "AzureDevOps"]`, `["AI", "GitHub"]`, `["Community"]`, `["PowerShell"]`, `["Productivity"]`, `["Pro Tips"]`. Never invent a category.
- `tags`: 4 to 7 specific tags. Grep existing posts to reuse spellings (`grep -h '^tags' site/content/posts/*/index.md`).
- No `# H1` in the body; the title comes from front matter.

## Voice and structure

- First person, British English (organisation, favour, licence). Contractions are fine and expected.
- Open with a real-feeling moment from work: a question someone asked, a deployment that went sideways, a bill, a thing you noticed in the portal. Two or three sentences, then pivot to the topic. No throat-clearing, no "In today's world", no defining the topic before you have given a reason to care.
- Warm and friendly. Gregor is the one who got it wrong, missed the setting, or lost track of the decision. When the opening anecdote needs a mistake, it is his mistake. Never pin a failure on a colleague, a customer, or "someone on the team", and never use a workmate as the punchline. Other people in a story are helpful, curious or kindly chipping in, not careless. Opinions are aimed at tools, docs and Microsoft's choices, not at people.
- Opinionated and practical. Say what is useful, what is fiddly, and what is not worth the bother. Caveats get their own `## Caveats` or similar section near the end.
- `##` headings in sentence case that say something ("What it actually does", "Finding it in the portal", "Where it falls over"). No `###` unless really needed.
- Prose first. Lists only when the items are genuinely parallel (steps, a scoring table, options). Never a list of one-line fragments where a paragraph would do.
- Code gets a sentence of context before it and, where useful, what you should see afterwards. Use fenced blocks tagged `bicep`, `kusto`, `powershell`, `bash` or `json`.
- Length: 1,000 to 2,000 words. News or announcement posts can be 600 to 900. Go longer only if the topic needs it; never pad.
- If there is a natural Bicep or monitoring hook ("here is how you would deploy this", "here is how you would alert on it"), take it. That crossover is a signature of the blog. Do not force it.
- End with `## Final thoughts`: one or two paragraphs that give a single concrete recommendation or next step. Not a summary of the article.
- Never invent screenshots. If one would help, leave `<!-- screenshot: what it should show -->` for Gregor.

## Sound human (check the draft against every line)

The goal is text that a reader could not tell was drafted by a model. Specifically:

- **No em-dashes.** Use a comma, a full stop, or a hyphen with spaces ( - ) as the existing posts do.
- **No stock openers or transitions**: "In today's", "Let's dive in", "Let's explore", "Without further ado", "It's worth noting", "Importantly", "Interestingly", "Enter X", "At its core", "In the ever-evolving".
- **No "It's not X, it's Y" or "This isn't just X, it's Y" constructions.** Say the thing directly.
- **No rule of three for its own sake.** If you find yourself listing exactly three adjectives or three examples in a row, cut one or add a fourth that is real.
- **No closing summary sentences** ("In summary", "To wrap up", "Ultimately", "At the end of the day"), and no sentence that restates the paragraph it ends.
- **No hype words**: seamless, robust, leverage, empower, game-changer, powerful, unlock, elevate, delve, landscape, journey, realm, crucial, vital, comprehensive, cutting-edge, best-in-class, streamline, supercharge.
- **No rhetorical question followed by its own answer** as a device ("So what does this mean? It means...").
- **Vary sentence length on purpose.** Some sentences should be five words. Some can run on a bit. Paragraphs should differ in length too; not everything is three sentences.
- **Be specific.** Name the blade, the flag, the error text, the number of minutes it took. Vague words ("various", "a number of", "several considerations") are a tell.
- **Admit uncertainty and mess** where it is true: "I'm not sure this will stay free", "it took me three goes", "the docs say X but the portal did Y".
- **Mild, dry humour is fine; jokes that signpost themselves are not.** No exclamation marks except in quoted speech.
- **Do not bold phrases for emphasis** in prose. Bold is only for UI labels and list leads.
- **Do not end a section with a one-line moral or takeaway.** Just stop when the point is made.
- **Avoid parallel-structure paragraphs** where every paragraph starts the same way or every section has the same shape.
- Read it aloud in your head. If a sentence sounds like a press release or a LinkedIn post, rewrite it.
- **Check who looks bad.** If anyone other than Gregor comes out of an anecdote looking careless, slow or wrong, rewrite it so the slip is his, or make the other person's part neutral. The blog should read like someone you'd enjoy working with.

## Hero image handling

The theme reads `featureimage: "featured.png"`, so the file must be a PNG with that exact name in the bundle directory.

If the supplied file is already a PNG, copy it:

```powershell
Copy-Item "<supplied path>" "site/content/posts/<dir>/featured.png"
```

If it is a JPG, JPEG or WEBP, convert with Pillow (installed):

```bash
python -c "from PIL import Image; Image.open(r'<supplied path>').convert('RGB').save(r'site/content/posts/<dir>/featured.png')"
```

Do not resize or crop; recent posts use a range of sizes (1536x1024, 2190x1348) and the theme copes. After copying, confirm the file exists and opens as a PNG.

If no image was supplied and Gregor has not said he will add one, you may generate a house-style placeholder with `.claude/agent-memory/blog-writer/make-hero.py` (style notes in `.claude/agent-memory/blog-writer/hero-image.md`). Say in your report that it is a generated placeholder.

## Topics already covered (do not duplicate; link instead)

RateMyWAF and RateMyKeyVault (A to F grading apps), Azure VM price increase calculator, Festive Tech Calendar 2026, ADO Enterprise Live Migrations preview, Application Insights review habit, Azure Change Analysis, Azure Resiliency in the portal, Defender for Cloud via Bicep, Advisor workbook hidden gems, many Bicep/AVM recipes. Always confirm against the actual directory listing; this list goes stale.
