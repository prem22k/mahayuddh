/**
 * Company hiring tests. Every fact names a source in the same company's
 * `sources`; a missing one is a type error. Never add a fact from memory, and
 * never list questions as a company's own.
 */
import type { Level } from "../../lib/questions.ts";

export interface Source {
  title: string;
  url: string;
  /** Official is the company or the vendor that runs its test. */
  kind: "official" | "reported";
  checked: string;
}

/** One or more source ids. Reported facts want two that agree. */
type From<K extends string> = [NoInfer<K>, ...NoInfer<K>[]];

export interface Company<K extends string = string> {
  slug: string;
  name: string;
  test: string;
  group: "mass" | "product";
  summary: string;
  /** How long the written test takes, when a source says. */
  time?: { text: string; source: From<K> };
  rounds: { name: string; minutes?: string; questions?: string; what: string; source: From<K> }[];
  coding?: {
    /** Set when only some of the roles sit it. */
    only?: string;
    questions?: string; minutes?: string; level?: string; languages: string[]; source: From<K> };
  goodToKnow: { text: string; source: From<K> }[];
  /** What we looked for and couldn't find. */
  unknown?: string;
  practise: { topic: string; level: Level; why: string }[];
  /** LeetCode slugs from our pattern paths, easiest first. */
  set: string[];
  sources: Record<K, Source>;
}

export const CHECKED = "2026-12-26";

const official = (title: string, url: string): Source => ({ title, url, kind: "official", checked: CHECKED });
const reported = (title: string, url: string): Source => ({ title, url, kind: "reported", checked: CHECKED });
const company = <K extends string>(c: Company<K>): Company => c as Company;

