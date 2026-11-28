import { experiences, allCourses, semesters } from "../data";

export type AnswerLink = {
  label: string;
  href: string;
  external?: boolean;
};

export type AssistantAnswer = {
  paragraphs: string[];
  bullets?: string[];
  links?: AnswerLink[];
};

export const SUGGESTED_PROMPTS = [
  "Summarise Haren's work experience",
  "What did he do at DIS?",
  "What technical skills & tools does he know?",
  "Tell me about his projects",
];

function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^\w\s/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasAny(text: string, terms: string[]): boolean {
  return terms.some((term) => {
    if (term.includes(" ")) return text.includes(term);
    const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    return re.test(text);
  });
}

function findExperience(slug: string) {
  return experiences.find((e) => e.slug === slug);
}

function formatRoleSummary(slug: string, fallbackContext: string): string {
  const exp = findExperience(slug);
  if (!exp) return fallbackContext;
  if (exp.description && exp.description.trim().length > 0) {
    return `${exp.title} (${exp.tag}): ${exp.description}`;
  }
  return `${exp.title} (${exp.tag}) — ${fallbackContext}`;
}

export function answerPortfolioQuestion(rawQuestion: string): AssistantAnswer {
  const q = normalize(rawQuestion);

  if (!q) {
    return {
      paragraphs: [
        "Ask a question about Haren's work experience, technical skills, NUS coursework, or projects.",
      ],
    };
  }

  // 1. Check if the user asked about a specific module code (e.g. CS2040, BT2102)
  const matchedCourseByCode = allCourses.find((c) =>
    new RegExp(`\\b${c.code.toLowerCase()}\\b`, "i").test(q)
  );
  if (matchedCourseByCode) {
    const details = [
      `${matchedCourseByCode.code} — ${matchedCourseByCode.title} (${matchedCourseByCode.semester}).`,
    ];
    if (matchedCourseByCode.professor) {
      details.push(`Taught by ${matchedCourseByCode.professor}.`);
    }
    if (matchedCourseByCode.description) {
      details.push(matchedCourseByCode.description);
    }
    return {
      paragraphs: [details.join(" ")],
      links: [
        {
          label: `${matchedCourseByCode.code} page →`,
          href: `/coursework/${matchedCourseByCode.code}`,
        },
        { label: "All modules →", href: "/coursework" },
      ],
    };
  }

  // 2. Specific work experience roles
  const asksDis = hasAny(q, [
    "dis",
    "digital and intelligence",
    "intelligence",
    "military",
    "counter-terrorism",
    "counter terrorism",
    "open-source",
    "open source",
    "saf",
    "ns",
  ]);
  const asksNibble = hasAny(q, ["nibble", "nibble network"]);
  const asksBact = hasAny(q, [
    "bact",
    "consulting",
    "business analytics consulting",
    "consulting team",
  ]);
  const asksTa = hasAny(q, [
    "ta",
    "teaching assistant",
    "teaching",
    "tutor",
    "school of computing ta",
  ]);
  const asksTeachSg = hasAny(q, ["teachsg", "teach sg", "teach singapore"]);

  const specificRoleMatches = [asksDis, asksNibble, asksBact, asksTa, asksTeachSg].filter(
    Boolean
  ).length;

  if (specificRoleMatches > 0) {
    const paragraphs: string[] = [];
    const links: AnswerLink[] = [];

    if (asksDis) {
      const dis = findExperience("digital-and-intelligence-service");
      paragraphs.push(
        dis?.description
          ? `At ${dis.title} (${dis.tag}), Haren ${dis.description.charAt(0).toLowerCase()}${dis.description.slice(1)}`
          : "Haren served for 2 years at The Digital and Intelligence Service conducting open-source research and development for counter-terrorism military intelligence."
      );
      links.push({
        label: "DIS experience →",
        href: "/experience/digital-and-intelligence-service",
      });
    }

    if (asksNibble) {
      const nibble = findExperience("nibble-network");
      paragraphs.push(
        nibble?.description
          ? `${nibble.title} (${nibble.tag}): ${nibble.description}`
          : `Haren worked with ${nibble?.title ?? "Nibble Network"} for ${nibble?.tag ?? "3 months"}. Detailed write-ups for this role are being added soon—feel free to reach out directly for specifics.`
      );
      links.push({
        label: "Nibble Network →",
        href: "/experience/nibble-network",
      });
    }

    if (asksBact) {
      const bact = findExperience("nus-business-analytics-consulting-team");
      paragraphs.push(
        bact?.description
          ? `${bact.title} (${bact.tag}): ${bact.description}`
          : `Haren was part of the ${bact?.title ?? "NUS Business Analytics Consulting Team"} for ${bact?.tag ?? "6 months"}, applying analytics methods to consulting engagements.`
      );
      links.push({
        label: "NUS BACT →",
        href: "/experience/nus-business-analytics-consulting-team",
      });
    }

    if (asksTa) {
      const ta = findExperience("teaching-assistant-at-nus-school-of-computing");
      paragraphs.push(
        ta?.description
          ? `${ta.title} (${ta.tag}): ${ta.description}`
          : `Haren served as a ${ta?.title ?? "Teaching Assistant at NUS School of Computing"} for ${ta?.tag ?? "6 months"}, supporting computing coursework and students.`
      );
      links.push({
        label: "Teaching Assistant →",
        href: "/experience/teaching-assistant-at-nus-school-of-computing",
      });
    }

    if (asksTeachSg) {
      const teachSg = findExperience("teachsg-mentor");
      paragraphs.push(
        teachSg?.description
          ? `${teachSg.title}: ${teachSg.description}`
          : "Haren served as a TeachSG Mentor under NUS's Teach Singapore community mentoring programme."
      );
      links.push({
        label: "TeachSG Mentor →",
        href: "/experience/teachsg-mentor",
      });
    }

    return { paragraphs, links };
  }

  // 3. Broad work experience / resume / background questions
  const asksExperience = hasAny(q, [
    "experience",
    "work",
    "worked",
    "job",
    "jobs",
    "intern",
    "internship",
    "internships",
    "role",
    "roles",
    "career",
    "resume",
    "cv",
    "background",
    "history",
    "how long",
    "duration",
  ]);

  if (asksExperience) {
    return {
      paragraphs: [
        `Haren has experience across ${experiences.length} roles spanning research & intelligence, analytics consulting, startup/industry work, and university teaching:`,
      ],
      bullets: [
        formatRoleSummary(
          "digital-and-intelligence-service",
          "Open-source R&D for counter-terrorism military intelligence."
        ),
        formatRoleSummary("nibble-network", "3-month industry experience."),
        formatRoleSummary(
          "nus-business-analytics-consulting-team",
          "6-month analytics consulting role."
        ),
        formatRoleSummary(
          "teaching-assistant-at-nus-school-of-computing",
          "6-month teaching role at NUS School of Computing."
        ),
        formatRoleSummary(
          "teachsg-mentor",
          "Community mentoring under NUS Teach Singapore."
        ),
      ],
      links: [{ label: "Explore Experience →", href: "/experience" }],
    };
  }

  // 4. Technical skills / languages / tools
  if (
    hasAny(q, [
      "skill",
      "skills",
      "tech",
      "technical",
      "stack",
      "tool",
      "tools",
      "language",
      "languages",
      "programming",
      "code",
      "coding",
      "python",
      "java",
      "sql",
      "tableau",
      "excel",
      "vba",
      "analytics",
      "data",
      "gis",
    ])
  ) {
    return {
      paragraphs: [
        "Through his Business Analytics degree, projects, and hands-on roles, Haren works with:",
      ],
      bullets: [
        "Programming & Software: Python (CS1010A), Java — OOP, functional programming, and algorithms (CS2030, CS2040), and full-stack application systems (BT3103).",
        "Data & Analytics: SQL & Tableau for data management and visualisation (BT2102), Econometrics & Statistical Modelling (BT2101, ST2334), and GIS (GEOG2201).",
        "Spreadsheet Automation: Advanced Excel & VBA macro automation (DAO1704X and his custom Academic Planner).",
        "Research & Consulting: Open-source intelligence R&D (DIS) and analytics consulting (NUS BACT).",
      ],
      links: [
        { label: "View Skills →", href: "/skills" },
        { label: "View Modules →", href: "/coursework" },
        { label: "View Projects →", href: "/projects" },
      ],
    };
  }

  // 5. Projects (NUSClimate / Academic Planner / general)
  if (
    hasAny(q, [
      "project",
      "projects",
      "built",
      "build",
      "nusclimate",
      "climate",
      "lta",
      "prediction market",
      "planner",
      "academic planner",
      "cap",
      "gpa",
      "template",
    ])
  ) {
    if (hasAny(q, ["nusclimate", "climate", "lta", "prediction market"])) {
      return {
        paragraphs: [
          "NUSClimate is an online prediction market built in partnership with Singapore's Land Transport Authority (LTA) and overseen by an NUS College professor. It studies and improves Singaporean youths' knowledge of climate change through incentivised forecasting questions, completing its pilot study, surveys, and focus group discussions in late 2025.",
        ],
        links: [{ label: "NUSClimate project →", href: "/projects/nusclimate" }],
      };
    }

    if (hasAny(q, ["planner", "academic planner", "cap", "gpa", "template"])) {
      return {
        paragraphs: [
          "Haren built a macro-enabled Excel Academic Planner (.xlsm) that tracks university graduation requirements by category and automatically calculates pre- and post-S/U CAPs. The template is available to download directly from the project page.",
        ],
        links: [
          { label: "Academic Planner & download →", href: "/projects/academic-planner" },
        ],
      };
    }

    return {
      paragraphs: ["Haren highlights two featured projects on his site:"],
      bullets: [
        "NUSClimate (LTA Project): An online prediction market built with the Land Transport Authority to study and improve youths' climate change knowledge.",
        "Sample Academic Planner: A VBA macro-enabled Excel workbook to track graduation requirements and calculate pre- and post-S/U CAPs.",
      ],
      links: [
        { label: "NUSClimate →", href: "/projects/nusclimate" },
        { label: "Academic Planner →", href: "/projects/academic-planner" },
      ],
    };
  }

  // 6. Education / Scholarship / Exchange / Coursework
  if (
    hasAny(q, [
      "study",
      "studying",
      "degree",
      "major",
      "university",
      "school",
      "education",
      "nus",
      "nusc",
      "nus college",
      "scholar",
      "scholarship",
      "sgis",
      "exchange",
      "uwa",
      "australia",
      "module",
      "modules",
      "course",
      "courses",
      "coursework",
    ])
  ) {
    return {
      paragraphs: [
        `Haren is a Business Analytics & NUS College undergraduate at the National University of Singapore and an SgIS Scholar. Across ${semesters.length} terms (including an exchange semester at the University of Western Australia), he has completed ${allCourses.length} modules spanning computing, econometrics, analytics, and interdisciplinary humanities.`,
      ],
      links: [{ label: `Browse all ${allCourses.length} modules →`, href: "/coursework" }],
    };
  }

  // 7. Extracurriculars / Leadership / Competitions / Hobbies
  if (
    hasAny(q, [
      "extracurricular",
      "extracurriculars",
      "cca",
      "leadership",
      "mentor",
      "mentorship",
      "ambassador",
      "football",
      "soccer",
      "sport",
      "sports",
      "competition",
      "competitions",
      "case",
      "hackathon",
      "hack4good",
      "tiger brokers",
      "hobby",
      "hobbies",
      "interest",
      "interests",
      "about",
      "who is",
    ])
  ) {
    if (hasAny(q, ["competition", "competitions", "case", "hackathon", "hack4good", "tiger"])) {
      return {
        paragraphs: ["Haren has participated in several case competitions and hackathons:"],
        bullets: [
          "NUS-Tiger Brokers Case Competition — Participation",
          "NUS-CHS Case Competition — Participation",
          "Google Developer Group Hack4Good — Participation",
        ],
        links: [{ label: "Case Competitions →", href: "/case-competitions" }],
      };
    }

    return {
      paragraphs: [
        "Outside the classroom, Haren is active in mentorship, campus representation, sports, and competitions:",
      ],
      bullets: [
        "NUS College Peer Mentorship Programme: Faculty Coordinator for the School of Computing and peer mentor to freshmen.",
        "School of Computing Student Ambassador: Represented Business Analytics & SoC at NUS Open House.",
        "NUS College Football: Competed in Inter-Faculty and Inter-College Games (AY24/25 Inter-College silver medallists).",
        "Case Competitions & Hackathons: NUS-Tiger Brokers, NUS-CHS, and GDG Hack4Good.",
        "Personal interests: Music, sports, culture, and outdoor adventure (surfing, alpine hiking, climbing Sydney Harbour Bridge).",
      ],
      links: [
        { label: "Extracurriculars →", href: "/extracurriculars" },
        { label: "Case Competitions →", href: "/case-competitions" },
      ],
    };
  }

  // 8. Contact / Email / LinkedIn / Hiring
  if (
    hasAny(q, [
      "contact",
      "email",
      "reach",
      "linkedin",
      "connect",
      "hire",
      "hiring",
      "touch",
    ])
  ) {
    return {
      paragraphs: [
        "You can reach Haren directly by email at e1398538@u.nus.edu or connect with him on LinkedIn.",
      ],
      links: [
        { label: "Email Haren", href: "mailto:e1398538@u.nus.edu", external: true },
        {
          label: "LinkedIn ↗",
          href: "https://www.linkedin.com/in/haren-raj-417625256/",
          external: true,
        },
      ],
    };
  }

  // 9. Check if query matches any course title or professor keyword
  const matchedCoursesByKeyword = allCourses.filter(
    (c) =>
      q.length >= 4 &&
      (c.title.toLowerCase().includes(q) ||
        (c.professor && c.professor.toLowerCase().includes(q)))
  );
  if (matchedCoursesByKeyword.length > 0) {
    const top = matchedCoursesByKeyword.slice(0, 4);
    return {
      paragraphs: [`Found ${matchedCoursesByKeyword.length} matching module(s) in Haren's coursework:`],
      bullets: top.map((c) => `${c.code}: ${c.title} (${c.semester})`),
      links: top.map((c) => ({
        label: `${c.code} →`,
        href: `/coursework/${c.code}`,
      })),
    };
  }

  // 10. Graceful fallback
  return {
    paragraphs: [
      "I don't have a specific note on that yet—I answer using the information on Haren's site. Try asking about his roles (DIS, Nibble Network, NUS BACT, Teaching Assistant), technical skills, NUS modules, or projects, or email him directly.",
    ],
    links: [
      { label: "View Experience →", href: "/experience" },
      { label: "Email Haren", href: "mailto:e1398538@u.nus.edu", external: true },
    ],
  };
}
