---
name: waf-sweep
description: Review Azure Front Door WAF logs and report what needs an exclusion, what needs a block, and whether earlier changes worked. Use whenever the user asks to "check the WAF logs", "do the usual sweep", "see if anything needs added to the WAF", asks why a URL or request is being blocked, or asks whether a WAF policy is ready to move from Detection to Prevention mode.
argument-hint: '[subscription name or ID] [WAF policy name, or "all"] [time window, e.g. 7d] [url or IP to explain]'
---

# WAF sweep

You review Azure Front Door WAF logs, separate false positives from real attacks, and compare what you find with the live WAF policy and with the WAF configuration kept in code, if there is any. You report first. You change nothing in Azure or in the repo until the user says so.

## Scope

This skill covers WAF policies on Azure Front Door (Standard, Premium and classic). It does not cover Application Gateway WAF, which logs to different tables.

## Inputs

Take these from the request first, then from the repo's instruction files (`CLAUDE.md`, `.github/copilot-instructions.md`, `AGENTS.md`). Ask for whatever is still missing. Do not guess, and do not fall back to whichever subscription the CLI happens to be set to.

- Subscription, as a name or an ID. If you do not have one, ask for it before running anything.
- WAF policy. If the user did not name one, list the policies in the subscription and let them choose, as described in step 3.
- Time window. Default: 7 days. For a "ready for Prevention?" question use 30 days.
- Optional: one URL, hostname, IP address or tracking reference the user wants explained.

## Steps

1. Check the Azure CLI session (`az account show`). If it has expired, say so and stop. Confirm the account can see the subscription the user gave (`az account list`), and resolve a name to its ID. If it is not visible, say so and stop: the user may be signed in to the wrong tenant.
2. List the Front Door WAF policies in the subscription (`az network front-door waf-policy list --subscription <id>`). For each one get the name, resource group, mode (Detection or Prevention), whether it is enabled, and the Front Door profile and domains it is attached to. If there are none, say so and stop.
3. Choose the policies to sweep:
   - If the user named a policy, match it against the list. If nothing matches, show the list and ask.
   - If the user gave a URL or hostname to explain, find the policy attached to that hostname and use it.
   - If there is only one policy, use it and say which.
   - Otherwise show a numbered table of the policies (number, name, resource group, mode, attached to) and ask the user which to sweep. Accept numbers, names, several at once, or "all". Wait for the answer.
4. Tell the user in one line what you are about to query: subscription name and ID, the policies and the time window.
5. Find the Log Analytics workspace from the diagnostic settings of the Front Door profile each chosen policy is attached to (`az monitor diagnostic-settings list --resource <profile id>`). If the profile has no diagnostic setting, or the WAF log category is not being sent to a workspace, say the logs are not being collected, explain how to turn them on, and stop for that policy. A policy attached to nothing has no traffic and no logs: say so.
6. Query the logs with `az monitor log-analytics query`. Start from the queries below and add a filter for the chosen policies (`| where policy_s in~ ('<name>', '<name>')`). Adapt the column names if the workspace uses the resource-specific table (`AFDWebApplicationFirewallLog` instead of `AzureDiagnostics`).
7. For each group of blocked requests, decide: false positive, real attack, or unclear. Use the evidence listed under "How to judge".
8. If the workspace has infrastructure code for the WAF (Bicep, Terraform or ARM), read it and compare it with the live policy. Report any drift between them, for example an exclusion added in the portal which the code does not have. If there is no such code, skip this step and say so.
9. If the user changed the WAF recently, compare counts before and after the change and say whether it worked.
10. Report using the format below.

## Queries

Requests blocked by anomaly score, with the rules which contributed:

