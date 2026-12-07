import { GRAMMAR_TOPICS } from "../data/grammarTopics.js";

const SITE_ORIGIN = "https://www.spellycraft.com";
const BRAND = "SpellyCraft";

const PAGE_METADATA = {
  "/": {
    title: "English Spelling, Vocabulary & Reading Practice",
    description:
      "Practice English spelling with audio dictation, build academic vocabulary and reading fluency, and strengthen grammar with SpellyCraft's free learning tools.",
  },
  "/dictionary": {
    title: "English Dictionary, IPA Phonetics & Pronunciation",
    description:
      "Search English definitions, IPA phonetic transcriptions, spoken audio pronunciation, synonyms, and antonyms on SpellyCraft.",
  },
  "/login": {
    title: "Sign In",
    description: "Sign in securely to continue your SpellyCraft spelling, reading speed, and English mastery practice.",
    robots: "noindex, nofollow",
  },
  "/register": {
    title: "Create Your Account",
    description: "Create a free SpellyCraft account to track orthographic precision, vocabulary recall, and reading fluency.",
    robots: "noindex, nofollow",
  },
  "/about": {
    title: "About SpellyCraft | English Orthography, Pronunciation & Reading Studio",
    description:
      "Learn about SpellyCraft — a studio for mastering English orthography, spoken pronunciation recall, active reading pace, and grammatical precision.",
  },
  "/resources": {
    title: "Free English Orthography & Reading Resources",
    description:
      "Explore free phonetic spelling lists, reading guides, and academic vocabulary packs inside the SpellyCraft study library.",
  },
  "/pricing": {
    title: "Free Pricing | SpellyCraft",
    description: "SpellyCraft learning tools are free. See what is included and support our mission if you can.",
  },
  "/contact": {
    title: "Contact SpellyCraft",
    description:
      "Reach the SpellyCraft team for learner support, technical questions, or curriculum collaboration.",
  },
  "/support-us": {
    title: "Support SpellyCraft | Donate or Volunteer",
    description:
      "Support SpellyCraft's mission to provide free English orthography, pronunciation, reading speed, and vocabulary mastery tools worldwide.",
  },
  "/terms": {
    title: "Terms of Service",
    description: "Read the terms for using SpellyCraft learning tools.",
  },
  "/privacy": {
    title: "Privacy Policy",
    description: "Learn how SpellyCraft handles account, learning, and technical data.",
  },
  "/help": {
    title: "SpellyCraft Help",
    description:
      "Get help with English vocabulary, grammar practice, and using the SpellyCraft learning platform.",
    robots: "noindex, nofollow",
  },
  "/reset-password": {
    title: "Reset Your Password",
    description: "Securely reset your SpellyCraft account password.",
    robots: "noindex, nofollow",
  },
};

const WORKSPACE_METADATA = {
  "/workspace": ["Learning Dashboard", "Your personal SpellyCraft learning dashboard."],
  "/workspace/dashboard": ["Learning Dashboard", "Track your SpellyCraft vocabulary and practice progress."],
  "/workspace/flashcard": ["Vocabulary Flashcards", "Practise English vocabulary with SpellyCraft flashcards."],
  "/workspace/spelling": ["Spelling Practice", "Improve English spelling with interactive SpellyCraft dictation practice."],
  "/workspace/grammar": ["Grammar Practice", "Practise English grammar with interactive SpellyCraft quizzes."],
  "/workspace/skills": ["Skills Lab", "Train reading speed with 3-Pass Reading, test word intuition with Is It English?, and complete segmented Word Gap Fill."],
  "/workspace/skills/reading-speed": ["3-Pass Reading Speed", "Practise timed IELTS reading fluency across structured passes with inline vocabulary lookup."],
  "/workspace/skills/is-it-english": ["Is It English?", "Sharpen rapid English word recognition against plausible pseudowords."],
  "/workspace/skills/gap-fill": ["Word Gap Fill", "Complete partial-letter word boxes inside connected academic passages."],
  "/workspace/saved-words": ["Saved Word List", "Review word cards saved from reading passages and Quick Dictionary searches."],
  "/workspace/upload": ["Study Upload", "Upload study materials to your SpellyCraft learning workspace."],
  "/workspace/upload-monitor": ["Upload Monitor", "Manage SpellyCraft vocabulary and grammar learning content."],
  "/workspace/admin": ["Administration", "Manage SpellyCraft platform administration."],
  "/workspace/profile": ["Your Profile", "Manage your SpellyCraft learner profile."],
  "/workspace/resources": ["Member Resources", "Browse free study resources for signed-in SpellyCraft members."],
  "/workspace/community": ["Community & Development", "Review private request statuses, aggregate community activity, and explore developer collaboration."],
  "/workspace/developer": ["Developer Collaboration", "Manage your SpellyCraft developer application, profile, and private project proposals."],
  "/workspace/developer/application": ["Developer Application", "Submit a private application to contribute to SpellyCraft development."],
};

function makeMetadata(title, description, pathname, robots = "index, follow") {
  return {
    title: title.includes(BRAND) ? title : `${title} | ${BRAND}`,
    description,
    robots,
    canonical: new URL(pathname, SITE_ORIGIN).toString(),
  };
}

export const INDEXABLE_PAGE_PATHS = Object.entries(PAGE_METADATA)
  .filter(([, metadata]) => metadata.robots !== "noindex, nofollow")
  .map(([path]) => path);

export const SEO_PAGE_PATHS = [
  ...new Set([
    ...Object.keys(PAGE_METADATA),
    ...Object.keys(WORKSPACE_METADATA),
    "/workspace/grammar/lesson",
    ...GRAMMAR_TOPICS.map(({ id }) => `/workspace/grammar/lesson/${id}`),
  ]),
];

export function getPageSeo(pathname) {
  const path = pathname || "/";
  const publicMetadata = PAGE_METADATA[path];
  if (publicMetadata) {
    return makeMetadata(
      publicMetadata.title,
      publicMetadata.description,
      path,
      publicMetadata.robots,
    );
  }

  if (path.startsWith("/workspace")) {
    const lessonPrefix = "/workspace/grammar/lesson/";
    if (path.startsWith(lessonPrefix)) {
      const topicId = path.slice(lessonPrefix.length).split("/")[0];
      const topic = GRAMMAR_TOPICS.find(({ id }) => id === topicId);
      return makeMetadata(
        topic ? `${topic.title} Lesson` : "Grammar Lesson",
        topic
          ? `Study ${topic.title.toLowerCase()} with SpellyCraft grammar lessons and practice.`
          : "Study English grammar with SpellyCraft lessons and practice.",
        path,
        "noindex, nofollow",
      );
    }

    const [title, description] = WORKSPACE_METADATA[path] || [
      "Learning Workspace",
      "Your private SpellyCraft English learning workspace.",
    ];
    return makeMetadata(title, description, path, "noindex, nofollow");
  }

  return makeMetadata(
    "Page Not Found",
    "The requested SpellyCraft page could not be found.",
    path,
    "noindex, nofollow",
  );
}
