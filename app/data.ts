export type Course = {
  code: string;
  title: string;
  description?: string;
  professor?: string;
  url?: string;
  skills?: string[];
  photos?: { src: string; alt: string }[];
};
export type Semester = { label: string; courses: Course[] };

export const semesters: Semester[] = [
  {
    label: "AY24/25 Semester 1",
    courses: [
      {
        code: "BT1101",
        title: "Introduction to Business Analytics",
        professor: "Prof Sharon Tan and Prof Samantha Sow",
        url: "https://nusmods.com/courses/BT1101/introduction-to-business-analytics",
        description: "This module was an introduction to business and data analytics. In my honest opinion , it is a poorly designed module that fails to teach concepts progressively. Each topic was vastly different from the last, without an overarching theme to the module. Taking this in my first semester of university, I was quite lost and didn't quite receive the help I needed. \n\n This module introduces students to R, which was helpful for future data analytics modules.  ",
        skills: ["Business Analytics", "R"],
      },
      {
        code: "CS1010A",
        title: "Programming Methodology",
        professor: "Prof Leong Wai Kay",
        url: "https://nusmods.com/courses/CS1010A/programming-methodology",
        description: "This module teaches fundamental programming concepts using Python. If you have experience with programming and Python, this module is far easier. A steep learning curve but an interesting and good fundamental module nonetheless. \n\n Do note that this module takes up a significant amount of time each week, far more than the 10 hours the university suggests. ",
        skills: ["Python", "OOP"],
      },
      {
        code: "MA1521",
        title: "Calculus for Computing",
        professor: "Prof To Wing Keung and Prof Leung Ka Hin",
        url: "https://nusmods.com/courses/MA1521/calculus-for-computing",
        description: "I do not have much to say about this module. Thematically and difficulty wise, it is simply a minor step-up from GCE 'A' Level H2 Math.",
        skills: ["Calculus"],
      },
      {
        code: "MA1522",
        title: "Linear Algebra for Computing",
        professor: "Prof Jonathon Teo",
        url: "https://nusmods.com/courses/MA1522/linear-algebra-for-computing",
        description: "This is a very challenging module. It takes hours of revision to understand even the most basic of concepts and the class moves at a pretty quick pace. That being said, much of the cohort gives up on this module and chooses to S/U it early on. Simply not giving up on it guarantees you a decent grade thanks to the curve.",
        skills: ["Linear Algebra"],
      },
      {
        code: "NSW2001C",
        title: "Understanding the Social World: Singapore & Beyond",
        professor: "Prof Chand Somaiah",
        url: "https://nusmods.com/courses/NSW2001C/understanding-the-social-world-singapore-beyond",
        description: "I took this module with every intention of using one of my five S/Us on it, so it did take a backseat to my other mdules during the semester. Prof Somaiah's lessons were interesting and she did manage to moderate class discussions well.",
      },
      {
        code: "NTW2029",
        title: "Evolutionary Psychology and Art",
        description:
          "This is hands down one of the best modules I’ve ever taken in NUS. I’m aware that not a lot of my peers share my sentiments about this module, but here’s my two cents anyway.\n\nNTW is designed to teach NUSC students about academic writing. This class, Evolutionary Psychology and Art, delves into why humans enjoy different forms of art. If I had to summarise the content of the module in one sentence, it would be “everything that humans enjoy or makes us feel good is because at some point in our evolution, it either helped us survive or reproduce”. I found the content super interesting and the way Prof Frome teaches about academic writing really focuses on the basics of writing and doesn’t overcomplicate things.\n\nIn my semester, there were short weekly assignments (a few hundred words) and a mid-term and final paper. As with most NUSC mods, there was also a component for class participation. Apologies but I can’t recall how the grade was divided between the components",
        skills: ["Academic Writing"],
      },
    ],
  },
  {
    label: "AY24/25 Semester 2",
    courses: [
      {
        code: "CS2030",
        title: "Programming Methodology II",
        professor: "Prof Henry Chia and Prof Chin Wei Ngan",
        url: "https://nusmods.com/courses/CS2030/programming-methodology-ii",
        description: "Built a Java event simulator on the bases of functional and object-oriented programming.",
        skills: ["Java", "OOP", "Functional Programming"],
      },
      {
        code: "IS1108",
        title: "Digital and AI Ethics",
        professor: "Lee Boon Kee",
        url: "https://nusmods.com/courses/IS1108/digital-and-ai-ethics",
        skills: ["AI Ethics"],
      },
      {
        code: "BT2102",
        title: "Data Management and Visualisation",
        professor: "Prof Danny Poo",
        url: "https://nusmods.com/courses/BT2102/data-management-and-visualisation",
        description: "Utilised Tableau and SQL for a group project and presentation on a given e-commerce dataset.",
        skills: ["SQL", "Tableau", "Data Visualisation"],
      },
      {
        code: "NGN2001H",
        title: "Global Narratives",
        professor: "Prof Samar Faruqi",
        url: "https://nusmods.com/courses/NGN2001H/global-narratives",
      },
      {
        code: "NSS2001F",
        title: "Science and Society",
        professor: "Prof Jonathan Leong",
        url: "https://nusmods.com/courses/NSS2001F/science-and-society",
      },
    ],
  },
  {
    label: "AY24/25 Special Term",
    courses: [
      {
        code: "NEX3004",
        title: "GEx Toronto",
        professor: "Prof Bjorn Gomes",
        url: "https://nusmods.com/courses/NEX3004/g-ex-toronto",
        description:
          "I spent a month in Toronto over the summer break as part of the Global Experience (GEx) programme. Prof Gomes takes the class to visit different people and places in Toronto to learn about their diversity and how the Toronto government manages it.\n\nUpon returning to Singapore, students are given the semester to complete an approximately 3000 word paper on a topic of your choosing based on what you learnt in Toronto.\n\nThis was easily one of the most interesting and unique NUS and NUSC modules I've taken, much credit to Prof Gomes. He is so passionate about the topic and is always happy to engage in conversation about it, which made the learning experience far better. He also offers the option of a creative work for your final submission instead of an essay, allowing students to really express themselves in a way that best shows what they learnt in that month.\n\nThe module itself is such a unique experience because students get to experience things in ways they never would otherwise. Personalised guided tours of museums, conversations with local government members, etc. Highly recommend.",
        photos: [
          { src: "/images/gex-toronto-1.jpg", alt: "GEx Toronto visit to East Scarborough Storefront" },
          { src: "/images/gex-toronto-3.jpg", alt: "GEx Toronto visit to Second Harvest" },
        ],
      },
    ],
  },
  {
    label: "AY25/26 Semester 1",
    courses: [
      {
        code: "CS2040",
        title: "Data Structures and Algorithms",
        professor: "Prof Sanka Rasnayaka, Prof Roger Zimmermann and Prof Low Kok Lim",
        url: "https://nusmods.com/courses/CS2040/data-structures-and-algorithms",
        description: "Optimised common computer science algorithms for specific problems and questions.",
        skills: ["Java", "Data Structures & Algorithms"],
      },
      {
        code: "ST2334",
        title: "Probability and Statistics",
        professor: "Prof David Chew",
        url: "https://nusmods.com/courses/ST2334/probability-and-statistics",
        skills: ["Probability & Statistics"],
      },
      {
        code: "BT2101",
        title: "Econometrics Modeling for Business Analytics",
        professor: "Prof Vikas Deep and Prof Freddy Lim",
        url: "https://nusmods.com/courses/BT2101/econometrics-modeling-for-business-analytics",
        skills: ["Econometrics", "Linear Regression", "Regression Models"],
      },
      {
        code: "NGT2001F",
        title: "Global Social Thought",
        professor: "Prof Chen Ying",
        url: "https://nusmods.com/courses/NGT2001F/global-social-thought",
      },
      {
        code: "IT2900",
        title: "Technical Management and Leadership",
        professor: "Prof Ben Leong",
        url: "https://nusmods.com/courses/IT2900/technical-management-and-leadership",
        skills: ["Leadership"],
      },
    ],
  },
  {
    label: "AY25/26 Semester 2",
    courses: [
      {
        code: "BT3103",
        title: "Application Systems Development for Business Analytics",
        professor: "Prof Shashank Tripathi",
        url: "https://nusmods.com/courses/BT3103/application-systems-development-for-business-analytics",
        skills: ["Application Development", "JavaScript"],
      },
      {
        code: "IS3103",
        title: "Digital Transformation and Leadership Communication",
        professor: "Prof Oh Lih Bin, Christina Lum",
        url: "https://nusmods.com/courses/IS3103/digital-transformation-and-leadership-communication",
        skills: ["Communication"],
      },
      {
        code: "IS3150",
        title: "Digital Media Marketing",
        professor: "Prof Lai Kok Fung",
        url: "https://nusmods.com/courses/IS3150/digital-media-marketing",
        skills: [
          "Digital Marketing",
          "Google Display Ads",
          "Meta Ads",
          "Google Search Console",
          "GA4 Analytics",
        ],
      },
      {
        code: "NHS2078",
        title: "Death, Memorial, and Mourning",
        professor: "Prof Emily Dalton",
        url: "https://nusmods.com/courses/NHS2078/death-memorial-and-mourning",
      },
      {
        code: "NST2069",
        title: "Soft Sides of Software",
        professor: "Prof Luiz Capretz",
        url: "https://nusmods.com/courses/NST2069/soft-sides-of-software",
      },
      {
        code: "DAO1704X",
        title: "Decision Analytics using Spreadsheets",
        professor: "Prof Eli",
        url: "https://nusmods.com/courses/DAO1704X/decision-analytics-using-spreadsheets-and-ai",
        skills: ["Excel"],
      },
    ],
  },
  {
    label: "AY26/27 Semester 1 (Exchange)",
    courses: [
      {
        code: "MKTG3307",
        title: "Digital Marketing",
        professor: "Prof Lars-Erik Casper Ferm",
        url: "https://www.handbooks.uwa.edu.au/unitdetails?code=MKTG3307",
      },
      {
        code: "GEOG2201",
        title: "Geographic Information Systems",
        professor: "Prof Alex Saunders",
        url: "https://www.handbooks.uwa.edu.au/unitdetails?code=GEOG2201",
        skills: ["GIS"],
      },
      {
        code: "PHIL1003",
        title: "God, Mind and Knowledge",
        professor: "Prof Rob Wilson, Prof Clas Weber",
        url: "https://www.handbooks.uwa.edu.au/unitdetails?code=PHIL1003",
      },
      {
        code: "LING2000",
        title: "Language and AI",
        professor: "Prof Daniel Midgley",
        url: "https://www.handbooks.uwa.edu.au/unitdetails?code=LING2000",
        skills: ["AI & NLP"],
      },
    ],
  },
];

