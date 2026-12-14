import "server-only";
import { AI_ANSWERS, type AnswerCards, type QuickAnswer } from "@/lib/chat/types";
import { pageHref, type Portfolio } from "@/lib/portfolio-types";

/**
 * Common questions, answered by hand: instant, free, and still there when the AI is not.
 * `pages` are page ids; pages that are no longer published are left out.
 */
const QUICK_ANSWERS: (Omit<QuickAnswer, "cards"> &
  Partial<Omit<AnswerCards, "pages">> & { pages?: string[] })[] = [
  {
    key: "about",
    label: "About me",
    question: "Who are you?",
    text: "I'm Chawankorn Bouraphan, nickname Garfield. I study English at the Faculty of Education, Chulalongkorn University, after six years in the Special English Program at Loengnoktha School.\n\nI like building things where education, design and technology meet. Long term, I want to be a university professor and start an EdTech company.",
    pages: ["cu109-sem-2-4", "cu109-sem-2-3"],
    next: ["journey", "projects", "future"],
  },
  {
    key: "projects",
    label: "Projects",
    question: "What have you built?",
    text: "Mostly tools for teachers and learners. Testify.AI writes exams with AI and grades the answer sheets. EduFlow is a prototype that takes paperwork off teachers. X.ENG helps high school students who want to study English education at Chula.\n\nI also made Edutain, a platform for university admission coaching, and GoEng, a site for English beginners that I coded in grade 10.",
    pages: [
      "cu109-sem-1-4",
      "cu109-sem-1-6",
      "cu109-sem-2-5",
      "cu109-sem-1-5",
      "high-school-12",
    ],
    next: ["testify", "x-eng", "how-i-work"],
  },
  {
    key: "skills",
    label: "Skills",
    question: "What are you good at?",
    text: "English, design and getting projects finished. Below are the tools and languages I work with.\n\nFor English, I scored 830 on TOEIC, 560 on TOEFL ITP and 84 on CU-TEP in 2024.",
    skills: true,
    pages: ["high-school-5", "cu109-sem-2-9", "cu109-sem-2-5"],
    next: ["improve-english", "team-role", "projects"],
  },
  {
    key: "journey",
    label: "My journey",
    question: "How did you get here?",
    text: "At 12 I did badly in an entrance exam and felt lost. Then I joined the Special English Program at Loengnoktha School, threw myself into English, and found speech contests, volunteering and coding along the way.\n\nIn 2025 I started English education at Chulalongkorn University. I keep one portfolio for each chapter, and you can open all of them here.",
    pages: ["high-school-3", "cu109-sem-1-1", "cu109-sem-2-1"],
    next: ["why-education", "future", "awards"],
  },
  {
    key: "awards",
    label: "Awards",
    question: "What are you most proud of?",
    text: "Winning first place in public speech at the COLA Academic Tournament 2023, held at Khon Kaen University. Earlier that year I won a gold medal and first runner-up in English impromptu speech at the national student competition for the Northeast.\n\nIn 2024 I was one of 50 people chosen from over 700 applicants for the U.S. Embassy Open House in Bangkok.",
    pages: ["high-school-6", "high-school-7", "high-school-10"],
    next: ["improve-english", "outside-class", "journey"],
  },
  {
    key: "looking-for",
    label: "Looking for",
    question: "What are you looking for?",
    text: "Three things right now: a hackathon team, people to learn with, and an internship in EdTech, product or design.\n\nIn a team I usually take project management, UX/UI or product. If that fits what you're doing, message me.",
    lookingFor: true,
    contact: true,
    next: ["work-with-me", "team-role", "how-i-work"],
  },
  {
    key: "contact",
    label: "Contact",
    question: "How can I reach you?",
    text: "My contact page is the best place to start. Tell me a little about what you're working on and how I can help.",
    contact: true,
    next: ["looking-for", "work-with-me", "projects"],
  },
  {
    key: "work-with-me",
    topic: "Working together",
    question: "Why should I work with you?",
    text: "I follow through. In my first year I tracked over 200 assignments in my own Notion system and completed more than 98% of them.\n\nI can also cover several jobs in one project. For Testify.AI and X.ENG I worked on the software, the UX/UI design and the pitch deck.",
    pages: ["cu109-sem-2-9", "cu109-sem-1-4", "cu109-sem-2-5"],
    next: ["team-role", "how-i-work", "looking-for"],
  },
  {
    key: "team-role",
    topic: "Working together",
    question: "What's your role in a team?",
    text: "Usually project manager, UX/UI designer or product. For LIFELINE, an SOS app design for Samsung Solve for Tomorrow 2024, I was project manager and UX/UI designer. For X.ENG I led the information team and built the website.\n\nI like working with developers, business strategists and pitchers.",
    pages: ["high-school-11", "cu109-sem-2-5"],
    next: ["how-i-work", "work-with-me", "contact"],
  },
  {
    key: "how-i-work",
    topic: "Working together",
    question: "How do you work on a project?",
    text: "With design thinking: understand the people, define the problem, collect ideas, build a prototype and test it. I like to build early and learn by doing.\n\nTo decide what comes first, I ask which one thing would make everything else easier. That idea is from the book The ONE Thing.",
    pages: ["cu109-sem-1-3", "cu109-sem-1-6"],
    next: ["testify", "team-role", "skills"],
  },
  {
    key: "testify",
    topic: "Projects",
    question: "What is Testify.AI?",
    text: "An exam platform for teachers. AI writes multiple-choice questions, and computer vision grades the answer sheets, with instant scores and performance analytics.\n\nMy team built it for a three-week class competition in 2025. I worked on the software, UX/UI design, pitch deck and user research.",
    pages: ["cu109-sem-1-4"],
    next: ["x-eng", "projects", "team-role"],
  },
  {
    key: "x-eng",
    topic: "Projects",
    question: "What is X.ENG?",
    text: "A website for high school students who want to study English at the Faculty of Education, Chulalongkorn University. It shows admission criteria and example portfolios from older students.\n\nI was asked to design an infographic and name cards for EDU Chula Open House 2026. Then I realised the booth would be too crowded to reach everyone, so I put a QR code on the cards that opens the website.",
    pages: ["cu109-sem-2-5"],
    next: ["testify", "why-education", "how-i-work"],
  },
  {
    key: "book",
    topic: "Projects",
    question: "Have you written a book?",
    text: "Yes, Letters Upon a Time (กาลครั้งหนึ่งถึงเธอผู้จันทรา). It's a book of letters and poems about memories and time, set in Bangkok between the rainy season and winter. You can read it as an e-book.\n\nIt grew from my habit of carrying a small notebook. I wrote it, designed it, published it and took the photos.",
    pages: ["cu109-sem-2-8"],
    next: ["outside-class", "projects", "about"],
  },
  {
    key: "improve-english",
    topic: "Studies and future",
    question: "How did you improve your English?",
    text: "I joined the Special English Program at Loengnoktha School and entered a lot of speech contests.\n\nAt university I ran an experiment on my own pronunciation: copy strong speakers, record myself, check it with AI and the Oxford Dictionary, and repeat. My word accuracy went from around 81-84% to above 90% in ten days.",
    pages: ["cu109-sem-1-7", "high-school-6"],
    next: ["awards", "why-education", "skills"],
  },
  {
    key: "why-education",
    topic: "Studies and future",
    question: "Why did you choose education?",
    text: "Speech contests and a children's literacy project taught me that language can bring change. I want to show students that it builds empathy and connects cultures.\n\nI also felt lost in high school, and the ideas in Designing Your Life helped me. I want Thai students to be able to design lives and careers that mean something to them.",
    pages: ["high-school-3", "cu109-sem-1-8"],
    next: ["future", "journey", "x-eng"],
  },
  {
    key: "future",
    topic: "Studies and future",
    question: "Where do you see yourself in the future?",
    text: "Teaching and building. After my English degree I plan to study law, then a master's and a PhD in education and innovation, and become a professor at Khon Kaen University.\n\nI also want to start an EdTech company, publish books and research, and bring Designing Your Life courses to Isan, the northeast of Thailand.",
    pages: ["cu109-sem-2-4", "cu109-sem-1-10"],
    next: ["why-education", "looking-for", "projects"],
  },
  {
    key: "outside-class",
    topic: "Studies and future",
    question: "What do you do outside class?",
    text: "I volunteer. In March 2026 I was on the Community and Engagement team for the Designing Life Alumni Reunion in Bangkok, a networking night for more than 40 people.\n\nIn high school I helped repaint a wall at Baan Man Pla School, and spent five years guiding younger students who were interested in the Special English Program.",
    pages: ["cu109-sem-2-7", "high-school-9"],
    next: ["book", "journey", "work-with-me"],
  },
];

