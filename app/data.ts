export type Course = {
  code: string;
  title: string;
  description?: string;
  professor?: string;
  url?: string;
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
      },
      {
        code: "CS1010A",
        title: "Programming Methodology",
        professor: "Prof Leong Wai Kay",
        url: "https://nusmods.com/courses/CS1010A/programming-methodology",
        description: "Learnt simple programming concepts through the use of Python.",
      },
      {
        code: "MA1521",
        title: "Calculus for Computing",
        professor: "Prof To Wing Keung and Prof Leung Ka Hin",
        url: "https://nusmods.com/courses/MA1521/calculus-for-computing",
      },
      {
        code: "MA1522",
        title: "Linear Algebra for Computing",
        professor: "Prof Jonathon Teo",
        url: "https://nusmods.com/courses/MA1522/linear-algebra-for-computing",
      },
      {
        code: "NSW2001C",
        title: "Understanding the Social World: Singapore & Beyond",
      },
      {
        code: "NTW2029",
        title: "Evolutionary Psychology and Art",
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
      },
      {
        code: "IS1108",
        title: "Digital and AI Ethics",
        professor: "Lee Boon Kee",
        url: "https://nusmods.com/courses/IS1108/digital-and-ai-ethics",
      },
      {
        code: "BT2102",
        title: "Data Management and Visualisation",
        professor: "Prof Danny Poo",
        url: "https://nusmods.com/courses/BT2102/data-management-and-visualisation",
        description: "Utilised Tableau and SQL for a group project and presentation on a given e-commerce dataset.",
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
      },
      {
        code: "ST2334",
        title: "Probability and Statistics",
        professor: "Prof David Chew",
        url: "https://nusmods.com/courses/ST2334/probability-and-statistics",
      },
      {
        code: "BT2101",
        title: "Econometrics Modeling for Business Analytics",
        professor: "Prof Vikas Deep and Prof Freddy Lim",
        url: "https://nusmods.com/courses/BT2101/econometrics-modeling-for-business-analytics",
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
      },
      {
        code: "IS3103",
        title: "Digital Transformation and Leadership Communication",
        professor: "Prof Oh Lih Bin, Christina Lum",
        url: "https://nusmods.com/courses/IS3103/digital-transformation-and-leadership-communication",
      },
      {
        code: "IS3150",
        title: "Digital Media Marketing",
        professor: "Prof Lai Kok Fung",
        url: "https://nusmods.com/courses/IS3150/digital-media-marketing",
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
