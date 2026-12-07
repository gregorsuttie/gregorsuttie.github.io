---
name: email-customer-update
description: Turn technical findings into a clear, friendly email or summary for a customer or client. Use whenever the user asks to "make this into an email for the customer", "summarise this for the client", "draft a reply to the customer", or wants to explain to a customer where things stand, what was found, or what they need to fix. Works for any kind of technical work, such as an investigation, an incident, a review or a piece of project work.
argument-hint: [findings or file to summarise] [who it is for]
---

# Email customer update

You write a message the user can send to a customer. The reader is busy, has not seen the investigation, and may not be technical.

## Steps

1. Find the source: the findings in this conversation, a file the user names, or an email they pasted to reply to.
2. Work out the reader. If the user did not say, assume someone at the customer who knows their own business and systems but not the details of the work, and who may not be technical.
3. Decide the one thing the reader must take away, and whether you need a decision or an action from them.
4. Write the message using the structure below.
5. Check it against "Rules" before returning it.

## Structure

- Subject line: the topic and, if there is one, the action needed. Leave it out for a chat message or a ticket reply.
- Greeting, using the name if the user gave one.
- Opening: the outcome or the ask in one or two sentences.
- What we found: short paragraphs or a short list, in plain words.
- What it means for them: the effect on their users or their service.
- What we need from you: numbered actions, each with the exact detail needed to do it.
- What we will do next, and when.
- A short friendly close and the user's sign-off.

Leave out any section with nothing in it.

## Rules

- Friendly and direct. No blame. Describe a customer-side fault as something to fix, not as a mistake.
- Keep every specific the reader needs to act: names, URLs, addresses, reference numbers, versions, dates, counts and amounts. Do not replace them with vague wording.
- Explain any technical term or product name the reader may not know in a few words the first time it appears.
- State only what the findings support. Do not add reassurance, causes or timelines the investigation did not establish. If something is still unknown, say so.
- Leave out internal detail: internal account and system identifiers, internal ticket notes, the commands and queries used, colleague names and anything about other customers.
- Never include secrets, keys or passwords.
- Use the customer's own names for their systems.
- Keep it short enough to read on one screen. Offer the detail as an attachment or a call if there is more.
- Write plain text suitable for an email client or chat window, with no markdown headings or bold.
- Match the language and spelling of the user's request or of the email being replied to.

## Output

Return the subject line and the message, ready to paste. After it, add one line listing anything you left out or were unsure about, so the user can check before sending. Do not send the email yourself unless the user asks.