export const COMPANIES: Company[] = [
  company({
    slug: "tcs",
    name: "TCS",
    test: "TCS National Qualifier Test (NQT)",
    group: "mass",
    summary: "A basics paper, then a harder paper with coding, then interviews.",
    time: { text: "190 minutes", source: ["tcsion", "unstop"] },
    rounds: [
      { name: "Foundation", minutes: "75 minutes", questions: "65 questions", what: "Numbers, English and reasoning.", source: ["tcsion", "unstop"] },
      { name: "Advanced", minutes: "115 minutes", questions: "About 16 questions", what: "Harder maths and reasoning, then coding. You need this part for the higher paid Digital and Prime roles.", source: ["tcsion", "unstop"] },
      { name: "Interviews", what: "Your result decides whether you're called for a Ninja or a Digital interview.", source: ["tcsion"] },
    ],
    coding: { questions: "2 or 3 questions", minutes: "90 minutes", languages: ["C", "C++", "Java", "Python"], source: ["prepinsta", "faceprep"] },
    goodToKnow: [
      { text: "Reports say there's no negative marking, so answer every question.", source: ["unstop", "prepinsta", "faceprep"] },
      { text: "The paid TCS iON version is taken only at a TCS iON test centre, with a person watching. It also has a 30 minute personality section, and its score counts for 2 years.", source: ["tcsion"] },
    ],
    unknown: "TCS's own careers site refused our reader, so we couldn't check this year's hiring drive on it. Reports disagree on whether there are 2 or 3 coding questions.",
    practise: [
      { topic: "arrays-hashing", level: "Easy", why: "Most first coding questions are about a list: count it, search it, or change it." },
      { topic: "strings", level: "Easy", why: "Reading and changing text is the other common starting point." },
      { topic: "maths", level: "Easy", why: "Loops over digits and divisors are good warm-up coding." },
      { topic: "two-pointers", level: "Medium", why: "It turns a slow double loop into one pass." },
      { topic: "dp-1d", level: "Medium", why: "A harder second question often needs saved answers." },
    ],
    set: ["contains-duplicate", "valid-anagram", "two-sum", "reverse-string", "valid-palindrome", "merge-sorted-array", "running-sum-of-1d-array", "binary-search", "climbing-stairs", "assign-cookies", "two-sum-ii-input-array-is-sorted", "3sum", "merge-intervals", "coin-change"],
    sources: {
      tcsion: official("TCS iON NQT - IT", "https://www.tcsion.com/hub/national-qualifier-test/it-career-readiness-pack/"),
      unstop: reported("TCS NQT 2027: Registration, Last Date, Exam Date, Syllabus (Unstop)", "https://unstop.com/blog/tcs-nqt-hiring-process"),
      prepinsta: reported("TCS NQT Syllabus 2026 and Exam Pattern (PrepInsta)", "https://prepinsta.com/tcs-nqt/syllabus/"),
      faceprep: reported("TCS NQT Exam Pattern 2026: Full Section Breakdown (FACE Prep)", "https://faceprep.in/article/tcs-exam-pattern/"),
    },
  }),
  company({
    slug: "infosys",
    name: "Infosys",
    test: "Infosys online test",
    group: "mass",
    summary: "An aptitude test for Systems Engineer. A separate coding test for the specialist roles.",
    time: { text: "100 to 120 minutes", source: ["pattern", "prepinsta"] },
    rounds: [
      { name: "Online test", minutes: "100 to 120 minutes", questions: "54 to 60 questions", what: "Maths, logic, English, pseudocode and puzzles. Systems Engineer has no coding paper, but you must be able to read pseudocode.", source: ["pattern", "prepinsta"] },
      { name: "Technical interview", what: "Questions on your subjects and your projects.", source: ["prepinsta", "tracks"] },
      { name: "HR interview", what: "About you and the job.", source: ["prepinsta", "tracks"] },
    ],
    coding: { only: "Specialist Programmer and Digital Specialist Engineer", questions: "3 questions", minutes: "180 minutes", level: "One easy, one medium, one hard", languages: ["C", "C++", "Java", "Python"], source: ["spdse", "greatlearning"] },
    goodToKnow: [
      { text: "Reports say there's no negative marking in the online test.", source: ["pattern"] },
      { text: "HackWithInfy is another way in: two 3 hour coding rounds, then a final for the top 100. Doing well can get you an interview, not a job offer.", source: ["talentd", "techsnap"] },
    ],
    unknown: "Infosys's own site refused our reader, so nothing here is checked against it. Reports disagree on the length of the online test.",
    practise: [
      { topic: "arrays-hashing", level: "Easy", why: "The base for the easy coding question, and for reading pseudocode." },
      { topic: "greedy", level: "Medium", why: "Reports say the middle question is often greedy." },
      { topic: "dp-1d", level: "Medium", why: "Reports say the hard question is often dynamic programming." },
      { topic: "dp-2d", level: "Medium", why: "Grids and two strings come after one row of saved answers." },
    ],
    set: ["contains-duplicate", "two-sum", "valid-palindrome", "climbing-stairs", "assign-cookies", "lemonade-change", "house-robber", "coin-change", "jump-game", "gas-station", "partition-labels", "longest-increasing-subsequence", "longest-common-subsequence", "partition-equal-subset-sum"],
    sources: {
      pattern: reported("Infosys Test Pattern 2026: Sections, Syllabus (FACE Prep)", "https://faceprep.in/article/infosys-test-pattern-and-infosys-questions-of-16th-june-2018-drive/"),
      prepinsta: reported("Infosys Recruitment Process for Freshers 2026 (PrepInsta)", "https://prepinsta.com/infosys/recruitment-process/"),
      tracks: reported("Infosys Recruitment Pattern 2026: All Five Tracks (FACE Prep)", "https://faceprep.in/article/infosys-recruitment-pattern-2018/"),
      spdse: reported("Infosys SP and DSE Placement Papers 2026 (PrepInsta)", "https://prepinsta.com/infosys-sp-and-dse/"),
      greatlearning: reported("Infosys SP/DSE interview guide 2026 (Great Learning)", "https://www.mygreatlearning.com/blog/infosys-sp-dse-interview-guide-2026/"),
      talentd: reported("HackWithInfy (Talentd)", "https://www.talentd.in/articles/hackwithinfy"),
      techsnap: reported("Infosys HackWithInfy (TechSnap)", "https://techsnap.in/datasnap/blogs/infosys-hackwithinfy"),
    },
  }),
  company({
    slug: "wipro",
    name: "Wipro",
    test: "Elite National Talent Hunt",
    group: "mass",
    summary: "Aptitude, a short essay and two programs, then interviews.",
    time: { text: "128 minutes", source: ["faceprep", "unstop"] },
    rounds: [
      { name: "Aptitude", minutes: "48 minutes", what: "Maths, logic and English.", source: ["faceprep", "unstop"] },
      { name: "Written English", minutes: "20 minutes", what: "A short essay.", source: ["faceprep", "unstop"] },
      { name: "Coding", minutes: "60 minutes", questions: "2 programs", what: "Write two working programs.", source: ["faceprep", "unstop"] },
      { name: "Interviews", what: "A technical interview, then HR.", source: ["faceprep", "unstop"] },
    ],
    coding: { questions: "2 questions", minutes: "60 minutes", languages: ["C", "C++", "Java", "Python"], source: ["faceprep", "unstop"] },
    goodToKnow: [
      { text: "One site says some drives use a 60 minute version without coding. Read your invite.", source: ["faceprep"] },
      { text: "Wipro's own Elite job post describes the work, not the test.", source: ["wipro"] },
    ],
    unknown: "Wipro doesn't publish the test pattern or the cut-off, and we found no dates for 2027.",
    practise: [
      { topic: "arrays-hashing", level: "Easy", why: "Short programs over a list are good practice for two questions in an hour." },
      { topic: "strings", level: "Easy", why: "Text handling is a common short program." },
      { topic: "maths", level: "Easy", why: "Practise turning a number puzzle into a loop." },
      { topic: "sorting", level: "Easy", why: "Many short problems get simple once the list is in order." },
    ],
    set: ["contains-duplicate", "valid-anagram", "two-sum", "isomorphic-strings", "reverse-string", "valid-palindrome", "merge-sorted-array", "move-zeroes", "remove-duplicates-from-sorted-array", "binary-search", "single-number", "power-of-two", "group-anagrams"],
    sources: {
      wipro: official("Elite Job Details (Wipro Careers)", "https://careers.wipro.com/job/Elite/226657-en_US/"),
      faceprep: reported("Wipro NLTH 2026: Registration, Eligibility and Test Pattern (FACE Prep)", "https://faceprep.in/article/wipro-nlth-2026-registration-dates-and-test-pattern/"),
      unstop: reported("Wipro Off Campus Drive 2027: Elite NTH (Unstop)", "https://unstop.com/blog/wipro-off-campus-drive"),
    },
  }),
  company({
    slug: "cognizant",
    name: "Cognizant",
    test: "GenC",
    group: "mass",
    summary: "Online assessments for English, aptitude and coding, then an interview.",
    rounds: [
      { name: "Communication", what: "Your English is tested in its own assessment.", source: ["cognizant", "unstop"] },
      { name: "Aptitude", minutes: "100 minutes", questions: "80 questions", what: "Numbers, logic and English.", source: ["papersadda", "placement"] },
      { name: "Technical and coding", what: "Programming in the track named in your invite. Some tracks also test SQL.", source: ["cognizant", "unstop", "learnfrenzy"] },
      { name: "Interview", what: "A technical interview.", source: ["cognizant", "unstop"] },
    ],
    coding: { questions: "2 questions", minutes: "40 to 60 minutes", languages: ["Java", "Python"], source: ["learnfrenzy", "papersadda"] },
    goodToKnow: [
      { text: "Reports say there's no negative marking.", source: ["learnfrenzy", "placement"] },
      { text: "Your invite gives the sections and timings. Check it before you plan.", source: ["unstop"] },
    ],
    unknown: "Cognizant doesn't publish timings or question counts, and reports disagree on how long the coding part is.",
    practise: [
      { topic: "arrays-hashing", level: "Easy", why: "A good first coding topic in Java or Python." },
      { topic: "strings", level: "Easy", why: "Short text problems suit a short coding paper." },
      { topic: "two-pointers", level: "Medium", why: "A step up for the second question." },
      { topic: "sql", level: "Easy", why: "Some tracks test SQL too." },
    ],
    set: ["contains-duplicate", "valid-anagram", "two-sum", "reverse-string", "valid-palindrome", "merge-sorted-array", "binary-search", "baseball-game", "valid-parentheses", "climbing-stairs", "group-anagrams", "longest-substring-without-repeating-characters", "3sum"],
    sources: {
      cognizant: official("Generation Cognizant (GenC) Program (Cognizant Careers)", "https://careers.cognizant.com/india-en/pathways-to-cognizant/genc-program/"),
      unstop: reported("Cognizant GenC Exam Pattern and Syllabus 2027 (Unstop)", "https://unstop.com/blog/cognizant-genc-exam-pattern"),
      learnfrenzy: reported("Cognizant GenC Placement Prep 2027 (LearnFrenzy)", "https://learnfrenzy.com/placement-prep/cognizant-genc"),
      papersadda: reported("Cognizant Placement Papers 2026 (PapersAdda)", "https://papersadda.com/article/cognizant-placement-papers-2026/"),
      placement: reported("Cognizant GenC Syllabus and Test Pattern 2026 (Placement Preparation)", "https://www.placementpreparation.io/cognizant-genc/syllabus-and-test-pattern/"),
    },
  }),
  company({
    slug: "accenture",
    name: "Accenture",
    test: "Accenture online assessment",
    group: "mass",
    summary: "One online assessment with aptitude, technical questions and coding, then interviews.",
    rounds: [
      { name: "Thinking and technical questions", what: "Aptitude, then computer basics.", source: ["faceprep", "copilot"] },
      { name: "Coding", minutes: "45 minutes", questions: "2 questions", what: "Write two working programs.", source: ["faceprep", "copilot"] },
      { name: "Communication", what: "A test of your spoken English.", source: ["copilot", "iq"] },
      { name: "Interviews", what: "The assessment doesn't replace interviews. How many you get depends on the role.", source: ["accenture"] },
    ],
    coding: { questions: "2 questions", minutes: "45 minutes", languages: ["C", "C++", "Java", "Python", ".NET"], source: ["faceprep", "copilot"] },
    goodToKnow: [
      { text: "Accenture says the assessment is online and done in one sitting, inside a window that's usually 72 hours. Most people take about 30 to 90 minutes, and your invite gives your time.", source: ["accenture"] },
      { text: "Don't use outside AI tools. Some coding questions may have an AI helper built in.", source: ["accenture"] },
      { text: "Reports say there's no negative marking.", source: ["faceprep", "copilot"] },
    ],
    unknown: "Accenture doesn't publish the sections or languages. Prep sites report longer totals than Accenture's own 30 to 90 minutes, so trust your invite.",
    practise: [
      { topic: "arrays-hashing", level: "Easy", why: "Two programs in 45 minutes means the basics must be quick." },
      { topic: "strings", level: "Easy", why: "Text problems are good speed practice." },
      { topic: "maths", level: "Easy", why: "Practise turning a number puzzle into a loop." },
      { topic: "greedy", level: "Medium", why: "A step up once the easy ones feel quick." },
    ],
    set: ["contains-duplicate", "valid-anagram", "two-sum", "reverse-string", "valid-palindrome", "merge-sorted-array", "running-sum-of-1d-array", "assign-cookies", "lemonade-change", "single-number", "missing-number", "group-anagrams", "non-overlapping-intervals"],
    sources: {
      accenture: official("Accenture Recruitment Process, Careers FAQs", "https://www.accenture.com/in-en/careers/explore-careers/area-of-interest/journey-to-accenture"),
      faceprep: reported("Accenture Written Test Pattern and Interviews 2026 (FACE Prep)", "https://faceprep.in/article/accenture-recruitment-process-written-test-pattern-interviews/"),
      copilot: reported("Accenture Online Assessment (Copilot Interview)", "https://copilotinterview.com/blog/accenture-online-assessment"),
      iq: reported("Accenture Interview Process 2026 (interviewquestions.app)", "https://interviewquestions.app/accenture/"),
    },
  }),
  company({
    slug: "capgemini",
    name: "Capgemini",
    test: "Exceller",
    group: "mass",
    summary: "Technical questions, English, short games and coding, then interviews.",
    rounds: [
      { name: "Technical and pseudocode", minutes: "40 to 50 minutes", questions: "40 questions", what: "Computer basics and reading pseudocode.", source: ["prepinsta", "dev"] },
      { name: "English", minutes: "30 minutes", questions: "30 questions", what: "Grammar and reading.", source: ["prepinsta", "dev"] },
      { name: "Games and behaviour", minutes: "40 to 55 minutes", what: "Short thinking games, then questions about how you work.", source: ["prepinsta", "dev"] },
      { name: "Coding", minutes: "45 minutes", questions: "2 questions", what: "Write two working programs.", source: ["prepinsta", "dev"] },
      { name: "Interviews", what: "Technical and HR. Some roles also have a group discussion.", source: ["capgemini"] },
    ],
    coding: { questions: "2 questions", minutes: "45 minutes", languages: ["C", "C++", "Java", "Python"], source: ["prepinsta", "dev"] },
    goodToKnow: [
      { text: "One site says 2027 drives changed the coding part to a debugging task and a coding task where you work with AI. Read your invite.", source: ["tech6sense"] },
      { text: "One site says an AI proctor watches the test, there's no negative marking, and you must clear each section to go on.", source: ["dev"] },
    ],
    unknown: "Capgemini doesn't publish timings, question counts or languages.",
    practise: [
      { topic: "arrays-hashing", level: "Easy", why: "A good first coding topic, and useful for reading pseudocode." },
      { topic: "strings", level: "Easy", why: "Text handling is good practice for short programs." },
      { topic: "stack", level: "Easy", why: "Tracing a stack by hand helps with pseudocode questions." },
      { topic: "bit-manipulation", level: "Easy", why: "Pseudocode questions are easier when you know how bit operators work." },
    ],
    set: ["contains-duplicate", "valid-anagram", "two-sum", "reverse-string", "valid-palindrome", "baseball-game", "remove-all-adjacent-duplicates-in-string", "valid-parentheses", "single-number", "number-of-1-bits", "power-of-two", "binary-search", "group-anagrams"],
    sources: {
      capgemini: official("Recruitment process and hiring steps (Capgemini India)", "https://www.capgemini.com/in-en/careers/join-capgemini/recruitment-process/"),
      prepinsta: reported("Capgemini Exceller Recruitment Process for Freshers 2026 (PrepInsta)", "https://prepinsta.com/capgemini-recruitment-process/"),
      dev: reported("Capgemini Interview Questions for Freshers 2026 (DEV Community)", "https://dev.to/brevis_dewald_c67c3dedbf7/capgemini-interview-questions-for-freshers-2026-exceller-test-pattern-game-based-aptitude-1mkd"),
      tech6sense: reported("Capgemini Exceller 2027 Exam Pattern (Tech6Sense)", "https://tech6sense.com/placement-prep/capgemini"),
    },
  }),
  company({
    slug: "deloitte",
    name: "Deloitte",
    test: "National Level Assessment (NLA)",
    group: "mass",
    summary: "One 90 minute test with two coding questions, then an interview.",
    time: { text: "90 minutes", source: ["prepinsta", "faceprep"] },
    rounds: [
      { name: "Online test", minutes: "90 minutes", what: "English, reasoning, maths, 30 technical questions and 2 coding questions.", source: ["prepinsta", "faceprep"] },
      { name: "Interview", minutes: "15 to 25 minutes", what: "Technical and HR in one.", source: ["prepinsta", "faceprep"] },
    ],
    coding: { questions: "2 questions", minutes: "Inside the 90 minute test", languages: ["C", "C++", "Java", "Python", "C#"], source: ["prepinsta", "faceprep"] },
    goodToKnow: [
      { text: "Reports say your code runs against hidden tests and the last submission counts. There's no negative marking.", source: ["prepinsta", "faceprep"] },
      { text: "Deloitte says to do the test yourself, keep its contents private and never pay anyone for a job.", source: ["deloitte"] },
    ],
    unknown: "Deloitte doesn't publish the test pattern or the cut-off.",
    practise: [
      { topic: "arrays-hashing", level: "Easy", why: "Quick basics leave more of the 90 minutes for the rest." },
      { topic: "strings", level: "Easy", why: "Text problems are good speed practice." },
      { topic: "two-pointers", level: "Easy", why: "One clean pass is easier to get past hidden tests." },
      { topic: "sql", level: "Easy", why: "Useful for the technical questions." },
    ],
    set: ["contains-duplicate", "valid-anagram", "two-sum", "reverse-string", "valid-palindrome", "merge-sorted-array", "binary-search", "valid-parentheses", "climbing-stairs", "move-zeroes", "squares-of-a-sorted-array", "group-anagrams", "merge-intervals"],
    sources: {
      deloitte: official("Advisory for career aspirants (Deloitte India)", "https://www.deloitte.com/in/en/careers/explore-your-fit/students/terms-disclaimers-recruitment-process.html"),
      prepinsta: reported("Deloitte NLA Recruitment Process for Freshers 2026 (PrepInsta)", "https://prepinsta.com/deloitte-nla/recruitment-process/"),
      faceprep: reported("Deloitte Recruitment Process for Freshers: 2026 Guide (FACE Prep)", "https://faceprep.in/article/deloitte-recruitment-process-for-freshers-in-detail-face-prep/"),
    },
  }),
  company({
    slug: "zoho",
    name: "Zoho",
    test: "Written test and programming rounds",
    group: "product",
    summary: "A written test on what C code prints, then programming rounds that get longer and harder.",
    rounds: [
      { name: "Written test", what: "Aptitude, and working out what C programs print.", source: ["placement", "faceprep", "unstop"] },
      { name: "Basic programming", minutes: "60 to 180 minutes", what: "Several programs, usually about 5.", source: ["placement", "faceprep"] },
      { name: "Advanced programming", minutes: "At least 60 minutes", what: "Build a small working program, such as a booking system.", source: ["placement", "faceprep", "unstop"] },
      { name: "Interviews", what: "A technical interview, then HR.", source: ["placement", "unstop"] },
    ],
    coding: { questions: "About 5 programs, then a small app", languages: ["C", "C++"], source: ["placement", "faceprep", "unstop"] },
    goodToKnow: [
      { text: "Reports say there's no negative marking.", source: ["placement", "faceprep"] },
      { text: "Reports disagree about Java and Python. One site says the advanced round allows only C or C++, another says Java and Python are used too. Check before you go.", source: ["faceprep", "unstop"] },
    ],
    unknown: "Zoho's careers page doesn't describe its rounds, and reports disagree on timings.",
    practise: [
      { topic: "c-basics", level: "Easy", why: "The first round asks what C code prints." },
      { topic: "arrays-hashing", level: "Medium", why: "A base for the programming rounds." },
      { topic: "strings", level: "Medium", why: "Practise handling text by hand, without library shortcuts." },
      { topic: "grids", level: "Medium", why: "Following steps carefully helps in the longer rounds." },
      { topic: "design", level: "Medium", why: "The advanced round asks you to build a small system." },
    ],
    set: ["contains-duplicate", "valid-anagram", "reverse-string", "merge-sorted-array", "valid-parentheses", "move-zeroes", "group-anagrams", "sort-colors", "longest-substring-without-repeating-characters", "simplify-path", "decode-string", "min-stack", "insert-delete-getrandom-o1", "my-calendar-i"],
    sources: {
      zoho: official("Zoho Careers", "https://www.zoho.com/careers/"),
      placement: reported("Zoho Recruitment and Hiring Process for Freshers 2026 (Placement Preparation)", "https://www.placementpreparation.io/zoho/recruitment-process/"),
      faceprep: reported("Zoho Test Pattern 2026: All Rounds Explained (FACE Prep)", "https://faceprep.in/article/zoho-test-pattern-in-detail/"),
      unstop: reported("Zoho Recruitment Process 2027 (Unstop)", "https://unstop.com/blog/zoho-recruitment-process"),
    },
  }),
  company({
    slug: "amazon",
    name: "Amazon",
    test: "SDE online assessment",
    group: "product",
    summary: "Two coding questions and work-style surveys online, then technical interviews.",
    time: { text: "Up to 2 hours", source: ["amazon"] },
    rounds: [
      { name: "Coding", minutes: "70 minutes", questions: "2 questions", what: "Amazon gives the time. Prep sites and candidates give the count.", source: ["amazon", "thita", "tuf"] },
      { name: "Work style and simulation", minutes: "About 80 minutes for full-time, 20 for internships", what: "Questions about how you'd act at work.", source: ["amazon"] },
      { name: "Technical interviews", questions: "2 interviews", what: "Problem solving, live.", source: ["thita", "tuf"] },
    ],
    coding: { questions: "2 questions", minutes: "70 minutes", languages: [], source: ["amazon", "thita"] },
    goodToKnow: [
      { text: "You can go back to earlier questions.", source: ["amazon"] },
      { text: "Public online references are allowed, but not anything behind a login. Your browser use is recorded.", source: ["amazon"] },
      { text: "Don't use print screen: it ends the session. Use a laptop or desktop with a camera.", source: ["amazon"] },
      { text: "Some reports mention a task where you fix code in a small project instead.", source: ["thita", "jobtestprep"] },
    ],
    unknown: "Amazon's assessment page doesn't say how many coding questions there are or how hard.",
    practise: [
      { topic: "arrays-hashing", level: "Medium", why: "Many harder problems start with a map of what you've seen." },
      { topic: "sliding-window", level: "Medium", why: "Fast answers over stretches of a list or string." },
      { topic: "graphs-bfs", level: "Medium", why: "Grids and connected things are standard interview topics." },
      { topic: "tree-dfs", level: "Medium", why: "Trees test whether you can think in recursion." },
      { topic: "heap-top-k", level: "Medium", why: "For the best few items out of many." },
    ],
    set: ["two-sum", "maximum-depth-of-binary-tree", "group-anagrams", "top-k-frequent-elements", "longest-substring-without-repeating-characters", "number-of-islands", "rotting-oranges", "binary-tree-level-order-traversal", "lowest-common-ancestor-of-a-binary-tree", "merge-intervals", "k-closest-points-to-origin", "binary-tree-right-side-view", "coin-change", "merge-k-sorted-lists"],
    sources: {
      amazon: official("Software development engineer online assessment (Amazon)", "https://atoz.amazon/en-us/jobs/hiring-process/online-assessment/university/software-development-engineer"),
      thita: reported("Amazon SDE Interview Process, OA and Questions 2026 (Thita.ai)", "https://thita.ai/interviews/amazon"),
      tuf: reported("Amazon SDE Intern Interview Experience, India 2026 (takeUforward)", "https://takeuforward.org/blogs/interview-experience/amazon-sde-intern-interview-experience-india-2026"),
      jobtestprep: reported("Amazon OA for SDE (JobTestPrep)", "https://www.jobtestprep.com/amazon-online-assessment"),
    },
  }),
  company({
    slug: "microsoft",
    name: "Microsoft",
    test: "Online assessment and interviews",
    group: "product",
    summary: "A short coding test, then two or more live interviews.",
    rounds: [
      { name: "Online test", minutes: "60 to 110 minutes", questions: "2 or 3 questions", what: "Coding on Codility or HackerRank.", source: ["iq", "cto", "faceprep"] },
      { name: "Interviews", what: "A first interview, then a final one if you're picked. All online. Some roles ask you to write code.", source: ["student"] },
    ],
    coding: { questions: "2 or 3 questions", minutes: "60 to 110 minutes", level: "Medium to hard", languages: [], source: ["iq", "cto", "faceprep"] },
    goodToKnow: [
      { text: "In interviews, code in your strongest language and write real code, not pseudocode.", source: ["technical"] },
      { text: "Microsoft names arrays, strings, linked lists, queues, trees, hash maps and graphs as things to know.", source: ["technical"] },
    ],
    unknown: "Microsoft doesn't publish an online test, its question count or its timing.",
    practise: [
      { topic: "arrays-hashing", level: "Medium", why: "Microsoft names arrays, strings and hash maps." },
      { topic: "linked-list", level: "Medium", why: "Named by Microsoft." },
      { topic: "tree-dfs", level: "Medium", why: "Microsoft names trees." },
      { topic: "graphs-bfs", level: "Medium", why: "Microsoft names graphs." },
      { topic: "trie", level: "Medium", why: "Named along with trees." },
    ],
    set: ["reverse-linked-list", "valid-parentheses", "group-anagrams", "longest-substring-without-repeating-characters", "reverse-linked-list-ii", "add-two-numbers", "binary-tree-level-order-traversal", "lowest-common-ancestor-of-a-binary-tree", "number-of-islands", "clone-graph", "search-in-rotated-sorted-array", "merge-intervals", "merge-k-sorted-lists"],
    sources: {
      student: official("Student interviewing (Microsoft Careers)", "https://careers.microsoft.com/v2/global/en/hiring-tips/student-interviewing"),
      technical: official("Technical interviewing (Microsoft Careers)", "https://careers.microsoft.com/v2/global/en/hiring-tips/technical-interviewing"),
      iq: reported("Microsoft Interview Process: Codility OA (interviewquestions.app)", "https://interviewquestions.app/microsoft/"),
      cto: reported("Microsoft Interview Process 2026 (CrackThatOffer)", "https://crackthatoffer.com/questions/microsoft-interview-process-2026"),
      faceprep: reported("Microsoft Recruitment Process for Freshers 2026 (FACE Prep)", "https://faceprep.in/article/microsoft-recruitment-process-for-freshers-faceprep/"),
    },
  }),
  company({
    slug: "flipkart",
    name: "Flipkart",
    test: "Flipkart GRiD 8.0",
    group: "product",
    summary: "A contest in four rounds that can lead to internships and full-time roles.",
    time: { text: "90 minutes", source: ["grid"] },
    rounds: [
      { name: "Profile screening", what: "Your registration is checked.", source: ["grid"] },
      { name: "Coding and aptitude test", minutes: "90 minutes", what: "Proctored. You go on if you pass enough test cases.", source: ["grid"] },
      { name: "Case study", what: "Build a solution and send your code.", source: ["grid"] },
      { name: "Final", what: "In Bengaluru, for the top 48, in teams of 4.", source: ["grid"] },
    ],
    coding: { minutes: "90 minutes", languages: [], source: ["grid"] },
    goodToKnow: [
      { text: "Free and online. Register on your own, and use a laptop or desktop, not a phone.", source: ["grid"] },
      { text: "You can change answers until you submit, and log back in if you're cut off. Outside help disqualifies you.", source: ["grid"] },
      { text: "GRiD 8.0 was open to engineering students graduating from 2027 to 2030. Registration closed on 12 July 2026, and the page says the next one starts in June 2027.", source: ["grid"] },
    ],
    unknown: "The contest page doesn't say how many questions there are or which languages you can use.",
    practise: [
      { topic: "arrays-hashing", level: "Medium", why: "A base for test case based coding." },
      { topic: "sliding-window", level: "Medium", why: "Keeps answers fast enough for large inputs." },
      { topic: "graphs-bfs", level: "Medium", why: "A step up that product company tests reward." },
      { topic: "dp-1d", level: "Medium", why: "Harder problems often need saved answers." },
    ],
    set: ["two-sum", "group-anagrams", "top-k-frequent-elements", "subarray-sum-equals-k", "longest-substring-without-repeating-characters", "koko-eating-bananas", "number-of-islands", "rotting-oranges", "house-robber", "coin-change", "jump-game", "kth-largest-element-in-an-array", "trapping-rain-water"],
    sources: {
      grid: official("Flipkart GRiD 8.0 (mycareernet, the hiring platform)", "https://mycareernet.co/events/flipkart-earlycareers-grid-8-0"),
    },
  }),
];

export const companyBySlug = (slug: string) => COMPANIES.find((c) => c.slug === slug);

/** "2 questions, 60 minutes", to follow "Coding: ". */
export const codingLine = (c: Company) =>
  [c.coding?.questions, c.coding?.minutes, c.coding?.only && "some roles only"]
    .flatMap((x) => (x ? x[0].toLowerCase() + x.slice(1) : []))
    .join(", ") || "not published";