export const allCourses = semesters.flatMap((s) =>
  s.courses.map((course) => ({ ...course, semester: s.label })),
);

export type Experience = {
  slug: string;
  title: string;
  tag: string;
  description?: string;
  logo?: string;
  url?: string;
  skills?: string[];
};

export const experiences: Experience[] = [
  {
    slug: "digital-and-intelligence-service",
    title: "The Digital and Intelligence Service",
    tag: "2 years",
    description:
      "Spent 2 years conducting open-source research and development for counter-terrorism military intelligence.",
    logo: "/images/DIS-LOGO-60e543.jpg",
    skills: ["OSINT", "Research & Analysis"],
  },
  {
    slug: "nibble-network",
    title: "Nibble Network",
    tag: "3 months",
    logo: "/images/nibble-network-logo.png",
    skills: ["Microsoft Clarity", "Marketing Analytics"],
  },
  {
    slug: "nus-business-analytics-consulting-team",
    title: "NUS Business Analytics Consulting Team",
    tag: "6 months",
    logo: "/images/nus-bact-logo.png",
    skills: ["Analytics Consulting"],
  },
  {
    slug: "teaching-assistant-at-nus-school-of-computing",
    title: "Teaching Assistant at NUS School of Computing",
    tag: "6 months",
    logo: "/images/nus-computing-logo.png",
    skills: ["Teaching & Mentoring"],
  },
  {
    slug: "teachsg-mentor",
    title: "TeachSG Mentor",
    tag: "Experience",
    url: "https://osa.nus.edu.sg/experience-communities/community-involvement/teach-singapore/",
    skills: ["Teaching & Mentoring", "Community Engagement"],
  },
];

