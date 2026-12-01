export const DEMO_SETS = {
  indie: [
    // Tasks column — the backlog of existential dread
    {
      id: "1",
      content: "Send that invoice. You know the one. From October.",
      status_column: "tasks" as const,
      tag: "job1",
      position: 1000,
    },
    {
      id: "2",
      content: "Update portfolio — 'coming soon' has been there since 2021 and it's giving",
      status_column: "tasks" as const,
      tag: "personal",
      position: 2000,
    },
    {
      id: "3",
      content: "Reply to the LinkedIn DM offering 'exposure + rev share' — spoiler: no",
      status_column: "tasks" as const,
      tag: "personal",
      position: 3000,
    },
    {
      id: "4",
      content: "Write SOW before Client B pivots to 'something more disruptive'",
      status_column: "tasks" as const,
      tag: "job2",
      position: 4000,
    },
    // In Progress — you're doing the thing (allegedly)
    {
      id: "5",
      content: "Homepage redesign v4 — 'same vibe but different, you know?' (I don't)",
      status_column: "doing" as const,
      tag: "job1",
      position: 1000,
    },
    {
      id: "6",
      content: "Side project that is 100% shipping this month (said last month too)",
      status_column: "doing" as const,
      tag: "personal",
      position: 2000,
    },
    // Waiting — technically not your fault
    {
      id: "7",
      content: "Logo feedback: 'can it feel more... teal?' — what does that mean Karen",
      status_column: "waiting" as const,
      tag: "job2",
      position: 1000,
    },
    {
      id: "8",
      content: "Contract still unsigned — their lawyer is 'reviewing' (week 3)",
      status_column: "waiting" as const,
      tag: "job1",
      position: 2000,
    },
    // Done — proof you exist
    {
      id: "9",
      content: "Survived the '15-min sync' that went 94 minutes — never again",
      status_column: "done" as const,
      tag: "job2",
      position: 1000,
    },
    {
      id: "10",
      content: "Shipped it. It works. It's ugly. It's live. We move.",
      status_column: "done" as const,
      tag: "personal",
      position: 2000,
    },
  ],
  student: [
    // Tasks column
    {
      id: "s1",
      content: "Procrastinate thesis by building 'productivity' app",
      status_column: "tasks" as const,
      tag: "job1",
      position: 1000,
    },
    {
      id: "s2",
      content:
        "Convince professor my late submission is actually 'early' for next semester",
      status_column: "tasks" as const,
      tag: "job2",
      position: 2000,
    },
    {
      id: "s3",
      content: "Find textbook PDF in the dark corners of the internet",
      status_column: "tasks" as const,
      tag: "other",
      position: 3000,
    },
    {
      id: "s4",
      content: "Master the art of looking busy in Zoom lectures",
      status_column: "tasks" as const,
      tag: "personal",
      position: 4000,
    },
    // Waiting column
    {
      id: "s5",
      content: "Parent deposit to hit bank account (survival mode activated)",
      status_column: "waiting" as const,
      tag: "personal",
      position: 1000,
    },
    {
      id: "s6",
      content: "Group project members to actually contribute something",
      status_column: "waiting" as const,
      tag: "job1",
      position: 2000,
    },
    // Doing column
    {
      id: "s7",
      content: "Speed-running entire semester in final week",
      status_column: "doing" as const,
      tag: "job2",
      position: 1000,
    },
    {
      id: "s8",
      content: "Living off energy drinks and existential crisis",
      status_column: "doing" as const,
      tag: "personal",
      position: 2000,
    },
    {
      id: "s9",
      content: "Googling 'how to adult' at 2AM",
      status_column: "doing" as const,
      tag: "other",
      position: 3000,
    },
    // Done column
    {
      id: "s10",
      content: "Successfully avoided eye contact with overdue library books",
      status_column: "done" as const,
      tag: "personal",
      position: 1000,
    },
    {
      id: "s11",
      content:
        "Convinced everyone I read the assigned chapters (SparkNotes MVP)",
      status_column: "done" as const,
      tag: "job1",
      position: 2000,
    },
  ],
  solodev: [
    // Tasks column
    {
      id: "d1",
      content: "Refactor the refactor of the code I refactored last week",
      status_column: "tasks" as const,
      tag: "job1",
      position: 1000,
    },
    {
      id: "d2",
      content:
        "Explain to client why 'make logo bigger' broke the entire website",
      status_column: "tasks" as const,
      tag: "job2",
      position: 2000,
    },
    {
      id: "d3",
      content: "Update npm packages (pray nothing explodes)",
      status_column: "tasks" as const,
      tag: "other",
      position: 3000,
    },
    {
      id: "d4",
      content: "Practice saying 'that's not in scope' in the mirror",
      status_column: "tasks" as const,
      tag: "personal",
      position: 4000,
    },
    // Waiting column
    {
      id: "d5",
      content: "Client to approve design they requested changes to 47 times",
      status_column: "waiting" as const,
      tag: "job2",
      position: 1000,
    },
    {
      id: "d6",
      content: "Stack Overflow gods to answer my oddly specific question",
      status_column: "waiting" as const,
      tag: "other",
      position: 2000,
    },
    // Doing column
    {
      id: "d7",
      content: "Debugging code that worked perfectly 5 minutes ago",
      status_column: "doing" as const,
      tag: "job1",
      position: 1000,
    },
    {
      id: "d8",
      content: "Writing documentation for code only I will ever read",
      status_column: "doing" as const,
      tag: "other",
      position: 2000,
    },
    {
      id: "d9",
      content: "Pretending CSS Grid is intuitive while crying internally",
      status_column: "doing" as const,
      tag: "job1",
      position: 3000,
    },
    // Done column
    {
      id: "d10",
      content: "Successfully blamed the framework for my own mistakes",
      status_column: "done" as const,
      tag: "personal",
      position: 1000,
    },
    {
      id: "d11",
      content:
        "Convinced myself this side project will definitely get finished",
      status_column: "done" as const,
      tag: "personal",
      position: 2000,
    },
  ],
  vc: [
    // Tasks column
    {
      id: "v1",
      content:
        "Reject 99 startups before lunch (gotta maintain that 1% acceptance rate)",
      status_column: "tasks" as const,
      tag: "job1",
      position: 1000,
    },
    {
      id: "v2",
      content:
        "Perfect the art of saying 'interesting' while internally screaming",
      status_column: "tasks" as const,
      tag: "job2",
      position: 2000,
    },
    {
      id: "v3",
      content: "Research what 'TAM' means before next partner meeting",
      status_column: "tasks" as const,
      tag: "other",
      position: 3000,
    },
    {
      id: "v4",
      content: "Update LinkedIn to include more buzzwords and synergy",
      status_column: "tasks" as const,
      tag: "personal",
      position: 4000,
    },
    // Waiting column
    {
      id: "v5",
      content: "Founder to pivot for the 17th time this quarter",
      status_column: "waiting" as const,
      tag: "job1",
      position: 1000,
    },
    {
      id: "v6",
      content: "LP to respond with more monopoly money for the fund",
      status_column: "waiting" as const,
      tag: "job2",
      position: 2000,
    },
    // Doing column
    {
      id: "v7",
      content:
        "Explaining why we passed on the unicorn that just raised $500M",
      status_column: "doing" as const,
      tag: "job1",
      position: 1000,
    },
    {
      id: "v8",
      content: "Networking at overpriced coffee shops in SOMA",
      status_column: "doing" as const,
      tag: "job2",
      position: 2000,
    },
    {
      id: "v9",
      content:
        "Writing think pieces about 'the future of work' while working remotely",
      status_column: "doing" as const,
      tag: "other",
      position: 3000,
    },
    // Done column
    {
      id: "v10",
      content:
        "Successfully convinced LP that burning $10M was 'market validation'",
      status_column: "done" as const,
      tag: "job2",
      position: 1000,
    },
    {
      id: "v11",
      content:
        "Mastered the art of taking credit for portfolio company success",
      status_column: "done" as const,
      tag: "personal",
      position: 2000,
    },
  ],
  startup: [
    // Tasks column
    {
      id: "st1",
      content: "Pivot business model for the 12th time this month",
      status_column: "tasks" as const,
      tag: "job1",
      position: 1000,
    },
    {
      id: "st2",
      content: "Convince team that unpaid overtime is 'building character'",
      status_column: "tasks" as const,
      tag: "job2",
      position: 2000,
    },
    {
      id: "st3",
      content: "Practice pitch deck in mirror until I believe my own lies",
      status_column: "tasks" as const,
      tag: "personal",
      position: 3000,
    },
    {
      id: "st4",
      content: "Update slides to remove last month's failed metrics",
      status_column: "tasks" as const,
      tag: "other",
      position: 4000,
    },
    // Waiting column
    {
      id: "st5",
      content:
        "Investor to stop ghosting us after promising 'we'll circle back'",
      status_column: "waiting" as const,
      tag: "job1",
      position: 1000,
    },
    {
      id: "st6",
      content:
        "Co-founder to admit their 'revolutionary' idea was just Uber for X",
      status_column: "waiting" as const,
      tag: "job2",
      position: 2000,
    },
    // Doing column
    {
      id: "st7",
      content: "Burning through runway while pretending everything's fine",
      status_column: "doing" as const,
      tag: "personal",
      position: 1000,
    },
    {
      id: "st8",
      content: "Explaining why 'stealth mode' means we have no customers",
      status_column: "doing" as const,
      tag: "job1",
      position: 2000,
    },
    {
      id: "st9",
      content: "Rebranding 'failed startup' as 'learning experience'",
      status_column: "doing" as const,
      tag: "other",
      position: 3000,
    },
    // Done column
    {
      id: "st10",
      content: "Successfully convinced parents we're the next Facebook",
      status_column: "done" as const,
      tag: "personal",
      position: 1000,
    },
    {
      id: "st11",
      content: "Mastered the art of making failure sound like innovation",
      status_column: "done" as const,
      tag: "job2",
      position: 2000,
    },
  ],
  plasticiet: [
    // Tasks column
    {
      id: "p1",
      content:
        "Approach large fashion brands to introduce repurposing existing waste streams",
      status_column: "tasks" as const,
      tag: "job1",
      position: 1000,
    },
    {
      id: "p2",
      content: "Design eco-friendly packaging to ship our samples",
      status_column: "tasks" as const,
      tag: "job2",
      position: 2000,
    },
    {
      id: "p3",
      content: "Start using Sample-Sync.com to manage our sample management",
      status_column: "tasks" as const,
      tag: "job3",
      position: 3000,
    },
    // Waiting column
    {
      id: "p4",
      content:
        "Waiting for additional EU grants to further fund our research",
      status_column: "waiting" as const,
      tag: "job1",
      position: 1000,
    },
    {
      id: "p5",
      content: "Pending regulatory approval for entering new markets in Asia",
      status_column: "waiting" as const,
      tag: "job2",
      position: 2000,
    },
    // Doing column
    {
      id: "p6",
      content: "Devlop new colours for our upcoming range Karlite",
      status_column: "doing" as const,
      tag: "job1",
      position: 1000,
    },
    {
      id: "p7",
      content: "Test of fire and heat restinace of Poly carbonate plastic",
      status_column: "doing" as const,
      tag: "job2",
      position: 2000,
    },
    // Done column
    {
      id: "p8",
      content: "Completed market research on plastic alternatives",
      status_column: "done" as const,
      tag: "personal",
      position: 1000,
    },
    {
      id: "p9",
      content: "Secured funding for plastic research project",
      status_column: "done" as const,
      tag: "job3",
      position: 2000,
    },
  ],
} as const;
