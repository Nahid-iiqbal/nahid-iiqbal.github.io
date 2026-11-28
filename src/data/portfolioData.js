export const PROFILE = {
  monogram: "KNI",
  name: "Khandoker Nahid Iqbal",
  handle: "Ch4Os",
  typingTitles: [
    "Nahid Iqbal",
    "Systems Builder",
    "Full-Stack Engineer",
    "Graphics & AI Explorer",
  ],
  role: "CSE Undergrad @ BUET • Full-Stack, Systems Developer",
  tagline:
    "Living, learning, engineering.",
  status: "Open to Remote SWE Internships",
  location: "Dhaka, Bangladesh (UTC+6)",
  coords: "23.7261° N, 90.3925° E",
  email: "k.nahid.iqbal@gmail.com",
  links: {
    github: "https://github.com/Nahid-iiqbal",
    linkedin: "https://www.linkedin.com/in/nahidiiqbal/",
    codeforces: "https://codeforces.com/profile/Ch4Os",
    resume: "/resume.pdf",
  },
};

export const BENTO_DATA = {
  focus: {
    title: "Engineering Focus",
    subtitle: "Systems-craft from bare metal to browser",
    description:
      "I bridge low-level performance and modern web ergonomics—shipping multi-threaded C++/Qt6 desktop utilities, GPU-accelerated PyTorch inference workflows, and interactive 3D/map-driven web apps.",
    metrics: [
      { label: "Primary Domain", value: "Full-Stack & Systems" },
      { label: "Institution", value: "BUET CSE" },
    ],
  },
  competitive: {
    title: "Competitive Programming & CTF",
    subtitle: "Algorithmic rigor & security mindset",
    description:
      "Active problem solver on Codeforces (@Ch4Os) and participant in collegiate hackathons and Capture The Flag challenges—sharpening data structures, concurrency, and binary/web security.",
    tags: ["Codeforces • Ch4Os", "CTF", "Hackathons"],
  },
  techStack: [
    {
      group: "Languages",
      items: ["C++", "TypeScript", "JavaScript", "Python", "Java", "SQL"],
    },
    {
      group: "Web & 3D",
      items: ["React", "Node.js", "Express", "PostgreSQL", "CesiumJS", "Leaflet", "Tailwind CSS"],
    },
    {
      group: "Systems, Desktop & AI",
      items: ["Qt6", "JavaFX", "OpenCV", "PyTorch", "Multithreading", "Linux"],
    },
  ],
  buildStatus: {
    project: "Local OCR Pipeline v2",
    detail: "Benchmarking MinerU2.5-1.2B quantized batch throughput on local CUDA.",
    branch: "feat/cuda-batching",
    uptime: "Active",
  },
};

export const PROJECT_CATEGORIES = [
  "All",
  "3D & Web",
  "Desktop & AI",
  "Full-Stack",
  "Security & Graphics",
];

