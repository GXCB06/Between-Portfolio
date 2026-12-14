import type { QuickAnswer } from "@/lib/chat/types";

/**
 * Words that point to each prepared answer, in English and Thai. The answer whose words
 * cover the most letters of a question wins, so a precise phrase beats a general word.
 */
const WORDS: Record<string, string[]> = {
  about: [
    "hi", "hello", "who are you", "about you", "about yourself", "introduce", "your name",
    "nickname", "garfield", "chawankorn", "what do you study", "where do you study",
    "university", "chula", "chulalongkorn", "faculty", "major",
    "สวัสดี", "คุณคือใคร", "เป็นใคร", "แนะนำตัว", "ชื่ออะไร", "ชื่อเล่น", "เรียนที่ไหน",
    "เรียนอะไร", "คณะ", "จุฬา", "มหาวิทยาลัย", "มหาลัย",
  ],
  projects: [
    "project", "built", "build", "made", "app", "website", "portfolio", "eduflow", "edutain",
    "goeng", "ผลงาน", "โปรเจกต์", "โปรเจค", "โครงงาน", "พอร์ต", "สร้างอะไร", "แอป", "เว็บ",
  ],
  skills: [
    "skill", "good at", "tool", "coding", "code", "programming", "programming language",
    "toeic", "toefl", "cu-tep", "react", "figma", "canva", "notion", "typescript",
    "javascript", "สกิล", "ทักษะ", "เก่งอะไร", "ความสามารถ", "ถนัด", "โปรแกรม", "คะแนน",
  ],
  journey: [
    "journey", "story", "background", "how did you get", "how did you start", "high school",
    "loengnoktha", "เส้นทาง", "ประวัติ", "เรื่องราว", "มัธยม", "โรงเรียน", "จุดเริ่มต้น",
  ],
  awards: [
    "award", "prize", "win", "won", "competition", "contest", "proud", "achievement", "medal",
    "speech", "embassy", "รางวัล", "แข่งขัน", "ประกวด", "ภูมิใจ", "ความสำเร็จ",
  ],
  "looking-for": [
    "looking for", "hackathon", "internship", "intern", "job", "hire", "hiring", "recruit",
    "กำลังหา", "มองหา", "ฝึกงาน", "แฮกกาธอน", "รับงาน", "จ้าง",
  ],
  contact: [
    "contact", "reach you", "email", "e-mail", "phone", "phone number", "line", "instagram",
    "facebook", "message you", "talk to you", "get in touch", "ติดต่อ", "อีเมล", "เบอร์",
    "ไลน์", "ไอจี", "เฟซบุ๊ก",
  ],
  "work-with-me": [
    "work with you", "why you", "collaborate", "work together", "strength", "ทำไมต้องเลือกคุณ",
    "ร่วมงาน", "ทำงานด้วย", "จุดแข็ง",
  ],
  "team-role": [
    "role", "team", "leader", "leadership", "project manager", "lifeline", "samsung",
    "บทบาท", "หน้าที่", "ตำแหน่ง", "ทีม",
  ],
  "how-i-work": [
    "how do you work", "design thinking", "process", "method", "workflow", "the one thing",
    "ทำงานยังไง", "ทำงานอย่างไร", "วิธีทำงาน", "ขั้นตอน",
  ],
  testify: ["testify", "testify.ai", "exam", "answer sheet", "ข้อสอบ"],
  "x-eng": ["x.eng", "x-eng", "x eng", "xeng", "admission", "edu chula open house"],
  book: [
    "book", "letters upon a time", "author", "writer", "poem", "poetry", "หนังสือ",
    "กาลครั้งหนึ่ง", "บทกวี", "นักเขียน",
  ],
  "improve-english": [
    "english", "improve your english", "learn english", "practice english", "practise english",
    "pronunciation", "ภาษาอังกฤษ", "ฝึกภาษา", "ฝึกอังกฤษ", "ออกเสียง",
  ],
  "why-education": [
    "why education", "why did you choose education", "why english education", "why teaching",
    "teacher", "become a teacher", "ทำไมเลือก", "ทำไมถึงเรียน", "ครุศาสตร์", "เป็นครู",
  ],
  future: [
    "future", "goal", "dream", "plan", "career", "five years", "5 years", "phd", "professor",
    "law", "after graduation", "อนาคต", "เป้าหมาย", "ความฝัน", "แผน", "อาจารย์",
  ],
  "outside-class": [
    "outside class", "hobby", "hobbies", "free time", "volunteer", "for fun", "งานอดิเรก",
    "เวลาว่าง", "จิตอาสา", "อาสาสมัคร", "นอกห้องเรียน",
  ],
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Thai is written without spaces, so only English is matched as whole words. */
const PATTERNS = Object.entries(WORDS).map(([key, words]) => ({
  key,
  words: words.map((word) => ({
    size: word.length,
    pattern: /[a-z]/.test(word)
      ? new RegExp(`(?<![a-z0-9])${escape(word)}(?:s|es|ing)?(?![a-z0-9])`)
      : new RegExp(escape(word)),
  })),
}));

/** The prepared answer closest to a typed question, or none if nothing points to one. */
export function closestAnswer(
  question: string,
  quickAnswers: QuickAnswer[]
): QuickAnswer | undefined {
  const text = question.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ");
  let best = { key: "", score: 0 };
  for (const { key, words } of PATTERNS) {
    const score = words.reduce(
      (total, { size, pattern }) => total + (pattern.test(text) ? size : 0),
      0
    );
    if (score > best.score) best = { key, score };
  }
  return quickAnswers.find(({ key }) => key === best.key);
}
