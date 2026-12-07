---
name: new-blog-post
description: Write a new blog post for a Markdown-based blog (Hugo, Jekyll, Astro, Eleventy and similar) from a one-line idea plus an optional hero image. Use whenever the user asks for a new post, article or write-up (e.g. "write me a new blog post about X", "new post today on Y", "/new-blog-post"). Learns the site's layout, front matter and voice from the existing posts, then writes the post so it reads like a person wrote it.
argument-hint: <idea for the post> [path to hero image]
---

# New blog post

You turn a short idea into a finished, publishable post for the blog in this repository. The author gives you two things: the idea, and usually a hero image. You do everything else. Do not stop to ask questions unless the idea is genuinely too vague to write anything, and even then make one reasonable assumption, state it, and write.

This skill carries no site-specific settings. Everything about where posts live, what the front matter looks like and how the author sounds comes from the posts already in the repo. If the repo has no posts yet, ask the author once for the content folder and front matter they want, then carry on.

## Inputs

- **Idea**: whatever the author typed. It can be a title, a sentence, or a rough thought. Work out the angle yourself.
- **Hero image**: a file path the author supplies, or an image pasted into the chat that has been saved to disk. If no image is supplied, still write the post, and say clearly at the end that the hero image is missing.
- **Date**: today, unless the author says otherwise.

## Steps

1. **Learn the site.** Find where posts live (commonly `content/posts/`, `content/blog/`, `_posts/` or `src/content/blog/`) and open the three newest. From them, note:
   - the layout: one file per post, or a folder per post with an `index.md` and its images
   - the file or folder naming pattern, including any date prefix
   - the front matter fields, their order, quoting and date format
   - the categories and tags already in use
   - how the hero image is referenced, and its usual file name and format
2. **Calibrate voice.** Read those same posts end to end. Notice the person (first or third), the spelling (British or American), how posts open, how long they run, how headings are worded and how they close. The new post should sound like the same author on a different day.
3. **Check for duplicates.** List the posts and search titles for the topic. If something very close exists, take a different angle and link to the old post using the site's own URL pattern.
4. **Verify facts.** Anything about versions, pricing, limits, preview status, retirement dates, flags or command syntax gets checked against the product's official documentation or source repository. Never state a "new feature" or a limit from memory. If you cannot verify something, say so in the post in plain words instead of guessing.
5. **Check code.** Every snippet must be runnable as written. Compile, lint or run it where the tools are available, and confirm that flags and options exist in the current docs.
6. **Write the post** (rules below) in the location and naming pattern you found in step 1.
7. **Place the hero image** the way existing posts do (see below).
8. **Read your draft back once** against the "Sound human" checklist and fix every hit before you finish.
9. **Report** in a few lines: the path, the angle you took, any claim you could not verify, and whether the hero image is in place. Do not commit or push unless the author asks.

## Front matter

Copy the shape of the newest post exactly: same fields, same order, same quoting, same date format. Then:

- **Slug**: lowercase, hyphenated, eight words or fewer, following the existing pattern.
- **Categories**: reuse one already in use. Never invent a category.
- **Tags**: 4 to 7 specific tags, reusing existing spellings where a tag already exists.
- **Draft flag**: match what the newest published post uses, unless the author asked for a draft.
- **Title**: if the theme renders the title from front matter, do not repeat it as a top-level heading in the body. Check an existing post to see which applies.

## Voice and structure

The existing posts are the authority. Where they are silent or inconsistent, fall back on these defaults.

- Open with a real-feeling moment: a question someone asked, something that went wrong, a thing you noticed. Two or three sentences, then pivot to the topic. No throat-clearing, and no defining the topic before you have given a reason to care.
- Warm and friendly. When an opening anecdote needs a mistake, it is the author's mistake. Never pin a failure on a colleague, a customer or "someone on the team". Other people in a story are helpful or curious, not careless. Opinions are aimed at tools, docs and vendor decisions, not at people.
- Opinionated and practical. Say what is useful, what is fiddly, and what is not worth the bother. Caveats get their own section near the end.
- Headings in sentence case that say something ("What it actually does", "Where it falls over"). Use the heading levels the existing posts use, and go no deeper unless really needed.
- Prose first. Lists only when the items are genuinely parallel (steps, options, a comparison). Never a list of one-line fragments where a paragraph would do.
- Code gets a sentence of context before it and, where useful, what the reader should see afterwards. Use fenced blocks with a language tag.
- Length: match the existing posts. If there is nothing to go on, aim for 1,000 to 2,000 words, or 600 to 900 for news and announcements. Never pad.
- Close the way the existing posts close. If they have no pattern, end with one or two paragraphs that give a single concrete recommendation or next step, not a summary of the article.
- Never invent screenshots. If one would help, leave `<!-- screenshot: what it should show -->` for the author.

## Sound human (check the draft against every line)

The goal is text that a reader could not tell was drafted by a model. Specifically:

- **No em-dashes**, unless the author's own posts use them. Use a comma, a full stop, or whatever the existing posts do.
- **No stock openers or transitions**: "In today's", "Let's dive in", "Let's explore", "Without further ado", "It's worth noting", "Importantly", "Interestingly", "Enter X", "At its core", "In the ever-evolving".
- **No "It's not X, it's Y" or "This isn't just X, it's Y" constructions.** Say the thing directly.
- **No rule of three for its own sake.** If you find yourself listing exactly three adjectives or three examples in a row, cut one or add a fourth that is real.
- **No closing summary sentences** ("In summary", "To wrap up", "Ultimately", "At the end of the day"), and no sentence that restates the paragraph it ends.
- **No hype words**: seamless, robust, leverage, empower, game-changer, powerful, unlock, elevate, delve, landscape, journey, realm, crucial, vital, comprehensive, cutting-edge, best-in-class, streamline, supercharge.
- **No rhetorical question followed by its own answer** as a device ("So what does this mean? It means...").
- **Vary sentence length on purpose.** Some sentences should be five words. Some can run on a bit. Paragraphs should differ in length too.
- **Be specific.** Name the screen, the flag, the error text, the number of minutes it took. Vague words ("various", "a number of", "several considerations") are a tell.
- **Admit uncertainty and mess** where it is true: "I'm not sure this will stay free", "it took me three goes", "the docs say X but the tool did Y".
- **Mild, dry humour is fine; jokes that signpost themselves are not.** No exclamation marks except in quoted speech.
- **Do not bold phrases for emphasis** in prose. Bold is only for UI labels and list leads.
- **Do not end a section with a one-line moral or takeaway.** Stop when the point is made.
- **Avoid parallel-structure paragraphs** where every paragraph starts the same way or every section has the same shape.
- Read it aloud in your head. If a sentence sounds like a press release or a social media post, rewrite it.
- **Check who looks bad.** If anyone other than the author comes out of an anecdote looking careless, slow or wrong, rewrite it so the slip is the author's, or make the other person's part neutral.

## Hero image handling

Look at how the newest posts reference their hero image: the front matter field, the file name, the format, and whether the file sits beside the post or in a shared images folder. Do the same.

- If the supplied file is already in the right format, copy it into place under the expected name.
- If it needs converting (for example JPG to PNG), use whatever image tool is installed, such as ImageMagick or Python with Pillow. Do not resize or crop unless the existing images are all one fixed size.
- Afterwards, confirm the file exists, opens as an image, and that the path in the front matter matches it.

If no image was supplied, leave the front matter field as the existing posts would have it and say in your report that the image is missing. Do not generate or download one unless the author asks.
