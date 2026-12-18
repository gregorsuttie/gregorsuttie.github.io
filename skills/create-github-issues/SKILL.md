---
name: create-github-issues
description: Break a plan, spec or the current conversation into a set of small, independently deliverable GitHub issues, each stating which issues block it, and create them in a GitHub repo the user names. Run it with /create-github-issues.
argument-hint: <owner/repo> [spec path, issue number or URL to break down]
disable-model-invocation: true
---

# Create GitHub issues

You break a plan, spec or conversation into a set of GitHub issues and create them in the repo the user chooses. Each issue is a tracer bullet: a thin vertical slice that works end to end, and it says which other issues block it.

## Steps

### 1. Get the repo

The issues go in the repo the user names, which is not always the repo you are working in.

- If the user gave a repo as an argument or in their message, use it. Accept `owner/repo` or a full GitHub URL.
- If they did not, ask: "Which GitHub repo should I create the issues in? Give it as owner/repo." Wait for the answer. Do not guess from the current folder's git remote, though you may offer that remote as a suggestion.

Then check you can use it before doing any other work:

```sh
gh auth status
gh repo view <owner/repo> --json nameWithOwner,hasIssuesEnabled,viewerPermission
```

Stop and tell the user if `gh` is not installed or not signed in, if the repo is not found, if issues are turned off, or if the permission is `READ`. Pass `--repo <owner/repo>` on every `gh` command from here on.

### 2. Gather context

Work from what is already in the conversation. If the user passed a reference such as a spec path, an issue number or a URL, fetch it and read all of it. For an issue, read the comments too:

```sh
gh issue view <number> --repo <owner/repo> --comments
```

If that source is an issue in the same repo, it is the **parent issue** for step 6.

### 3. Explore the codebase (optional)

If the code for the target repo is available locally and you have not explored it yet, do so to understand how things stand today. Use the project's own terms in issue titles and descriptions, and respect any architecture decision records in the area being changed.

Look for refactoring that would make the work easier and can be done first. Make the change easy, then make the easy change.

### 4. Draft vertical slices

Break the work into tracer bullet issues.

- Each slice cuts a narrow but complete path through every layer (schema, API, UI, tests). It is vertical, not a horizontal slice of one layer.
- A finished slice can be demoed or verified on its own.
- Each slice is small enough to be done in a single fresh session.
- Any preparatory refactoring goes first.

Give each issue its **blocking edges**: the other issues that must be finished before it can start. An issue with no blockers can start straight away.

**Wide refactors are the exception.** A wide refactor is one mechanical change, such as renaming a column or retyping a shared symbol, that touches so much of the codebase that no vertical slice can land with the build passing. Do not force it into a tracer bullet. Sequence it as expand and contract:

1. Expand: add the new form beside the old one, so nothing breaks.
2. Migrate: move the call sites over in batches, by package or by directory. Each batch is its own issue, blocked by the expand issue. The build stays green between batches because the old form still exists.
3. Contract: delete the old form once nothing uses it, in an issue blocked by every migrate batch.

If even the batches cannot pass on their own, keep the same sequence but have them share an integration branch, and add a final "integrate and verify" issue blocked by all of them. The build is only promised green at that last issue.

### 5. Check the breakdown with the user

Show the proposed breakdown as a numbered list, with the target repo named at the top. For each issue show:

- **Title**: a short descriptive name
- **Blocked by**: which other issues must be finished first, if any
- **What it delivers**: the end-to-end behaviour this issue makes work
- **Label**: `Epic` or `Issue`

Ask the user:

- Is the size of the issues right, or are they too coarse or too fine?
- Are the blocking edges right? Does each issue depend only on issues that really gate it?
- Should any issues be merged or split?
- Should the issues get any labels besides `Issue` or `Epic`, one of which is always added, or a milestone or an assignee?

Change the breakdown until the user approves it. Do not create anything in GitHub before they do.

### 6. Create the issues

Before creating, check for likely duplicates and list any you find to the user:

```sh
gh issue list --repo <owner/repo> --state open --search "<key words from the title>"
```

Create one issue per slice, blockers first, so that each issue can refer to its blockers by their real numbers. Write each body to a temporary file using the template below and create the issue from it:

```sh
gh issue create --repo <owner/repo> --title "<title>" --body-file <file> --label "<Issue or Epic>"
```

