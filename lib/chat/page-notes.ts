/**
 * What each built-in portfolio page says, for the chat to answer from. Keyed by page id.
 * Pages added in Studio carry their own notes instead.
 *
 * Leave out anything the chat must not repeat: birth date, phone, address, ID numbers,
 * email. Where two pages disagree, only the version backed by a document is written here
 * (the TOEFL ITP score report says 560, not the 580 typed on one page).
 */
export const PAGE_NOTES: Record<string, string> = {
  "cu109-sem-2-2":
    "Title page. The book gathers successes, experiences and certificates from studying at Chulalongkorn University. He calls himself a collector of memories (@memobooks).",
  "cu109-sem-2-3":
    "Foreword. Making a portfolio in high school for university admission showed him that past experiences matter to how we grow. He believes everyone should keep a Life Portfolio at each stage of life: proof of the moments that shaped them, a measure of progress toward their goals, and a push to try new things.",
  "cu109-sem-2-4":
    "Profile. Nickname Garfield. MBTI INTJ 5w6. Tools: Figma, Canva, Notion. Languages: Thai (native), English, German (A1). Focus: content writing, product development, publication. Education: St. Joseph Mukdahan School (2013-2018), Special English Program at Loengnoktha School (2019-2024), English major at the Faculty of Education, Chulalongkorn University (2025 on). Wants to learn next: Claude, NotebookLM, Lovable, Flutter, Swift, Google UX/UI and digital marketing courses, product management and AI coding courses on Udemy. Life plan: B.Ed. in English, then law (LL.B.), an M.A. in educational leadership and innovation research and a PhD in educational research and innovation; become a professor at Khon Kaen University; found an EdTech startup and a consulting institution; publish books and research; bring Designing Your Life courses to Isan (northeast Thailand).",
  "cu109-sem-2-5":
    "X.ENG, a website for high school students who want to study English at the Faculty of Education, Chulalongkorn University. It shows TCAS admission criteria and example portfolios from older students. Built for EDU Chula Open House, 28-29 March 2026; the event had more than 600 visitors. He was asked to design an infographic and souvenir name cards, then realised the booth would be too crowded to reach everyone, so he put a QR code on the cards that opens a website. It also lets visitors make a 'future teacher' card. His roles: software development, UX/UI design, pitch deck, poster, information team lead. Made with React, TypeScript, VS Code, Cursor and GitHub Copilot, with help from Claude. Lesson: connecting the dots, since old interests outside his major became useful; he wants to combine innovation and education.",
  "cu109-sem-2-6":
    "His first university portfolio, covering 4 August to 2 December 2025, with 16 projects and experiences. Roles: writer, designer, publisher. Lesson: a portfolio records growth, trains him to design his own product, and may help people get to know him in future work.",
  "cu109-sem-2-7":
    "Designing Life Alumni Reunion, 26 March 2026, at Newtro Cafe in Bangkok: a networking night for students who took the GenEd course Designing Life. He volunteered in the Community and Engagement team, planning its work in Trello, doing PR, coordinating, designing optional posters and taking photos. The goal was 40 participants and more than 40 came. Lessons: how event PR works, poster design, and friendship with the team.",
  "cu109-sem-2-8":
    "'Letters Upon a Time' (Thai title: กาลครั้งหนึ่งถึงเธอผู้จันทรา), his book of letters and poems about memories and time, set in Bangkok between the rainy season and winter. It includes an English part and is available as an e-book. He wrote it, designed it, published it and took the photos. It grew from a habit of carrying a small notebook. He wanted to write something reflective before committing to academic writing.",
  "cu109-sem-2-9":
    "Two Notion systems. CU109 Life Management: a template for university life with subjects, an assignment checklist, personal goals and priorities; he tracked over 200 assignments with it in his first year and completed more than 98%. GX FullStack_PM: a system for managing personal projects, publications and Facebook content. Lesson: many ideas fade because we don't write them down; making them real is what counts.",
  "cu109-sem-2-10":
    "Two projects. Phanom Ruk (พนมรัก): water bottle and mug designs based on the patterns and architecture of Phra That Phanom, a sacred site for people in Isan; he did product design and storytelling. 'Hi I'm Garfield' self-pitching video: a short video introducing his strengths and interests, with his own storyboard, edited in CapCut in about 4 hours. He mentions a dream of 'Silicon Valley in Every School'.",
  "cu109-sem-1-2":
    "Profile, first semester. Opens with the quote 'Those who are crazy enough to think they can change the world are the ones who do'. Tech: HTML, CSS, JavaScript, React, VS Code. Design: Canva, Figma. AI and management: Cursor, ChatGPT, Notion.",
  "cu109-sem-1-3":
    "Life and work principles. Prioritising with The ONE Thing: turn a long to-do list into a short success list by asking what one thing makes everything else easier or unnecessary. Startup learning curve: problem, ideas, design, build, with ideas from The Lean Startup and The Lean Product Playbook; build one or two fully working products and read one or two books at a time, focused on using them.",
  "cu109-sem-1-4":
    "Testify.AI, an exam platform for teachers: AI writes multiple-choice questions, and computer vision (OMR) grades the answer sheets. Also has answer keys, instant scoring and performance analytics. Built by a team for a class competition in the course Leadership in Educational Provision for the 21st Century, 20 August to 10 September 2025. His roles: software development, UX/UI design, pitch deck, brainstorming with design thinking, user research. Made with Next.js, TypeScript, Figma, Cursor, ChatGPT. Lessons: UX/UI, design thinking, business planning, and being both a leader and a supportive team member.",
  "cu109-sem-1-5":
    "Edutain, a self-interest startup project built 29 June to 3 July 2025: a platform to help Thai students get into university through English tutoring, portfolio coaching and academic guidance. Long-term vision: reach 300,000 students a month. His roles: software development, UX/UI design, product and service design, business analysis. Made with React, JavaScript, Figma, Canva. Lesson: connecting academic work with a business opportunity.",
  "cu109-sem-1-6":
    "EduFlow, a fast prototype of an AI-powered service (SaaS) that takes paperwork off teachers: document templates, AI auto-fill, PDF summaries, approval dashboards and smart timetables. Built 16 October to 13 November 2025. His roles: fast MVP development, user and market research, user interviews, pitch deck design and pitching. He interviewed a user over Zoom. Lesson: finding real teacher problems through interviews and turning them into practical solutions.",
  "cu109-sem-1-7":
    "TEDLAB Speaking Mastery, a self-directed learning experiment on his own English pronunciation, October to November 2025. Method: imitate and record strong speakers, transcribe and analyse with AI, correct with the Oxford Dictionary, repeat, then assess with ELSA. Word accuracy went from around 81-84% to above 90% in ten days, and ELSA rated him 'Advanced'. He logged everything in Notion.",
  "cu109-sem-1-8":
    "Two projects. Vocab Presentation: teaching academic vocabulary to classmates through games, including word scrabble, a Pokémon battle and missing words; his first try at gamified teaching, and he noted mistakes in time and classroom management. Self-Odyssey: his ideal educational philosophy, a mini-curriculum based on Designing Your Life by Bill Burnett and Dave Evans, which helped him when he felt lost in high school. He wants Thai students to design meaningful lives and careers.",
  "cu109-sem-1-9":
    "Two projects. 2nd Vocab Presentation: vocabulary teaching as a FIFA football tournament, clearly better than the first one because he used what he had learned. ICT for educational media: an interactive lesson video on the past simple tense with a test and rewards, planned with the ADDIE and ASSURE models.",
  "cu109-sem-1-10":
    "Two essays. A report on Steve Jobs as his ideal leader, written after weeks of reading Walter Isaacson's biography. A career essay for Introduction to Business in which he applies to be a professor, telling his story and why he wants that job.",
  "cu109-sem-1-11":
    "'Welcome to My Neighborhood' activities at the Chulalongkorn University Language Institute, 8 September and 20 October 2025: conversation and speaking practice about favourite places. He worked on active listening and on helping classmates follow along in English.",
  "cu109-sem-1-12":
    "CreativeTrailCU 2025, 19 October 2025: an activity for first-year education students. He interviewed local people in Silom, Bangkok, about their lives and challenges, and played football with local kids. Learned user interviewing, empathy and initiative. Quote: 'Live like there is no tomorrow'.",
  "cu109-sem-1-13":
    "Completed Google AI Essentials on Coursera. What he took from it: a good prompt has a role, a command and a format. Quote: 'Never stop learning, keep grinding'.",
  "cu109-sem-1-14": "Closing page.",
  "high-school-3":
    "Statement of purpose, 2024. At 12 he did badly in a junior high entrance exam and felt lost. His mother asked if he wanted to try the Special English Program at Loengnoktha School and told him he would need good English to succeed there. He threw himself into English and came second in the entrance test. Speech contests and a children's literacy project taught him that language can bring change. Goal: to show students that language builds empathy and connects cultures.",
  "high-school-4":
    "Profile from high school. Skills: English communication, public speaking, leadership and teamwork, project management, time management, UX/UI. Interests: public speaking, digital products, startups, psychology and behaviour, military strategy and leadership. Favourite books: The Laws of Human Nature and Mastery (Robert Greene), Steve Jobs (Walter Isaacson), The Miracles of the Namiya General Store, Sapiens. Quote: 'One action can ripple through millions of lives'.",
  "high-school-5":
    "English test scores from 2024, with the score reports: TOEIC 830, TOEFL ITP 560, CU-TEP 84.",
  "high-school-6":
    "Top achievements in English speech. First place, Public Speech, COLA Academic Tournament 2023 at Khon Kaen University, topic 'Digital Youth and Political Participation' (14 September 2023). Gold medal and first runner-up, English impromptu speech, 70th national student competition, Northeastern region (30 January 2023). Gold medal and champion, the same event for the Srisaket and Yasothon area (21 December 2022).",
  "high-school-7":
    "More awards. First place: English impromptu speech, Srisaket and Yasothon area, 71st competition (January 2024); speech contest at Ubon Ratchathani Rajabhat University (December 2023); an English proficiency test at his school (September 2022). First runner-up: speech at Sakon Nakhon Rajabhat University (July 2024); English academic skills at Roi Et Rajabhat University (July 2023). Selected for the national finals of the English Public Speaking Competition in Bangkok (December 2024). Honorable mentions in a crossword contest (2023) and a speech contest (2022).",
  "high-school-8":
    "Activities. U.S. Embassy Open House 2024, where he learned about diplomacy and met Ambassador Robert F. Godec. A public speaking workshop on environmental issues for 30 young people from the Northeast. OBEC Young Leaders for SDGs. English-speaking MC at several school events.",
  "high-school-9":
    "Volunteering. Baan Man Pla School, 7 February 2024: donations, painting the school wall, lunch and activities for children. Five years of guiding younger students who were interested in the Special English Program.",
  "high-school-10":
    "Activity certificates. One of 50 people chosen from over 700 applicants, through an English essay, for the U.S. Embassy Open House in Bangkok (24 May 2024). One of 30 chosen from the Northeast for a public speaking workshop by the U.S. Embassy and YSEALI alumni (2 July 2022). Selected to compete in AI JAM: Future Entrepreneur, among 104 teams, as project manager, product designer and pitcher (August 2024). Samsung Solve for Tomorrow 2024 workshops. Google Foundations of Project Management on Coursera (January 2024). Presented an automatic push-up counter for his ROTC training center (November 2023).",
  "high-school-11":
    "LIFELINE, an SOS app design for Samsung Solve for Tomorrow 2024 (July to August 2024). It helps accident victims share their location and ask people nearby for help, with hospital and family alerts, GPS tracking and smartwatch detection. His roles: project manager, UX/UI designer, pitch deck, user research. Prototype in Figma.",
  "high-school-12":
    "Two projects. GoEng.com: a website for English beginners who don't know where to start, which he coded in grade 10, with learning resources sorted by interest; he was project manager, user researcher and web developer. Edible Cookies Cup: a school project on cups made of cookie dough to cut single-use packaging; he was project manager, presenter and poster designer.",
};