export type SkillCategory =
  | "Programming & Software"
  | "Data, Analytics & AI"
  | "Digital Marketing & Product"
  | "Research, Consulting & Leadership";

export const SKILL_CATEGORIES: {
  id: SkillCategory;
  description: string;
}[] = [
    {
      id: "Programming & Software",
      description: "Languages, algorithms, software design, and full-stack application development.",
    },
    {
      id: "Data, Analytics & AI",
      description: "Statistical modelling, econometrics, data visualisation, GIS, and AI.",
    },
    {
      id: "Digital Marketing & Product",
      description: "Campaign analytics, user behaviour tracking, SEO, and paid media platforms.",
    },
    {
      id: "Research, Consulting & Leadership",
      description: "Open-source intelligence, analytics advisory, communication, and mentorship.",
    },
  ];

const SKILL_CATEGORY_MAP: Record<string, SkillCategory> = {
  // Programming & Software
  Python: "Programming & Software",
  Java: "Programming & Software",
  JavaScript: "Programming & Software",
  SQL: "Programming & Software",
  R: "Programming & Software",
  OOP: "Programming & Software",
  "Functional Programming": "Programming & Software",
  "Data Structures & Algorithms": "Programming & Software",
  "Application Development": "Programming & Software",

  // Data, Analytics & AI
  "Business Analytics": "Data, Analytics & AI",
  "Data Visualisation": "Data, Analytics & AI",
  Tableau: "Data, Analytics & AI",
  Excel: "Data, Analytics & AI",
  Econometrics: "Data, Analytics & AI",
  "Linear Regression": "Data, Analytics & AI",
  "Regression Models": "Data, Analytics & AI",
  "Probability & Statistics": "Data, Analytics & AI",
  Calculus: "Data, Analytics & AI",
  "Linear Algebra": "Data, Analytics & AI",
  GIS: "Data, Analytics & AI",
  "AI & NLP": "Data, Analytics & AI",
  "AI Ethics": "Data, Analytics & AI",

  // Digital Marketing & Product
  "Marketing Analytics": "Digital Marketing & Product",
  "Microsoft Clarity": "Digital Marketing & Product",
  "Digital Marketing": "Digital Marketing & Product",
  "GA4 Analytics": "Digital Marketing & Product",
  "Google Display Ads": "Digital Marketing & Product",
  "Meta Ads": "Digital Marketing & Product",
  "Google Search Console": "Digital Marketing & Product",

  // Research, Consulting & Leadership
  OSINT: "Research, Consulting & Leadership",
  "Research & Analysis": "Research, Consulting & Leadership",
  "Analytics Consulting": "Research, Consulting & Leadership",
  "Teaching & Mentoring": "Research, Consulting & Leadership",
  Leadership: "Research, Consulting & Leadership",
  Communication: "Research, Consulting & Leadership",
  "Community Engagement": "Research, Consulting & Leadership",
  "Academic Writing": "Research, Consulting & Leadership",
};