Keep the number and URL that each command returns.

**Labels.** Every issue you create gets exactly one of two labels, passed with `--label` on `gh issue create`:

- `Epic` if the issue is an epic. An epic is an issue the user asked for as an epic, or an umbrella issue that groups the other issues in the set and is not itself a slice of work.
- `Issue` for everything else.

Never put both on the same issue. Check the label you need exists with `gh label list --repo <owner/repo>` first. GitHub label names are not case sensitive, so if the repo already has `epic` or `issue` in another case, use it as it is spelled there and do not create a second one. If it does not exist, create it:

```sh
gh label create "<Issue or Epic>" --repo <owner/repo> --description "Created by the create-github-issues skill"
```

If you create an epic together with the issues that deliver it, create the epic first and treat it as the parent issue for the rest, as described under "Parent issue" below.

Apply any other labels only if the user asked for them. If one of those is missing from the repo, ask before creating it.

**Epic template.** Write an epic from the target repo's own epic template when it has one. List the repo's issue templates:

```sh
gh api graphql -f query='query { repository(owner: "<owner>", name: "<repo>") { issueTemplates { name about title filename body } } }'
```

Use the template named "Epic template". If there is none with that exact name, use the one template whose name or description says it is the general template for epics. Do not use a template for a specific kind of epic, such as a migration or an onboarding, unless the user asked for that kind. Then:

- Use the template's `body` as the issue body. Keep its headings and their order, and replace the placeholder text under each heading with the real content. Do not add the sections from this skill's own issue template.
- Start the title with the template's `title` prefix, for example `[EPIC] <title>`.
- If the template has a task list of issue references, such as `- [ ] #`, create the epic with that list empty. Once the issues that deliver the epic exist, fill the list with one `- [ ] #<number>` line each, using `gh issue edit <epic number> --repo <owner/repo> --body-file <file>`.
- Create the issue with `--body-file`, not `--template`. `gh` does not accept the two together.

If the repo has no epic template, write the epic with this skill's own issue template. Say in the report which one was used.

**Blocking edges.** Try GitHub's own "blocked by" relationship first. It takes the blocking issue's database ID, not its number:

```sh
gh api repos/<owner/repo>/issues/<blocker number> --jq .id
gh api -X POST repos/<owner/repo>/issues/<number>/dependencies/blocked_by -F issue_id=<blocker id>
```

If the first of these calls fails, stop trying it and list the blockers in a "Blocked by" section of each issue body instead, as `#<number>` references. Use one method for the whole set, not a mix.

**Parent issue.** If the work came from an existing issue in the same repo, or you created an epic for the set, make each new issue a sub-issue of it. With `gh` 2.94 or later, add `--parent <parent number>` to `gh issue create`. With an older `gh`, link it afterwards using the new issue's database ID:

```sh
gh api -X POST repos/<owner/repo>/issues/<parent number>/sub_issues -F sub_issue_id=<new issue id>
```

If neither works, rely on the "Parent" section of the body. Do not close, edit or comment on the parent issue.

If a command fails part way through, stop and tell the user which issues were created and which were not. Do not start again from the top, or you will create duplicates.

### 7. Report

Give the user a table of what was created: number, title, blocked by, and URL. Say which issues can be started now, meaning those with no open blockers. Say how the blocking edges were recorded, as GitHub relationships or as text in the body.

## Issue template

```markdown
## Parent

#<parent number> (only if the work came from an existing issue, otherwise leave this section out)

## What to build

The end-to-end behaviour this issue makes work, from the user's point of view. Not a layer-by-layer implementation list.

## Acceptance criteria

- [ ] Criterion 1
- [ ] Criterion 2

## Blocked by

- #<number> for each blocking issue, or "None (can start immediately)". Leave this section out if the blockers were set as GitHub relationships.
```

## Rules

- Never create issues in a repo the user has not named or confirmed.
- Never create issues before the user has approved the breakdown.
- Avoid specific file paths and code snippets in issue bodies. They go stale fast. The exception is a snippet from a prototype that records a decision more exactly than prose can, such as a state machine, a schema or a type shape. Include only the part that carries the decision and say it came from a prototype.
- Never put secrets, keys, connection strings, passwords or tokens in an issue. Check whether the repo is public before including anything internal, and ask if unsure.
- Do not @mention people in issue bodies unless the user asked for it. A mention sends that person a notification.