export const PROJECTS = [
  {
    id: "chaos-idm",
    title: "CIDM — Chaos Internet Download Manager",
    category: "Desktop & AI",
    summary:
      "Multi-threaded Windows download manager & video grabber built with Python and PySide6/Qt6.",
    problem:
      "Accelerating downloads up to 10x across 1–32 parallel worker threads with adapter bonding and proxy rotation.",
    tech: ["Python 3.10+", "PySide6 / Qt6", "Manifest V3", "Multithreading"],
    github: "https://github.com/Nahid-iiqbal/CIDM---Internet-Download-Manager",
    live: "",
    featured: true,
    caseStudy: {
      overview:
        "CIDM is an open-source, multi-threaded internet download manager and video grabber for Windows built with Python and PySide6, engineered for maximum throughput, network resilience, and browser integration.",
      architecture: [
        "Dynamic connection splitting divides files into byte segments downloaded concurrently across 1–32 worker threads.",
        "Real-time visual segment matrix tracks active chunks, buffered bytes, and completed segments.",
        "Supports multi-adapter network bonding, rotating proxy pools, and a Chrome Manifest V3 extension for capturing streaming media.",
      ],
      impact: "Up to 10x download acceleration with resilient chunked recovery.",
    },
  },
  {
    id: "fleeter",
    title: "Fleeter — Fleet Management System",
    category: "Full-Stack",
    summary:
      "Full-stack fleet management platform for vehicle owners, managers, and drivers.",
    problem:
      "Coordinating real-time vehicle tracking, trip logs, fuel consumption, and RBAC across multi-role fleets.",
    tech: ["React 19", "Material UI 9", "Node.js", "Express 5", "PostgreSQL 18"],
    github: "https://github.com/Nahid-iiqbal/Fleeter",
    live: "https://fleeter.onrender.com",
    featured: true,
    caseStudy: {
      overview:
        "A full-stack fleet management platform built with React 19, Material UI 9, Node.js/Express 5, and PostgreSQL 18 to track vehicles, manage trips, monitor fuel consumption, and handle maintenance records.",
      architecture: [
        "JWT authentication with server-side token blacklisting, bcrypt password hashing, and rate-limited auth endpoints.",
        "Role-based access control (Admin, Owner, Manager, Driver) with vehicle document/image uploads and expense ledgers.",
        "Fleet analytics dashboard featuring utilization gauges, driver efficiency rankings, fuel consumption, and maintenance breakdowns.",
      ],
      impact: "Live full-stack fleet operations platform deployed on Render.",
    },
  },
  {
    id: "equator",
    title: "Equator Graphing Calculator",
    category: "Security & Graphics",
    summary:
      "High-performance mathematical visualization engine built in Java & JavaFX.",
    problem:
      "Parsing arbitrary mathematical expressions and plotting smooth implicit curves in real time.",
    tech: ["Java", "JavaFX", "Custom AST", "Marching Squares"],
    github: "https://github.com/Nahid-iiqbal/Equation_Plotter",
    live: "",
    featured: true,
    caseStudy: {
      overview:
        "Equator is a high-performance mathematical visualization engine built in Java & JavaFX, leveraging a custom Abstract Syntax Tree (AST) for fast expression evaluation and real-time plotting.",
      architecture: [
        "Custom Abstract Syntax Tree (AST) parser and evaluator for rapid per-grid expression sampling.",
        "Marching Squares contour extraction with edge interpolation for smooth implicit and explicit curves.",
        "Hardware-accelerated JavaFX canvas supporting smooth interactive panning and zooming.",
      ],
      impact: "Real-time equation plotting with custom AST evaluation.",
    },
  },
  {
    id: "finbuddy",
    title: "FinBuddy — Student Money Manager",
    category: "Full-Stack",
    summary:
      "Student personal finance app with expense tracking, bill splitting, and an AI chatbot.",
    problem:
      "Combining real-time group bill splitting, tuition tracking, and AI financial insights in one lightweight app.",
    tech: ["Python", "Flask 3.1.2", "SQLAlchemy", "Flask-SocketIO", "Groq API"],
    github: "https://github.com/Nahid-iiqbal/ECEFC-Money-Manager-Demo-",
    live: "https://finbuddy-production.up.railway.app/",
    featured: false,
    caseStudy: {
      overview:
        "A personal finance management web application built for students using Flask 3.1.2, SQLAlchemy, Flask-SocketIO, and Groq's Mixtral-8x7b-32768 model—deployed live on Railway.",
      architecture: [
        "Modular Flask route blueprints (auth, dashboard, expense) backed by Flask-SQLAlchemy and Flask-Login.",
        "Real-time updates and scheduled reminders powered by Flask-SocketIO and Flask-APScheduler.",
        "Integrated AI-powered FinBuddy Assistant chatbot via the Groq API (Mixtral-8x7b-32768) for financial insights.",
      ],
      impact: "Live student finance & AI assistant platform on Railway.",
    },
  },
  {
    id: "cowork-api",
    title: "CoWork — Coworking Booking API",
    category: "Desktop & AI",
    summary:
      "Multi-tenant FastAPI REST service for bookable coworking rooms with zero-overlap guarantees.",
    problem:
      "Enforcing strict UTC ISO 8601 scheduling and zero double-booking across concurrent tenant requests.",
    tech: ["Python 3.11", "FastAPI", "SQLAlchemy", "SQLite", "Docker"],
    github: "https://github.com/Nahid-iiqbal/ICT_Fest_Hackathon_Preliminary",
    live: "",
    featured: false,
    caseStudy: {
      overview:
        "Built for the ICT Fest Hackathon Preliminary, CoWork is a containerized multi-tenant REST API for managing coworking organizations, staff, members, and room bookings.",
      architecture: [
        "JWT access + refresh token authentication (HS256) with tenant-scoped rooms, admins, and members.",
        "Strict UTC ISO 8601 datetime normalization and atomic overlap checks preventing double-booked confirmed slots.",
        "Containerized with Docker Compose (auto-initialized SQLite schema on startup) and verified with pytest smoke tests.",
      ],
      impact: "Zero-setup containerized FastAPI booking service.",
    },
  },
  {
    id: "rebound",
    title: "Rebound — Breakout Game",
    category: "Security & Graphics",
    summary:
      "Modern breakout-style arcade game in C featuring explosive blocks and 8 power-ups.",
    problem:
      "Coordinating multi-ball physics, chain-reaction block explosions, and power-up timers in native C.",
    tech: ["C", "Modern iGraphics", "Game Loop"],
    github: "https://github.com/Nahid-iiqbal/Rebound",
    live: "",
    featured: false,
    caseStudy: {
      overview:
        "A modern breakout-style arcade game developed in C using the Modern iGraphics library, featuring multi-level progression, destructible/unbreakable/explosive blocks, and 8 dynamic power-ups.",
      architecture: [
        "Implemented 3 block archetypes: Standard (1–3 durability), Unbreakable barriers, and chain-reaction Explosive blocks.",
        "Built an 8-power-up system including Multi-Ball, Fire Ball, Paddle Expansion, Speed Boost, Slow Motion, and Score Multiplier.",
      ],
      impact: "Smooth 60 FPS arcade physics and multi-level gameplay in pure C.",
    },
  },
  {
    id: "ascii-image-generator",
    title: "ASCII Image Generator",
    category: "Security & Graphics",
    summary:
      "Lightweight C CLI tool using STB libraries to render PNG/JPG/BMP images as terminal ASCII art.",
    problem:
      "Preserving terminal aspect ratios and mapping pixel luminance across a 66-character ramp.",
    tech: ["C", "STB Image", "CLI"],
    github: "https://github.com/Nahid-iiqbal/ASCII-Image-Generator",
    live: "",
    featured: false,
    caseStudy: {
      overview:
        "A fast, lightweight C command-line utility powered by the STB image library that converts PNG, JPG, and BMP images into detailed terminal ASCII art.",
      architecture: [
        "Loads arbitrary raster formats via STB and resizes with a 0.55 height-to-width aspect-ratio compensation factor.",
        "Computes average RGB grayscale luminance and maps pixels across 66 ASCII density characters (`-w` custom width flag).",
      ],
      impact: "Zero-dependency native C binary for instant terminal image rendering.",
    },
  },
  {
    id: "phx-engine",
    title: "PHX Engine",
    category: "Security & Graphics",
    summary:
      "Cross-platform C++ & SFML physics simulation engine with CMake and GitHub Actions CI.",
    problem:
      "Structuring a portable CMake + SFML simulation build pipeline across major operating systems.",
    tech: ["C++", "CMake", "SFML", "GitHub Actions"],
    github: "https://github.com/Nahid-iiqbal/A-simple-PHX-engine",
    live: "",
    featured: false,
    caseStudy: {
      overview:
        "A lightweight C++ physics simulation engine configured with CMake to link SFML across Windows, Linux, and macOS with automated GitHub Actions builds.",
      architecture: [
        "Cross-platform CMake build configuration linking SFML graphics and windowing modules.",
        "Fixed-timestep physics update loop for simulating basic physical phenomena.",
      ],
      impact: "Portable C++ / SFML physics sandbox with automated CI.",
    },
  },
  {
    id: "luna",
    title: "Luna — CLPS Lunar Mission Browser",
    category: "3D & Web",
    summary:
      "Interactive 3D lunar surface explorer integrating NASA WMTS imagery and LOLA elevation data.",
    problem:
      "Rendering multi-resolution planetary elevation tiles smoothly in the browser without frame drops.",
    tech: ["React", "CesiumJS", "Leaflet", "D3.js", "Tailwind CSS"],
    github: "https://github.com/Nahid-iiqbal",
    live: "",
    featured: true,
    caseStudy: {
      overview:
        "Built for exploring NASA Commercial Lunar Payload Services (CLPS) landing sites, Luna combines a 3D CesiumJS globe with 2D Leaflet/D3 overlays for terrain inspection and mission telemetry.",
      architecture: [
        "Streamed NASA WMTS lunar basemaps and LOLA elevation tiles with level-of-detail (LOD) caching.",
        "Synchronized camera coordinates between 3D CesiumJS terrain and 2D D3 elevation profile charts.",
        "Optimized React state updates so high-frequency pointer telemetry never triggers full-tree re-renders.",
      ],
      impact: "60 FPS terrain navigation across multi-gigabyte planetary tile layers.",
    },
  },
  {
    id: "local-ocr",
    title: "Local OCR Pipeline",
    category: "Desktop & AI",
    summary:
      "GPU-accelerated PDF-to-Markdown pipeline powered by PyTorch and MinerU2.5-1.2B.",
    problem:
      "Running vision-language document parsing locally on consumer VRAM without OOM crashes.",
    tech: ["Python", "PyTorch", "MinerU2.5-1.2B", "CUDA"],
    github: "https://github.com/Nahid-iiqbal",
    live: "",
    featured: false,
    caseStudy: {
      overview:
        "A privacy-first, offline document extraction pipeline converting complex academic PDFs, tables, and equations into structured Markdown using local GPU inference.",
      architecture: [
        "Integrated MinerU2.5-1.2B with PyTorch mixed-precision inference and dynamic page batching.",
        "Added automatic VRAM monitoring and fallback chunking for dense multi-column layouts.",
        "Post-processed layout blocks into clean GitHub-Flavored Markdown with preserved LaTeX math.",
      ],
      impact: "Zero cloud API dependency with consistent structured Markdown output.",
    },
  },
  {
    id: "stealthscan",
    title: "StealthScan",
    category: "Security & Graphics",
    summary:
      "Native C++, Qt6 & OpenCV payload encoding and high-speed QR analysis suite.",
    problem:
      "Detecting and decoding distorted or low-contrast QR payloads reliably in real time.",
    tech: ["C++", "Qt6", "OpenCV", "Computer Vision"],
    github: "https://github.com/Nahid-iiqbal",
    live: "",
    featured: false,
    caseStudy: {
      overview:
        "A desktop security & vision utility combining custom payload generation with an OpenCV-backed real-time QR scanner and image preprocessing pipeline.",
      architecture: [
        "Built an adaptive thresholding and perspective-rectification pipeline in OpenCV before QR decoding.",
        "Separated camera capture, frame processing, and Qt6 rendering into non-blocking worker threads.",
        "Added configurable payload encoding/inspection tools for security testing workflows.",
      ],
      impact: "Low-latency frame decoding even under skewed angles and uneven lighting.",
    },
  },
];