export type SkillSource = {
  type: "experience" | "module";
  label: string;
  sublabel: string;
  href: string;
};

export type SkillEntry = {
  name: string;
  category: SkillCategory;
  sources: SkillSource[];
};

export function getAggregatedSkills(): SkillEntry[] {
  const map = new Map<string, SkillSource[]>();

  for (const exp of experiences) {
    for (const skill of exp.skills ?? []) {
      const list = map.get(skill) ?? [];
      list.push({
        type: "experience",
        label: exp.title,
        sublabel: exp.tag,
        href: `/experience/${exp.slug}`,
      });
      map.set(skill, list);
    }
  }

  for (const course of allCourses) {
    for (const skill of course.skills ?? []) {
      const list = map.get(skill) ?? [];
      list.push({
        type: "module",
        label: `${course.code} — ${course.title}`,
        sublabel: course.semester,
        href: `/coursework/${course.code}`,
      });
      map.set(skill, list);
    }
  }

  return Array.from(map.entries())
    .map(([name, sources]) => ({
      name,
      category: SKILL_CATEGORY_MAP[name] ?? "Research, Consulting & Leadership",
      sources,
    }))
    .sort((a, b) => {
      const aHasExp = a.sources.some((s) => s.type === "experience") ? 1 : 0;
      const bHasExp = b.sources.some((s) => s.type === "experience") ? 1 : 0;
      if (bHasExp !== aHasExp) return bHasExp - aHasExp;
      return b.sources.length - a.sources.length || a.name.localeCompare(b.name);
    });
}

export const allSkills = getAggregatedSkills();
