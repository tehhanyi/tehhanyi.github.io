const bio = {
  text: 'A <strong>Frontend & Mobile Developer</strong> who believes great software is felt, not just used. I craft interfaces where precision meets purpose; bridging web and mobile with a sharp eye for <strong>UI/UX</strong> and a drive to build things that actually matter.<br><br>Since 2018, my journey has evolved from foundational C programming through an expanding toolkit of languages and frameworks to craft solutions that make a difference.',
};

const skills = [
  {
    category: 'WEBSITE',
    items: ['REACT', 'NEXT.JS', 'TYPESCRIPT', 'JAVASCRIPT', 'HTML / CSS', 'VERCEL'],
  },
  {
    category: 'MOBILE',
    items: ['REACT NATIVE', 'FLUTTER', 'SWIFT', 'KOTLIN', 'JAVA', 'iOS', 'ANDROID'],
  },
  {
    category: 'UI / UX',
    items: ['FIGMA', 'GOOGLE STITCH', 'ADOBE XD', 'MARVEL'],
  },
  {
    category: 'BACKEND / DATABASE',
    items: ['NODE.JS', 'MYSQL', 'POSTGRESQL', 'SUPABASE', 'FIREBASE'],
  },
  {
    category: 'DEVOPS',
    items: ['DOCKER', 'KUBERNETES', 'AWS', 'AZURE', 'GITHUB ACTIONS'],
  },
  { 
    category: 'TOOLS',
    items: ['GIT', 'VS CODE', 'XCODE', 'ANDROID STUDIO', 'INTELLIJ', 'CLAUDE CODE', 'JIRA', 'CONFLUENCE', 'NOTION', 'POSTMAN'],
  },
  {
    category: 'SOFT SKILLS',
    items: ['COMMUNICATION', 'TEAMWORK', 'PROBLEM SOLVING', 'ADAPTABILITY', 'LEADERSHIP'],
  },
];

const stats = [
  { label: 'WEBSITE DEV', value: 90 },
  { label: 'MOBILE DEV', value: 78 },
  { label: 'UI / UX', value: 72 },
  { label: 'BACKEND / DATABASE', value: 55 },
];

const interests = [
  { icon: '⌨', name: 'TECH', sub: 'Digital tools & emerging technologies' },
  { icon: '◈', name: 'CALISTHENICS', sub: 'Bodyweight training & movement' },
  { icon: '▲', name: 'ROCK CLIMBING', sub: 'Bouldering & lead climbing' },
  { icon: '◉', name: 'TRAVEL', sub: 'Exploring new cultures & places' },
];

