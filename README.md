# Parker Jones · Portfolio

A plain HTML/CSS/JS site: a clean light layout by default, 13 light and dark color palettes (moon/sun toggle plus a palette picker), a rotating project showcase up top, and a pop-out terminal. No build step, no frameworks. GitHub Pages serves it as-is.

## Files

| File | What it is | Edit it? |
|---|---|---|
| `content.js` | Every word on the site: intro, photo, education, projects, work, skills, links | **Yes, this is the one** |
| `images/` | Your photo, project photos and screenshots, and `og-card.png` (the link-preview image) | Add files here |
| `index.html` | Page skeleton | Rarely |
| `themes.js` | The color palettes in the palette picker (Paper, Solarized, Gruvbox, Dracula, Nord, …). Copy a block to add your own | Optional |
| `styles.css` | Colors, fonts, layout (light colors are the `--` variables at the top, dark ones right below) | Only to change the look |
| `main.js` | Turns `content.js` into the page and runs the terminal | No |

## Editing content

New fields in `content.js`:

- **`eyebrow`**: the small label above your name.
- **`focus`**: the short tags under the intro (what kind of work you want).
- **`showcase`**: the rotating images beside your intro. Each links to its project. Put your best visuals here (a photo of the wristband prototype would be great).
- **`facts`**: the "at a glance" strip (degree, GPA, graduation, internship term). Keep it to about four.
- Project **status** ("Ongoing" / "Completed") is automatic: any project whose `dates` include "Present" is Ongoing.
- The **filter buttons** above the projects come from `filters` and each project's `tags`.


Open `content.js` on GitHub (click the file, then the pencil icon), change text, and click **Commit changes**. The live site updates in about a minute.

- **Add a project:** copy a whole `{ ... },` block inside `projects`, paste it, edit it. Position in the list = position on the page.
- **Featured vs. other projects:** `featured: true` puts a project in "Selected work" as a large pane (keep it to your best 3 to 5). Everything else shows in the "More projects" listing. The first 3 bullets of a featured project show right away; the rest sit behind "+ N more".
- **Terminal name:** the console's `ls` and `open` commands use a short name built from the first two words of the title (e.g. `scissor-lift`). To choose your own, add `cmd: "wristband"` to a project.
- **Add photos:** open the `images/` folder on GitHub, click Add file → Upload files, and drop them in. Then in that project set
  `images: [{ src: "images/wristband.jpg", alt: "Haptic wristband prototype", caption: "Optional caption" }]`
  - The first image is the big one on featured projects; the rest become thumbnails. Visitors can click any image to page through them full size.
  - Mark tall phone screenshots with `kind: "phone"` so they aren't cropped (see Pivot).
  - Keep each file under ~500 KB. Phone photos are often 3–5 MB, so resize to ~1600px wide first (on a Mac: open in Preview → Tools → Adjust Size).
  - File names are case-sensitive on the live site: `Wristband.JPG` and `wristband.jpg` are different files.
- **Your photo:** replace `images/parker.jpg` with a new file of the same name, or point `photo.src` somewhere else. Set `src: ""` to hide it.
- **Add links:** `links: [{ label: "Code on GitHub", url: "https://github.com/..." }]`.
- **Resume button:** upload your PDF as `resume.pdf` next to `index.html`, then set `resume: "resume.pdf"` under `contact`. The terminal's `resume` command uses it too.

If the page goes blank after an edit, it's almost always a missing comma or quote in `content.js`. Check the line you just changed.

## The terminal

The terminal opens from the **>_ Terminal** button in the top bar, the link under the intro, or the backtick key (`` ` ``); Esc or `exit` closes it. It's optional for visitors; everything on the page reads without it. Commands: `help`, `theme <name>` / `theme list`, `whoami`, `ls`, `open <name>`, `education`, `experience`, `skills`, `contact`, `resume`, `clear`, and `sudo hire parker`. Tab completes, and the up arrow recalls earlier commands.

## Previewing locally (optional)

From this folder run `python3 -m http.server` and visit http://localhost:8000.

## On phones

Project write-ups, coursework and skill groups fold into tap-to-open dropdowns, and project photos (plus the showcase at the top) swipe sideways. On wider screens everything stays open.

## Link previews, search and the 404 page

- **`images/og-card.png`** is the picture shown when the site is shared on LinkedIn, iMessage, Slack, etc. It matches the site design. If you replace it, bump `?v=2` to `?v=3` in the two `og-card.png` lines in `index.html` so those sites fetch the new one. LinkedIn caches previews; paste your URL into the LinkedIn Post Inspector to refresh it.
- The `<script type="application/ld+json">` block in `index.html` tells Google your name, school and LinkedIn/GitHub. Update it if those change.
- **`404.html`** is shown for any mistyped URL. It uses the same styles and the visitor's palette.
- On laptops the headshot shows large beside your intro; on phones it's the small one next to your name. For a sharper laptop photo, replace `images/parker.jpg` with a larger version (at least ~650 px wide).

## Live app links and 3D models

- **Live app buttons:** give a project link `primary: true` (e.g. `{ label: "Open the app", url: "https://…", primary: true }`). Primary links show as a filled button right under the project summary; other links stay at the bottom of the card.
- **Rotatable CAD:** put `.stl` files in `/models` and add a `models` list to an image entry. The image then shows a "Rotate in 3D" badge and opens a 3D viewer (drag to rotate, scroll or pinch to zoom, double-click to reset). With several models, chips let visitors switch parts:

  ```js
  { src: "images/render.webp", alt: "…", caption: "…",
    models: [
      { label: "Final", src: "models/final.stl", yaw: 215, pitch: 18, note: "Optional caption for this part" },
      { label: "v1", src: "models/v1.stl" },
    ] }
  ```

  `yaw`/`pitch` (degrees) set the starting camera angle. STLs that contain several separate bodies are split automatically: the viewer adds an **Explode** slider (and plays a short explode animation when opened), and visitors can click a part to highlight it or double-click to show it alone. Parts are numbered largest first; to show real names, add `parts: ["Base plate", "Knob", …]` to that model in the same order. Every model also gets a **Section** slider with X/Y/Z buttons that slices it open (cut faces show in orange). Files are assumed Z-up, like most CAD exports. The viewer is `viewer3d.js` (no libraries).
