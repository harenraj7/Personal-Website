export type Course = { code: string; title: string; description?: string };
export type Semester = { label: string; courses: Course[] };

const c = (code: string, title: string, description?: string): Course => ({ code, title, description });

export const semesters: Semester[] = [
  {
    label: "AY24/25 Semester 1",
    courses: [
      c("BT1101", "Introduction to Business Analytics"),
      c("CS1010A", "Programming Methodology", "Learnt simple programming concepts through the use of Python."),
      c("MA1521", "Calculus for Computing"),
      c("MA1522", "Linear Algebra for Computing"),
      c("NSW2001C", "Understanding the Social World: Singapore & Beyond"),
      c("NTW2029", "Evolutionary Psychology and Art"),
    ],
  },
  {
    label: "AY24/25 Semester 2",
    courses: [
      c(
        "CS2030",
        "Programming Methodology II",
        "Built a Java event simulator on the bases of functional and object-oriented programming.",
      ),
      c("IS1108", "Digital and AI Ethics"),
      c(
        "BT2102",
        "Data Management and Visualisation",
        "Utilised Tableau and SQL for a group project and presentation on a given e-commerce dataset.",
      ),
      c("NGN2001H", "Global Narratives"),
      c("NSS2001F", "Science and Society"),
    ],
  },
  {
    label: "AY24/25 Special Term",
    courses: [c("NEX3004", "GEx Toronto")],
  },
  {
    label: "AY25/26 Semester 1",
    courses: [
      c(
        "CS2040",
        "Data Structures and Algorithms",
        "Optimised common computer science algorithms for specific problems and questions.",
      ),
      c("ST2334", "Probability and Statistics"),
      c("BT2101", "Econometrics Modeling for Business Analytics"),
      c("NGT2001F", "Global Social Thought"),
      c("IT2900", "Technical Management and Leadership"),
    ],
  },
  {
    label: "AY25/26 Semester 2",
    courses: [
      c("BT3103", "Application Systems Development for Business Analytics"),
      c("IS3103", "Digital Transformation and Leadership Communication"),
      c("IS3150", "Digital Media Marketing"),
      c("NHS2078", "Death, Memorial, and Mourning"),
      c("NST2069", "Soft Sides of Software"),
      c("DAO1704X", "Decision Analytics using Spreadsheets"),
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
};

export const experiences: Experience[] = [
  {
    slug: "digital-and-intelligence-service",
    title: "The Digital and Intelligence Service",
    tag: "2 years",
    description:
      "Spent 2 years conducting open-source research and development for counter-terrorism military intelligence.",
    logo: "/images/DIS-LOGO-60e543.jpg",
  },
  { slug: "nibble-network", title: "Nibble Network", tag: "Experience" },
  {
    slug: "nus-business-analytics-consulting-team",
    title: "NUS Business Analytics Consulting Team",
    tag: "Experience",
  },
];
