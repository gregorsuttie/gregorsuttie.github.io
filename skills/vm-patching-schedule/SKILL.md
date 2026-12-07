---
name: vm-patching-schedule
description: Report the patching schedule for one or many Azure virtual machines in a single table, including the maintenance configuration, the window and whether it reboots. Use whenever the user asks "what is the patching schedule for <vm>", "which VMs are in this maintenance schedule", "which schedules would reboot a VM", or wants to know which VMs have no patching set up.
argument-hint: <subscription name or ID> [vm names, a resource group, a maintenance configuration, or "all"]
---

# VM patching schedule

You answer patching questions for a whole list of VMs in one pass, so the user does not have to ask about each VM separately. This skill only reads. It changes nothing.

## Inputs

- One or more VM names, a resource group, a maintenance configuration name, or "all".
- The subscription to search, as a name or an ID. More than one is fine. If the user did not give one and the repo's instruction files do not name one, ask the user for the subscription name or ID before running anything. Do not fall back to whichever subscription the CLI happens to be set to. Search every subscription the account can see only when the user asks for "all subscriptions".
- If the user gave a subscription but nothing else, report on every VM in it.

## Steps

1. Check the Azure CLI session (`az account show`). If it has expired, say so and stop. Confirm the account can see the subscription the user gave (`az account list`). If the user gave a name, resolve it to its ID. If it is not visible, say so and stop: the user may be signed in to the wrong tenant.
2. Tell the user in one line which subscription you are about to query, by name and ID.
3. Get the VMs, their patch settings and their maintenance assignments with Azure Resource Graph, passing the subscription on every query (`az graph query -q "<query>" --subscriptions <id> --first 1000`). This needs the `resource-graph` extension. If a result comes back with a skip token, page through it so no VMs are missed.

   A maintenance configuration can live in a different subscription from the VMs it patches. If an assignment points at a configuration outside the subscription you are searching, read that configuration by its ID so its window still appears in the report.

   VMs and patch settings:

   ```kusto
   resources
   | where type =~ 'microsoft.compute/virtualmachines'
   | extend os = tostring(properties.storageProfile.osDisk.osType)
   | extend patchMode = coalesce(
       tostring(properties.osProfile.windowsConfiguration.patchSettings.patchMode),
       tostring(properties.osProfile.linuxConfiguration.patchSettings.patchMode))
   | extend bypass = coalesce(
       tostring(properties.osProfile.windowsConfiguration.patchSettings.automaticByPlatformSettings.bypassPlatformSafetyChecksOnUserSchedule),
       tostring(properties.osProfile.linuxConfiguration.patchSettings.automaticByPlatformSettings.bypassPlatformSafetyChecksOnUserSchedule))
   | project id, name, resourceGroup, subscriptionId, os, patchMode, bypass,
       power = tostring(properties.extended.instanceView.powerState.displayStatus)
   ```

   Static assignments:

   ```kusto
   maintenanceresources
   | where type =~ 'microsoft.maintenance/configurationassignments'
   | project vmId = tolower(tostring(properties.resourceId)),
       configId = tolower(tostring(properties.maintenanceConfigurationId))
   ```

   Maintenance configurations:

   ```kusto
   resources
   | where type =~ 'microsoft.maintenance/maintenanceconfigurations'
   | project configId = tolower(id), configName = name,
       scope = tostring(properties.maintenanceScope),
       start = tostring(properties.maintenanceWindow.startDateTime),
       duration = tostring(properties.maintenanceWindow.duration),
       timeZone = tostring(properties.maintenanceWindow.timeZone),
       recurEvery = tostring(properties.maintenanceWindow.recurEvery),
       reboot = tostring(properties.installPatches.rebootSetting),
       classifications = strcat(
         tostring(properties.installPatches.windowsParameters.classificationsToInclude),
         tostring(properties.installPatches.linuxParameters.classificationsToInclude))
   ```

4. Check for dynamic scopes. A VM with no static assignment can still be covered by a configuration which targets it by subscription, resource group, location or tag. List the dynamic scope assignments for each configuration and match their filters against each VM. If you cannot read them, say the dynamic scope check was not done.
5. If Resource Graph is not available, fall back to `az maintenance assignment list` per VM and `az maintenance configuration show` per configuration. Run these in a loop, not one request to the user per VM.
6. Join the results and report.

## Report format

Start with one line naming the subscription searched, by name and ID, and the number of VMs found. Then one table, sorted by configuration then VM name:

| VM | Resource group | OS | Patch mode | Maintenance configuration | Recurs | Window start (time zone) | Duration | Reboot | Classifications |
|---|---|---|---|---|---|---|---|---|---|

Then, as short lists:

- VMs with no schedule at all.
- VMs with a schedule which cannot run as set up. A schedule from Azure Update Manager needs patch mode `AutomaticByPlatform` with the bypass setting true.
- VMs in more than one configuration.
- Configurations with reboot setting `Always` or `IfRequired`, when the user asked what could reboot a VM.
- VMs the user named which you could not find, with the subscriptions you searched.

## Rules

- State the time zone on every window. Add the UTC equivalent if the user's question involves an incident time or a change window.
- Give `recurEvery` in plain words as well, such as "second Tuesday of every month".
- Guest patching schedules (`InGuestPatch` scope) and platform maintenance (`Host`, `OSImage`) are different things. Label which one each configuration is.
- Do not guess a schedule from a naming convention. Report what the configuration says.