export function toPageCard(portfolio: Portfolio, index: number) {
  const page = portfolio.pages[index];
  return {
    href: pageHref(portfolio.slug, index + 1),
    image: page.image,
    title: page.title,
    book: portfolio.title,
  };
}

export function getQuickAnswers(portfolios: Portfolio[]): QuickAnswer[] {
  const cardsById = new Map(
    portfolios.flatMap((portfolio) =>
      portfolio.pages.map((page, index) => [page.id, toPageCard(portfolio, index)] as const)
    )
  );
  return QUICK_ANSWERS.map(
    ({ pages = [], skills = false, lookingFor = false, contact = false, ...answer }) => ({
      ...answer,
      cards: {
        pages: pages.flatMap((id) => cardsById.get(id) ?? []),
        skills,
        lookingFor,
        contact,
      },
    })
  );
}

/**
 * What "Ask about this page" asks, by page id. Without the AI, only pages that belong to a
 * prepared answer have a question.
 */
export function getPageQuestions(portfolio: Portfolio): Record<string, string> {
  if (AI_ANSWERS) {
    return Object.fromEntries(
      portfolio.pages.map(({ id, title }, index) => [
        id,
        `Tell me about "${title}" (page ${index + 1} of ${portfolio.title})`,
      ])
    );
  }
  // The most specific questions come last in the list, so they replace the general ones.
  const ids = new Set(portfolio.pages.map(({ id }) => id));
  return Object.fromEntries(
    QUICK_ANSWERS.flatMap(({ pages = [], question }) =>
      pages.filter((id) => ids.has(id)).map((id) => [id, question])
    )
  );
}
