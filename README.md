# Agent Skills gallery

A catalog of agent skills, published with GitHub Pages. Every push to `main` rebuilds and deploys the site.

## Add a skill

1. Create a folder under `skills/` named after the skill, in lowercase with hyphens, for example `skills/azure-cost-checker/`.
2. Put the skill's `SKILL.md` in it. The `name` and `description` lines at the top are read by the site.
3. Optionally add a `metadata.json` next to it:

   ```json
   {
     "title": "Azure Cost Checker",
     "category": "FinOps",
     "tags": ["azure", "cost"],
     "level": "beginner",
     "version": "1.0.0",
     "platforms": ["Claude Code", "GitHub Copilot"]
   }
   ```

   Every field is optional. Without the file, the title comes from the folder name and the skill is listed as "Uncategorised".
4. Commit and push. The category filters update on their own.

Folders whose names start with `_` are ignored, which is handy for drafts.

## Preview locally

```
node build.mjs --serve
```

Then open http://localhost:4000. Node 20 or later is needed; there is nothing to install.

## Change the site text

Edit `site.json` for the title, heading, tagline and GitHub link. Styles are in `assets/styles.css`.

## Card colour and icon

Each category gets its own banner colour and icon automatically. To choose them for one skill, add these to its `metadata.json`:

- `"hue"`: a colour as a number from 0 to 360 (0 red, 38 gold, 158 green, 190 teal, 228 blue, 275 purple).
- `"icon"`: one of `pen`, `hexagon`, `chart`, `shield`, `cloud`, `code`, `box`.
