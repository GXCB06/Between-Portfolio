import "server-only";
import type { AnswerCards, QuickAnswer } from "@/lib/chat/types";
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
  },
  {
    key: "skills",
    label: "Skills",
    question: "What are you good at?",
    text: "English, design and getting projects finished. I design in Figma and Canva, build with HTML, CSS, JavaScript and React, often with AI tools like Cursor and Claude, and run everything in Notion.\n\nFor English, I scored 830 on TOEIC, 560 on TOEFL ITP and 84 on CU-TEP in 2024.",
    pages: ["high-school-5", "cu109-sem-2-9", "cu109-sem-2-5"],
  },
  {
    key: "journey",
    label: "My journey",
    question: "How did you get here?",
    text: "At 12 I did badly in an entrance exam and felt lost. Then I joined the Special English Program at Loengnoktha School, threw myself into English, and found speech contests, volunteering and coding along the way.\n\nIn 2025 I started English education at Chulalongkorn University. I keep one portfolio for each chapter, and you can open all of them here.",
    pages: ["high-school-3", "cu109-sem-1-1", "cu109-sem-2-1"],
  },
  {
    key: "awards",
    label: "Awards",
    question: "What are you most proud of?",
    text: "Winning first place in public speech at the COLA Academic Tournament 2023, held at Khon Kaen University. Earlier that year I won a gold medal and first runner-up in English impromptu speech at the national student competition for the Northeast.\n\nIn 2024 I was one of 50 people chosen from over 700 applicants for the U.S. Embassy Open House in Bangkok.",
    pages: ["high-school-6", "high-school-7", "high-school-10"],
  },
  {
    key: "looking-for",
    label: "Looking for",
    question: "What are you looking for?",
    text: "Three things right now: a hackathon team, people to learn with, and an internship in EdTech, product or design.\n\nIn a team I usually take project management, UX/UI or product. If that fits what you're doing, message me.",
    lookingFor: true,
    contact: true,
  },
  {
    key: "contact",
    label: "Contact",
    question: "How can I reach you?",
    text: "My contact page is the best place to start. Tell me a little about what you're working on and how I can help.",
    contact: true,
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
  return QUICK_ANSWERS.map(({ pages = [], lookingFor = false, contact = false, ...answer }) => ({
    ...answer,
    cards: {
      pages: pages.flatMap((id) => cardsById.get(id) ?? []),
      lookingFor,
      contact,
    },
  }));
}
