interface Skill {
  name: string;
  logo: string;
  level?: string;
}

const LOGOS = "/assets/skill-logos";

/** Grouped as on the profile page of the first semester portfolio. */
export const SKILL_SETS: { title: string; skills: Skill[] }[] = [
  {
    title: "Tech",
    skills: [
      { name: "HTML", logo: `${LOGOS}/html.svg` },
      { name: "CSS", logo: `${LOGOS}/css.svg` },
      { name: "JavaScript", logo: `${LOGOS}/javascript.svg` },
      { name: "TypeScript", logo: `${LOGOS}/typescript.svg` },
      { name: "React", logo: `${LOGOS}/react.svg` },
      { name: "VS Code", logo: `${LOGOS}/vs-code.webp` },
    ],
  },
  {
    title: "Design",
    skills: [
      { name: "Figma", logo: `${LOGOS}/figma.webp` },
      { name: "Canva", logo: `${LOGOS}/canva.webp` },
    ],
  },
  {
    title: "AI and management",
    skills: [
      { name: "Cursor", logo: `${LOGOS}/cursor.webp` },
      { name: "ChatGPT", logo: `${LOGOS}/chatgpt.webp` },
      { name: "Claude", logo: `${LOGOS}/claude.webp` },
      { name: "Notion", logo: `${LOGOS}/notion.webp` },
    ],
  },
  {
    title: "Languages",
    skills: [
      { name: "Thai", logo: `${LOGOS}/thai.svg`, level: "Native" },
      { name: "English", logo: `${LOGOS}/english.svg`, level: "TOEIC 830" },
      { name: "German", logo: `${LOGOS}/german.svg`, level: "A1" },
    ],
  },
];
