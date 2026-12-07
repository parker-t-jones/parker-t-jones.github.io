/* =====================================================================
   SITE CONTENT: this is the only file you need to edit.

   - Change any text between quotes. Keep the quotes and the commas.
   - To add a project, copy one whole { ... } block in `projects`,
     paste it where you want it to appear, and edit it. Order here is
     the order on the page.
   - featured: true puts a project in "Selected work" as a large case
     study (keep it to your best 3 to 5). Everything else shows as a
     compact card under "More projects".
   - The first 3 bullets show right away on featured projects; any more
     sit behind "More detail".
   - To hide something without deleting it, wrap it in /* ... * /
     (no space between * and /).
   - Images: upload the file into the /images folder, then list it like
       images: [{ src: "images/wristband.jpg", alt: "What the photo shows", caption: "Optional caption" }]
     The first image is the big one on featured projects; the rest show
     as thumbnails. Visitors can click any image to page through them
     full size. Mark tall phone screenshots with  kind: "phone"  so they
     aren't cropped. Photos and wide screenshots need nothing extra.
     Keep each image under about 500 KB (resize to ~1600px wide first).
   - Links: links: [{ label: "Code on GitHub", url: "https://..." }]
     Links show as buttons under the project, in the order you list them.
   - Tags drive the filter buttons. Use any of the names in `filters`.
   ===================================================================== */