export const EXPERIENCE = [
  {
    period: "2025 — Present",
    title: "B.Sc. in Computer Science & Engineering",
    org: "Bangladesh University of Engineering and Technology (BUET)",
    type: "Education",
    description:
      "I am pursuing my bachelor’s degree in Computer Science and Engineering.",
    highlights: ["BUET CSE", "Algorithms & Systems", "Database Engineering"],
  },
  {
    period: "2026",
    title: "NASA Space Apps Challenge",
    org: "Global Hackathon",
    type: "Hackathon",
    description:
      "Engineered Luna, a 3D CLPS Lunar Mission Browser visualizing NASA WMTS imagery and LOLA elevation datasets to make lunar landing-site analysis interactive.",
    highlights: ["CesiumJS", "NASA WMTS / LOLA", "3D Visualization"],
  },
  {
    period: "2025",
    title: "CSE24 HackJam",
    org: "BUET CSE",
    type: "Hackathon",
    description:
      "Collaborated under tight time constraints to architect and ship a rapid full-stack prototype from concept to live demo.",
    highlights: ["Rapid Prototyping", "Full-Stack", "Team Delivery"],
  },
  {
    period: "Ongoing",
    title: "Competitive Programming & CTF Milestones",
    org: "Codeforces (Ch4Os) & Security Challenges",
    type: "Problem Solving",
    description:
      "Consistent algorithmic problem solving on Codeforces alongside Capture The Flag (CTF) challenges in reverse engineering, cryptography, and web exploitation.",
    highlights: ["Codeforces @Ch4Os", "Graph & DP", "CTF Security"],
  },
];