const experience = [
  {
    jobTag: 'FULL_STACK_DEVELOPER',
    jobName: 'Prudential Assurance Company Singapore (PACS) Pte Ltd',
    statusText: 'ACTIVE_SESSION',
    statusLive: true,
    period: 'MAY 2024 — PRESENT',
    logo: 'https://sinusclinic.sg/wp-content/uploads/2024/09/Prudential-Logo-1.png',
    objectives: [
      'Prudential 3-Year Work-Study Programme.',
      'Contributed to PruJourney and PRUONE Express across 3 internship stints.',
      'Enhancing features for both mobile and web platforms by resolving Jira tickets.',
      'Refined and documented Jira automation workflows for the Change Advisory Board (CAB) process.',
      'Returned across consecutive cycles, demonstrating consistent performance and trust from the team.',
    ],
    tags: ['REACTJS', 'REACT NATIVE', 'JIRA', 'AGILE'],
  },
  {
    jobTag: 'MOBILE_LEAD_DEVELOPER',
    jobName: 'BevEat Pte Ltd',
    statusText: 'COMPLETED_SESSION',
    statusLive: false,
    period: 'SEP 2021 — APR 2024',
    logo: 'https://www.beveat.com/assets/BevEatLogo-B7f91Kw6.png',
    objectives: [
      'Led and mentored 6 interns in the mobile app department, overseeing full development lifecycle across iOS and Android.',
      'Revamped the mobile app UI/UX and enhanced its security; led production of BevEat DeliveryForGood Community Engagement Video shared to National Youth Council YouthTech.',
      'Developed mobile apps for internal and external shareholders using Flutter, growing into a lead role after starting as an intern.',
      'Progressed through 3 roles: intern, lead developer, and advisory over 2 years 8 months.',
    ],
    tags: ['FLUTTER', 'DART', 'iOS', 'ANDROID', 'UI/UX', 'LEADERSHIP'],
  },
  {
    jobTag: 'WEALTH_MANAGEMENT_INTERN',
    jobName: 'Advisor Alliance Group',
    statusText: 'COMPLETED_SESSION',
    statusLive: false,
    period: 'DEC 2023',
    logo: 'https://static.wixstatic.com/media/f05ed0_1c2c308a502f4dadabae34959ace2465~mv2.png',
    objectives: [
      'Completed a 1-month wealth management internship, gaining exposure to financial advisory processes and client engagement strategies.',
    ],
    tags: ['WEALTH MANAGEMENT', 'FINANCE', 'ADVISORY'],
  },
  {
    jobTag: 'CREW_MEMBER',
    jobName: 'VIVITA Singapore',
    statusText: 'COMPLETED_SESSION',
    statusLive: false,
    period: 'FEB 2020 — DEC 2022',
    logo: 'https://vivita.sg/wp-content/uploads/2024/03/logoforethan.png',
    objectives: [
      'Empowered 9–15 year olds to initiate problem-solving projects through the Lighthouse Programme via ideation workshops and mentoring.',
      'Guided kids on 3D printing, laser cutting, microcontrollers, robotics, sewing, and other maker tools at VIVISTOP Orchard.',
    ],
    tags: ['MENTORING', 'ROBOTICS', '3D PRINTING', 'DESIGN & TECHNOLOGY CRAFTS'],
  },
  {
    jobTag: 'CODING_INSTRUCTOR',
    jobName: 'Robotics Revolution',
    statusText: 'COMPLETED_SESSION',
    statusLive: false,
    period: 'JUL 2020 — OCT 2020',
    logo: 'https://static.wixstatic.com/media/bd5d08_0fb9cb77176444058b45d424f7168136~mv2.png/v1/fill/w_1252,h_172,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/invisiblelogoV3Untitled.png',
    objectives: [
      'Taught fundamental coding to 6 classes of kindergarten kids across 4 different schools.',
      'Facilitated robotics & game-based workshops to make learning programming engaging and accessible.',
    ],
    tags: ['EDUCATION', 'ROBOTICS', 'CODING'],
  },
  {
    jobTag: 'DESIGN_ENGINEER',
    jobName: 'Sembcorp Marine',
    statusText: 'COMPLETED_SESSION',
    statusLive: false,
    period: 'SEP 2019 — FEB 2020',
    logo: 'https://www.spgroup.com.sg/dam/spgroup/images/news-media-releases/logo/sembcorp-logo.png',
    objectives: [
      'Designed technical AutoCAD drawings for the Sembcorp Electrical Design Department.',
      'Conducted onboard vessel inspections to assess components and structural integrity.',
      'Analysed and documented company products for internal engineering records.',
    ],
    tags: ['AUTOCAD', 'ENGINEERING', 'DOCUMENTATION'],
  },
];

const projects = [
  {
    idx: '01',
    code: 'BEVEAT_APP',
    icon: 'BEVEAT',
    title: 'BevEat Mobile App',
    description: 'iOS & Android mobile application built for BevEat Pte Ltd. Handled full development lifecycle from intern to lead — serving both internal operations and external shareholders.',
    cta: 'VIEW_PROJECT →',
    link: 'https://github.com/tehhanyi',
  },
  {
    idx: '02',
    code: 'PRUONE_EXPRESS',
    icon: 'PRUDENTIAL',
    title: 'PRUONE Express',
    description: "Contributed to Prudential's internal mobile and web platform across 3 internship stints — resolving Jira tickets, enhancing features, and automating CAB workflows.",
    cta: 'VIEW_PROJECT →',
    link: 'https://github.com/tehhanyi',
  },
  {
    idx: '03',
    code: 'PORTFOLIO_SITE',
    icon: 'PORTFOLIO',
    title: 'This Portfolio',
    description: 'Cinematic scroll-snap portfolio with sci-fi HUD aesthetics. Built with vanilla HTML, CSS, and JavaScript — featuring Pip-Boy-inspired panels and slide-based navigation.',
    cta: 'VIEW_SOURCE →',
    link: 'https://github.com/tehhanyi/tehhanyi.github.io',
  },
];