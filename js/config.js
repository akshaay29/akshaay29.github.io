/* =========================================================
   SITE CONFIG: the one file to edit as your career moves.
   Everything that changes over time lives here. The rest of
   the site reads from it (hero badge, Now card, quick view,
   contact text, achievements, skills, terminal).

   Common updates
   - Got a job?      availability.open = false   (hides "open to work" everywhere)
   - New role/title? edit headline / previously
   - New project?    add one entry to `projects` (quick view + terminal update),
                     then copy a project card in index.html
   - New skill?      add it to `skills`
   - New rating?     edit `competitive`
   Plain text only (no HTML).
   ========================================================= */
window.SITE = {
  github: "https://github.com/akshaay29",

  /* ---- Availability: flip `open` to false once you're placed ---- */
  availability: {
    open: true,
    badge: "Open to work · Software, AI & Backend Developer roles", // hero pill ("" hides it)
    status: "Actively looking: Software, AI & Backend Developer roles, internship or full-time", // quick view
    contact: "I'm actively looking for Software, AI and Backend Developer roles, internship or full-time. If you're hiring, I'd love to talk.",
    whoami: "open to work: Software, AI & Backend Developer roles.", // terminal `whoami` ("" hides)
    terminal: "open to work · hiring? type contact", // terminal `neofetch`
    // Shown instead when open === false
    closed: {
      badge: "",
      status: "",
      contact: "Always happy to talk about backend, AI systems and interesting problems. Get in touch.",
      whoami: "",
      terminal: "say hi: type contact",
    },
  },

  /* ---- Who you are right now ---- */
  headline: "Software · AI · Backend Developer",
  previously: "ex-AI Developer Intern @ CyberSmithSecure (Jun–Dec 2026)", // "" to hide
  education: "B.Tech CSE (Cyber Security), graduating 2027", // "" to hide
  roles: ["AI Developer", "Backend Developer", "Software Developer"], // typed in the hero

  /* ---- "Now" card on the About section (whenOpen: only shown while availability.open) ---- */
  now: [
    { tone: "ok", whenOpen: true, text: "Open to Software, AI & Backend Developer roles" },
    { tone: "", text: "Sharpening DSA: LeetCode 1595 peak · CodeChef 2★" },
    { tone: "warn", text: "Final year of B.Tech CSE (Cyber Security), graduating 2027" },
  ],

  /* ---- Competitive programming ---- */
  competitive: {
    leetcode: { peak: 1595, rank: "10,765" },
    codechef: { rating: 1430, stars: 2, rank: "1532 in Starters 226", contests: "38+" },
  },

  /* ---- Live projects: feeds the quick view and the terminal.
          (Project cards in index.html are copied by hand.) ---- */
  projects: [
    {
      name: "CareerLaunch",
      url: "https://getcareerlaunch.vercel.app",
      tagline: "job feed & tracker for Indian freshers",
      stack: "Python · FastAPI · Postgres · Supabase · Next.js · Playwright",
      summary: "600+ career boards + LinkedIn, explainable Match Score, kanban tracker",
    },
    {
      name: "ExamOps",
      url: "https://examops-amber.vercel.app",
      tagline: "digital examination management platform",
      stack: "TS · React · Express · PostgreSQL · Prisma",
      summary: "JWT + magic-link/OTP auth, graph-colouring seating, QR attendance",
    },
    {
      name: "AgentTube AI",
      url: "https://agentube-ai.vercel.app/",
      tagline: "video summarisation & RAG chatbot",
      stack: "React · Vite · FastAPI · Gemini · FAISS",
      summary: "multi-tier transcript pipeline, Hindi/English, streaming answers",
    },
  ],

  /* ---- Skills: category -> colour + items (drives the Toolkit + terminal `skills`) ---- */
  skills: {
    lang: { label: "languages", c: "#a78bfa", items: ["Python", "TypeScript", "JavaScript", "C++", "SQL", "HTML/CSS"] },
    fw: { label: "frameworks", c: "#22d3ee", items: ["React", "Next.js", "Vite", "Node.js", "Express.js", "FastAPI", "Uvicorn", "REST APIs", "WebSockets", "Tailwind CSS"] },
    ai: { label: "ai/ml", c: "#f472b6", items: ["LangGraph", "Google Gemini API", "RAG", "FAISS", "LLM Integration", "Prompt Engineering"] },
    db: { label: "databases", c: "#34d399", items: ["PostgreSQL", "Redis", "Prisma ORM", "Supabase"] },
    ops: { label: "devops", c: "#fbbf24", items: ["Git", "GitHub", "Docker", "CI/CD (GitHub Actions)", "pytest", "Vercel", "Render", "Railway", "Playwright"] },
    sec: { label: "security", c: "#f87171", items: ["JWT Authentication", "Bcrypt", "CORS", "Environment Management"] },
  },
};
