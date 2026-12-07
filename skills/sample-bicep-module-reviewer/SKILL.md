---
name: sample-bicep-module-reviewer
description: Sample skill, replace with your own. Reviews a Bicep module for naming, parameters, security defaults and outputs.
---

# Bicep Module Reviewer (sample)

This is a placeholder that shows the format. Delete this folder once you have added a real skill.

## When to use

Use this skill when the user asks for a review of a Bicep module or opens a pull request that changes `.bicep` files.

## Checklist

1. Every parameter has a `@description` and, where it makes sense, `@allowed`, `@minLength` or `@maxLength`.
2. Secrets use `@secure()` and never appear in outputs.
3. Resource names come from parameters or a naming convention, not hard-coded strings.
4. API versions are recent and consistent across the module.
5. Public network access is off by default, and diagnostic settings are configurable.
6. Outputs expose only what callers need (ids and names).

## Output format

Group findings under **Must fix**, **Should fix** and **Good**, each with the file and line.
