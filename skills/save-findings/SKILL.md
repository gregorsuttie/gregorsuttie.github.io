---
name: save-findings
description: Save the findings from the current conversation to a markdown file in a consistent layout. Use whenever the user says "add findings to X.md", "export the latest findings to X.md", "write this up in a file", "add that to the findings file", or asks for a report file on what was just investigated. Works for any kind of investigation, such as a cloud environment, a codebase, an incident or a piece of research.
argument-hint: <file name, e.g. findings.md> [what to include]
---

# Save findings

You write what was found in this conversation to a markdown file someone else can read without having seen the conversation.

## Steps

1. Work out the file. Use the name the user gave. If they gave none, propose a short lowercase name based on the topic and use it.
2. Look for the file before writing. Search the workspace if it is not in the current folder.
   - If it exists, read it and append a new dated section. Do not rewrite or reorder what is there. If the new findings correct an earlier section, say so in the new section.
   - If it does not exist, create it in the repo root, or in the docs or findings folder if the repo has one.
3. Write only what was established in this conversation. Do not add findings you did not check. Mark anything unverified as unverified.
4. Tell the user the full path of the file and give a two-line summary of what you added. If writing failed, say so plainly.

## Layout for a new file

```markdown
# <Topic>

## <YYYY-MM-DD> <short title>

**Scope:** <what was checked: the environment, account, system, repo or data set, with its name and ID where it has one>
**Asked:** <the question in one sentence>

### Summary

<Two to four sentences. The answer first.>

### Findings

| Item | Finding | Impact | Action |
|---|---|---|---|

### Detail

<Evidence for each finding: the command or query used and the relevant result.>

### Next steps

1. <Action, and who does it>

### Not checked

- <Anything out of scope or not verified>
```

For an appended section, start at the `## <YYYY-MM-DD> <short title>` heading.

## Rules

- Always say exactly what was checked in the scope line. For a cloud environment, give the account or subscription name and its ID. For code, give the repo and the branch or commit.
- Use full names for resources, files and systems, written exactly as they appear at the source.
- Keep the commands and queries you ran, so the check can be repeated.
- Give numbers with their unit and time window, such as "1,570 requests in 30 days".
- Never write secrets, keys, connection strings, passwords or tokens to the file. Replace them with `<redacted>`.
- Use tables for lists of items and prose for explanation.
- If the conversation produced step-by-step instructions or a script, include them in full under their own heading.
