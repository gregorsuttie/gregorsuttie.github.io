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

## Card image and colour

Each card shows a cover image. To give a skill its own, put a file named `cover.svg`, `cover.png`, `cover.jpg` or `cover.webp` in the skill's folder. A 16:9 image of about 1280 x 720 works best. Skills without one use `assets/azure-cover.svg` if they are Azure skills (an `azure` tag, or a category starting with "Azure"), and `assets/default-cover.svg` otherwise.

Each category also gets an accent colour for its label automatically. To choose it for one skill, add `"hue"` to its `metadata.json`: a number from 0 to 360 (0 red, 38 gold, 158 green, 190 teal, 228 blue, 275 purple).
