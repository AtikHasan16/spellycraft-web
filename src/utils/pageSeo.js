import { GRAMMAR_TOPICS } from "../data/grammarTopics.js";

const SITE_ORIGIN = "https://www.spellycraft.com";
const BRAND = "SpellyCraft";

const PAGE_METADATA = {
  "/": {
    title: "Master English Orthography, Pronunciation & Reading Fluency",
    description:
      "Sharpen English orthography, phonetic pronunciation recall, reading pace, and grammar accuracy with SpellyCraft's active mastery studio.",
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
    title: "About SpellyCraft",
    description:
      "Learn how SpellyCraft pairs phonetic listening, orthographic recall, and rapid reading drills into one focused English workspace.",
  },
  "/resources": {
    title: "Free English Orthography & Reading Resources",
    description:
      "Explore free phonetic spelling lists, reading guides, and academic vocabulary packs inside the SpellyCraft study library.",
  },
  "/pricing": {
    title: "Free Pricing",
    description: "Every core English spelling, reading speed, grammar, and vocabulary tool on SpellyCraft is free to practice.",
  },
  "/contact": {
    title: "Contact SpellyCraft",
    description:
      "Reach the SpellyCraft team for learner support, technical questions, or curriculum collaboration.",
  },
  "/support-us": {
    title: "Support SpellyCraft",
    description:
      "Support SpellyCraft and help keep free English orthography, pronunciation, reading speed, and grammar tools accessible worldwide.",
  },
  "/terms": {
    title: "Terms of Service",
    description: "Terms for using the SpellyCraft English learning platform.",
  },
  "/privacy": {
    title: "Privacy Policy",
    description: "How SpellyCraft collects, uses, and protects personal information.",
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
    title: `${title} | ${BRAND}`,
    description,
    robots,
    canonical: new URL(pathname, SITE_ORIGIN).toString(),
  };
}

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