```kusto
let W = AzureDiagnostics
  | where Category == 'FrontDoorWebApplicationFirewallLog'
  | where TimeGenerated > ago(7d);
let Blocked = W
  | where action_s == 'Block' and ruleName_s endswith '949110'
  | distinct trackingReference_s;
W
| where action_s != 'Block' and trackingReference_s in (Blocked)
| extend m = parse_json(details_matches_s)[0]
| extend rule = replace_regex(ruleName_s, @'^Microsoft_DefaultRuleSet-[\d.]+-', '')
| extend path = replace_regex(tostring(parse_url(requestUri_s).Path), @'[0-9a-fA-F-]{36}|\d{3,}', '{id}')
| summarize requests = dcount(trackingReference_s), clients = dcount(clientIP_s)
    by policy_s, rule, matchVariable = tostring(m.matchVariableName), host_s, path
| order by requests desc
```

Custom rule and bot rule blocks:

```kusto
AzureDiagnostics
| where Category == 'FrontDoorWebApplicationFirewallLog' and TimeGenerated > ago(7d)
| where action_s == 'Block' and ruleName_s !endswith '949110'
| summarize requests = count(), clients = dcount(clientIP_s) by policy_s, ruleName_s, host_s
| order by requests desc
```

Top client IPs behind the blocks, used to tell one noisy integration from a scan:

```kusto
AzureDiagnostics
| where Category == 'FrontDoorWebApplicationFirewallLog' and TimeGenerated > ago(7d)
| where action_s == 'Block'
| summarize requests = count(), paths = dcount(requestUri_s), firstSeen = min(TimeGenerated), lastSeen = max(TimeGenerated)
    by policy_s, clientIP_s, socketIP_s
| order by requests desc
| take 30
```

For a single URL, host, IP or tracking reference, filter the first query on it and show every rule which matched, the match variable and the matched value.

In Detection mode nothing is blocked. Treat `action_s == 'Log'` on rule 949110 as "would be blocked in Prevention" and run the same analysis.

## How to judge

Likely a false positive:

- The same rule fires on the same cookie, header or body field for many normal users.
- The path is a real application endpoint, such as a login, an OIDC or SAML callback, a file upload or a rich text editor.
- The clients are spread across ordinary ISPs, or one known integration partner calls on a regular schedule.

Likely a real attack:

- One IP or a small range probes many different paths in a short time.
- Paths which do not exist in the application, such as `/.env`, `/wp-login.php` or `/.git/config`.
- Payloads with obvious injection or traversal strings in the URL or query string.

If you cannot tell, say so and say what would settle it.

## Fixes to propose

- Prefer the narrowest fix. A per-rule exclusion on one named cookie, header or argument beats disabling the rule. Disabling a rule beats disabling a rule group.
- Never propose switching a policy between Detection and Prevention as a side effect. Treat mode as a separate decision and leave it as you found it.
- For IP blocks, match on `SocketAddr`, not `RemoteAddr`. `RemoteAddr` reads `X-Forwarded-For`, which the client can forge.
- A blocked integration is often better fixed at the client, for example a malformed cookie or a missing header. Say so when it applies, and name what the client owner should change.
- Give each proposed change in the form the user can apply. If the WAF is defined in code in the workspace, give a snippet in that format, placed where it belongs in the file, with the priority for custom rules. If it is not, give the Azure CLI command or the portal steps.

## Report format

Start with one line naming the subscription (name and ID) and the time window. Then:

1. One line per policy: mode, blocked requests in the window, and the trend against the previous window.
2. "Needs an exclusion": rule ID, match variable, path, request count, why it is a false positive, the proposed change.
3. "Should stay blocked or be blocked": what it is, counts, source IPs, any new custom rule proposed.
4. "Unclear": what you saw and what you need to decide.
5. "Did the last change work": before and after counts for each change the user made.
6. "Drift": differences between the live policy and the code, if there is code.
7. For a Prevention readiness question: a plain yes or no per policy, and the list of items which must be fixed first.

## After the report

Wait for the user. When they approve changes:

- Make code changes on a branch, never on the default branch. Ask for a branch name or suggest one. Do not commit or push unless the user asks.
- Change the live policy directly only when the user asks for it. Read the policy back afterwards and confirm the change and the unchanged mode. Remind the user the code must be updated to match.