const SITE = {
  name: "Parker Jones",
  // Small label above your name.
  eyebrow: "Duke University \u00b7 Class of 2029",
  headline: "Electrical & Computer Engineering + Computer Science",
  intro:
    "I build across the whole stack: firmware and sensor hardware, mechanical parts cut on a CNC mill, and the apps and backends that sit on top. Here's what I've made so far.",
  location: "Tampa, FL",
  // Your photo at the top of the page. Replace the file in /images to change it,
  // or set src to "" to hide it.
  photo: { src: "images/parker.jpg", alt: "Parker Jones" },
  // One line under the intro saying what you're looking for. Leave "" to hide it.
  availability: "Looking for Summer 2027 internships in embedded systems, firmware, hardware and software.",

  // Short tags under the intro for the kinds of work you want to do.
  focus: ["Embedded systems", "Firmware", "Hardware bring-up", "Full-stack apps"],

  // The rotating images beside your intro at the top of the page. Each one links
  // to its project (project: the project's title). Put your best visuals here,
  // e.g. a photo of the wristband prototype once you have one:
  //   { src: "images/wristband.jpg", alt: "...", caption: "...", project: "Scissor-Lift Object Detection System" },
  // Mark tall phone screenshots with kind: "phone". Use [] to hide the showcase.
  showcase: [
    { src: "images/haptic-pcb-3d.webp", alt: "3D render of the haptic wristband PCB", caption: "Haptic wristband PCB for the Skanska scissor-lift project", project: "Scissor-Lift Object Detection System" },
    { src: "images/scissor-cad-sensor-module.webp", alt: "CAD render of the scissor-lift sensor module", caption: "Scissor-lift sensor module I designed in CAD", project: "Scissor-Lift Object Detection System" },
    { src: "images/pivot-web-home.webp", alt: "Pivot web app home screen", caption: "Pivot: the week's games and the one that matters most", project: "Pivot" },
    { src: "images/pivot-ios-board.webp", kind: "phone", alt: "Pivot iOS board screen", caption: "Pivot on iOS, built with React Native (Expo)", project: "Pivot" },
    { src: "images/pivot-web-watchlist.webp", alt: "Pivot watchlist table", caption: "Pivot: every player, bet and pool, with where to watch", project: "Pivot" },
  ],

  // The "at a glance" boxes under the intro, so a recruiter gets the key facts in
  // five seconds. Edit, reorder or delete any of them. {projects} is replaced
  // with how many projects are listed below.
  facts: [
    { value: "ECE + CS", label: "Double major" },
    { value: "3.925", label: "GPA" },
    { value: "May 2029", label: "Graduation" },
    { value: "Summer 2027", label: "Internship" },
  ],

  contact: {
    email: "parker.t.jones07@gmail.com",
    linkedin: "https://www.linkedin.com/in/parkerjones0525",
    github: "https://github.com/parker-t-jones",
    // Put a PDF named resume.pdf next to index.html, then set this to "resume.pdf".
    // Leave it as "" to hide the resume button.
    resume: "",
  },

  education: {
    school: "Duke University",
    degree: "B.S.E., Electrical & Computer Engineering and Computer Science (double major)",
    gpa: "3.925",
    graduation: "Expected May 2029",
    coursework: [
      "Fundamentals of Electrical and Computer Engineering",
      "Intro to Signals and Systems",
      "Data Structures and Algorithms",
      "Computing for Engineers",
      "Matrices and Vectors",
      "Laboratory Calculus I and II",
      "Introductory Mechanics",
      "Engineering Design and Communication",
      "Design to Deliver",
      "Core Concepts in Chemistry",
    ],
  },

  // Filter buttons shown above the project list ("All" is added automatically).
  filters: ["Hardware", "Firmware", "Software", "Mechanical", "Audio"],

  projects: [
    {
      title: "Pivot",
      featured: true,
      subtitle: "Roster-aware sports viewing app",
      role: "Independent Project",
      dates: "2025 – Present",
      tags: ["Software"],
      summary:
        "Connects a fantasy roster to live NFL game events and sends you to the broadcast that matters to your players.",
      bullets: [
        "Architect a pnpm-workspace monorepo with separate services for ESPN game-event ingestion, a switching/decision engine, a notification dispatcher, and a REST/WebSocket API, plus an Expo (React Native) mobile client and shared TypeScript types.",
        "Link a user's fantasy roster (Sleeper integration or manual entry) to real-time game events and route them to the most relevant live broadcast via deep link or TV casting.",
        "Tackle stream synchronization by splitting alerts into a spoiler-free routing nudge and a delay-sensitive reveal, comparing three live sports-data providers on cost, latency and licensing, and running a latency probe that measured a roughly 28 to 32 second feed-to-broadcast delay against YouTube TV.",
        "Deploy on Supabase (Postgres + Auth) and Vercel with a live shareable build ahead of a public release timed to the NFL season.",
      ],
      stack: ["TypeScript", "React Native (Expo)", "Node.js", "Supabase", "Vercel", "Cloudflare"],
      links: [
        { label: "Try the live demo", url: "https://app.pivot-sports.app/demo", primary: true },
        { label: "Website", url: "https://pivot-sports.app" },
        { label: "App Store", url: "https://apps.apple.com/us/app/pivot-fantasy-picks-live/id6817977071" },
        { label: "Code on GitHub", url: "https://github.com/parker-t-jones/pivot" },
        { label: "Website code", url: "https://github.com/parker-t-jones/pivot-sports-site" },
      ],
      images: [
        { src: "images/pivot-web-home.webp", alt: "Pivot web app home: the week's games by kickoff window, the top game, and the user's picks", caption: "Web app: the week's slate, the game that matters most, and your picks" },
        { src: "images/pivot-web-watchlist.webp", alt: "Pivot watchlist table listing each fantasy player with game, network and status", caption: "Watchlist: every player, bet and pool, with where to watch" },
        { src: "images/pivot-web-add-pick.webp", alt: "Pivot add-a-pick panel choosing a game for a spread bet", caption: "Adding a spread pick" },
        { src: "images/pivot-ios-board.webp", kind: "phone", alt: "Pivot iOS board showing the top game and the full slate", caption: "iOS: Board" },
        { src: "images/pivot-ios-my-card.webp", kind: "phone", alt: "Pivot iOS My Card listing fantasy players, pools and bets by game", caption: "iOS: My Card" },
        { src: "images/pivot-ios-watchlist.webp", kind: "phone", alt: "Pivot iOS watchlist with fantasy starters and kickoff times", caption: "iOS: Watchlist" },
        { src: "images/pivot-ios-lineup.webp", kind: "phone", alt: "Pivot iOS sheet for switching the active fantasy lineup", caption: "iOS: switching leagues" },
      ],
    },
    {
      title: "Scissor-Lift Object Detection System",
      featured: true,
      subtitle: "Collision warning for construction scissor lifts, sponsored by Skanska",
      role: "Mechatronics Team Lead, Client-Sponsored Team Project",
      dates: "2025 – Present",
      tags: ["Hardware", "Firmware", "Mechanical"],
      summary:
        "A Time-of-Flight sensing system that warns lift operators before a collision, built by a team of four across mechanical, hardware and software.",
      bullets: [
        "Design the sensor mounts in Fusion 360 through four iterations, from a single-sensor holder to 1×3 and 2×3 angled ToF modules and the full sensor module shown at the expo.",
        "Design an adjustable laser line mount through four versions: v1 to v3 mount parallel to the lift's sides, and v4 moves it onto the front plate, perpendicular to the sides.",
        "Develop a haptic wristband alert so operators are warned without having to hear an alarm over jobsite noise, integrating a Seeed XIAO nRF52840 Sense (BLE), Adafruit DRV2605L haptic driver, 10mm coin LRA motor, and GME12864-11 OLED on dev boards.",
        "Write the wristband's Arduino C++ firmware and test its Bluetooth link and LRA vibration.",
        "Perform hardware bring-up and debugging with oscilloscope and multimeter, plus circuit prototyping and soldering, working hands-on with the ESP32-S3, I2C and VL53L8CX ToF sensors.",
        "Design a custom two-layer PCB that consolidates the wristband onto one board: the XIAO nRF52840 module, DRV2605L haptic driver, LRA motor pads, battery input with a slide power switch, and an I2C header for the display.",
        "Work with the client across multiple semesters, from problem scoping through hardware prototyping.",
      ],
      stack: ["ESP32-S3", "nRF52840 (BLE)", "VL53L8CX ToF", "DRV2605L", "Arduino C++", "I2C", "Fusion 360", "KiCad"],
      links: [
        { label: "Team repo on GitHub", url: "https://github.com/piersonjones704/Scissor-Lift-Project" },
      ],
      images: [
        { src: "images/scissor-cad-sensor-module.webp", alt: "CAD render of the full sensor module shown at the expo: a curved 2x3 ToF sensor faceplate on an enclosure with a carry handle", caption: "Full sensor module (CAD), shown at the expo",
        models: [
          { label: "Full module (expo)", src: "models/scissor-full-module.stl", yaw: 215, pitch: 18 },
          { label: "2×3 ToF module", src: "models/scissor-six-face.stl", yaw: 215, pitch: 18 },
          { label: "1×3 ToF module", src: "models/scissor-three-face.stl", yaw: 215, pitch: 18 },
          { label: "Single-sensor holder", src: "models/scissor-sensor-holder.stl", yaw: 35, pitch: 28 },
        ] },
        { src: "images/scissor-cad-mount-evolution.webp", alt: "Four CAD renders of the sensor mount iterations: single-sensor holder, 1x3 ToF module, 2x3 ToF module, and the full sensor module", caption: "Sensor mount iterations: single holder, 1×3 module, 2×3 module, full module" },
        { src: "images/scissor-cad-laser-mount-v4.webp", alt: "CAD render of the version 4 laser line mount assembly with slotted, graduated adjustment plates and knurled knobs", caption: "Laser line mount v4: adjustable, mounts on the lift's front plate, perpendicular to the sides",
        models: [
          { label: "v4 · front mount", src: "models/scissor-laser-v4-asm.stl", yaw: 35, pitch: 24, note: "Laser line mount v4: mounts on the lift's front plate, perpendicular to the sides." },
          { label: "v3 · side mount", src: "models/scissor-laser-v3-asm.stl", yaw: 35, pitch: 30, note: "Laser line mount v3: mounts parallel to the lift's sides." },
          { label: "v2 · side mount", src: "models/scissor-laser-v2.stl", yaw: 35, pitch: 32, note: "Laser line mount v2: mounts parallel to the lift's sides." },
          { label: "v1 · side mount", src: "models/scissor-laser-v1.stl", yaw: 35, pitch: 32, note: "Laser line mount v1: mounts parallel to the lift's sides." },
        ] },
        { src: "images/scissor-cad-laser-evolution.webp", alt: "Four CAD renders of the laser line mount versions 1 through 4: v1 to v3 side mounts parallel to the lift's sides, v4 a front mount perpendicular to the sides", caption: "Laser line mount v1–v4: v1–v3 mount parallel to the lift's sides; v4 mounts on the front, perpendicular to them" },
        { src: "images/haptic-pcb-3d.webp", alt: "3D render of the haptic wristband PCB with the Seeed XIAO nRF52840 module, DRV2605L haptic driver, slide power switch, I2C header and LRA motor pads", caption: "Haptic wristband PCB: 3D render" },
        { src: "images/haptic-pcb-top.webp", alt: "Top copper layer of the haptic wristband PCB showing BAT+, 3V3, SDA, SCL and LRA traces", caption: "Top copper layer: power, I2C and LRA motor traces" },
        { src: "images/haptic-pcb-bottom.webp", alt: "Bottom copper layer of the haptic wristband PCB showing the ground pour and I2C routing", caption: "Bottom copper layer: ground pour and I2C routing" },
      ],
    },
    {
      title: "Duke Robotics Club, AUV Team",
      featured: true,
      subtitle: "Autonomous underwater vehicles for RoboSub",
      role: "Student Club Team",
      dates: "2025 – Present",
      tags: ["Mechanical", "Hardware"],
      summary:
        "Contributing to two autonomous underwater vehicles that compete in RoboSub, where they navigate and complete manipulation tasks on their own.",
      bullets: [
        "Design mechanical components in SolidWorks and generate CNC toolpaths in Fusion 360.",
        "Machine buoyancy blocks on a Centroid CNC mill from self-generated toolpaths.",
      ],
      stack: ["SolidWorks", "Fusion 360 CAM", "Centroid CNC mill"],
      links: [],
      images: [],
    },
    {
      title: "Workout Tracker",
      featured: true,
      subtitle: "Family gym app with an AI programming agent",
      role: "Independent Project",
      dates: "2026 – Present",
      tags: ["Software"],
      summary:
        "Generates and schedules workout programs, then adapts each next week to what was actually logged, including injuries and issues.",
      bullets: [
        "Run AI program generation as a Supabase Edge Function calling the Anthropic API, keeping the API key server-side instead of in the client bundle.",
        "Generate each following week from logged RPE, completion and pain flags, with a ranked exercise-substitution catalog and a review queue for AI-proposed substitutions.",
        "Design the Postgres schema with Row Level Security on every table, tying app users to Supabase auth identities.",
        "Build a family leaderboard through a Postgres RPC.",
      ],
      stack: ["React", "Tailwind CSS", "Vite", "Supabase", "Vercel"],
      links: [
        { label: "Open the app", url: "https://workouttracker-peach-sigma.vercel.app/?demo=1", primary: true },
        { label: "Code on GitHub", url: "https://github.com/parker-t-jones/WorkoutTracker" },
      ],
      images: [],
    },
    {
      title: "SafeLifts Simulator",
      subtitle: "3D construction-site simulator for testing scissor-lift collision sensing",
      role: "Independent Project",
      dates: "2026 – Present",
      tags: ["Software"],
      summary:
        "A browser-based 3D simulator for the scissor-lift project: drive a lift through a site, place sensors on it, and see exactly where the blind spots are before building hardware.",
      bullets: [
        "Model a drivable scissor lift with adjustable platform height in a 3D construction site with generated obstacles.",
        "Define sensors by their parameters (Time-of-Flight, radar, or anything describable that way), group them into modules, and mount them anywhere on the lift.",
        "Run coverage analysis that shows what each sensor configuration sees and misses at any platform height.",
        "In progress: live sensing and alerts, missed-detection logging, laser guideline projection, and saving configurations to compare side by side.",
      ],
      stack: ["TypeScript", "React", "three.js", "Vite", "Vitest"],
      links: [
        { label: "Code on GitHub", url: "https://github.com/parker-t-jones/safelifts-sim" },
      ],
      images: [],
    },
    {
      title: "Autonomous Line-Following Robot",
      subtitle: "Line tracking, stop detection and heat-signature search",
      role: "Team Project",
      dates: "2026",
      tags: ["Hardware", "Firmware"],
      summary:
        "Follows a course, stops at hash marks, and finds a target object by its heat signature.",
      bullets: [
        "Built the robot in Arduino C++ to follow a line, detect hash-mark stops, and use an IR thermal sensor to locate a target object's heat signature.",
        "Programmed it to halt at each hash mark, set an onboard RGB LED to a stop-specific color, and report status over an Xbee wireless link.",
      ],
      stack: ["Arduino C++", "IR thermal sensor", "RGB LED", "Xbee"],
      links: [],
      images: [],
    },
    {
      title: "Cable Tray Testing Fixture",
      subtitle: "Ergonomic test fixture for UL Solutions",
      role: "Client-Sponsored Team Project",
      dates: "2025",
      tags: ["Mechanical"],
      summary:
        "A support structure with an integrated hydraulic lift table that took a heavy manual lift out of a cable tray test.",
      bullets: [
        "Designed and built a wooden support structure with an integrated hydraulic lift table to improve a cable tray testing process.",
        "Engineered the fixture to catch falling test weights, funnel them into a hydraulic cart, and raise the cart to waist height, improving technician ergonomics and testing throughput.",
      ],
      stack: ["Fixture design", "Hydraulic lift table"],
      links: [],
      images: [],
    },
    {
      title: "Procedural Western Music Generator",
      subtitle: "Original western-style music from a cadence and chords",
      role: "Course Team Project",
      dates: "2025",
      tags: ["Software", "Audio"],
      summary:
        "Give it a cadence and a chord progression and it writes an original western-style piece.",
      bullets: [
        "Built a Python program that procedurally generates original western-style music from an input cadence and chord progression.",
      ],
      stack: ["Python"],
      links: [],
      images: [],
    },
    {
      title: "\u201cMrs. Magic\u201d Harmonic Synthesis",
      subtitle: "Resynthesizing a song from first principles",
      role: "Independent Course Project",
      dates: "2026",
      tags: ["Software", "Audio"],
      summary:
        "Rebuilds \u201cMrs. Magic\u201d by Strawberry Guy in MATLAB using nothing but math.",
      bullets: [
        "Built a MATLAB program that resynthesizes the track using chord voicings, exponential-decay amplitude envelopes and additive harmonic synthesis.",
      ],
      stack: ["MATLAB", "Additive synthesis"],
      links: [],
      images: [],
    },
  ],

  experience: [
    {
      title: "Rogers Park Golf Course",
      role: "Outside Operations / Guest Services",
      dates: "2023 – Present",
      bullets: [
        "Manage cart fleet operations and driving range maintenance in a high-volume golf operation.",
        "Deliver food and beverage service in a fast-paced, customer-facing environment.",
      ],
    },
    {
      title: "Kind Camp",
      role: "Lead Counselor (\u201cBig Buddy\u201d), Volunteer",
      dates: "8 years",
      bullets: [
        "Mentored and supervised 6th through 12th grade campers, serving as a lead through high school and college.",
        "Promoted kindness and mentorship toward younger campers within a structured summer program.",
      ],
    },
  ],

  skills: [
    { group: "Languages", items: ["Python", "C++ (Arduino)", "Java", "MATLAB", "SQL"] },
    { group: "Hardware", items: ["ESP32-S3", "Seeed XIAO nRF52840 Sense (BLE)", "Arduino", "VL53L8CX ToF sensors", "IR/thermal sensors", "DRV2605L haptic driver", "LRA motors", "OLED displays", "Xbee", "KiCad", "Soldering"] },
    { group: "Protocols", items: ["I2C", "UART/serial", "Xbee wireless serial"] },
    { group: "Test equipment", items: ["Oscilloscope", "Multimeter"] },
    { group: "CAD & manufacturing", items: ["Fusion 360 (CAD + CAM)", "SolidWorks", "Onshape", "Prusa Core One FDM printing", "Centroid CNC mill"] },
    { group: "Software & web", items: ["React", "React Native (Expo)", "Node.js", "REST APIs", "WebSockets", "Supabase (Postgres, Auth, Edge Functions, RLS)", "Vercel", "Cloudflare", "pnpm workspaces", "Git/GitHub"] },
    { group: "AI-assisted development", items: ["Cursor", "Claude"] },
    { group: "Office", items: ["Microsoft Office (certified in Word, Excel and PowerPoint)"] },
  ],
};
