import { HiFlag, HiAcademicCap, HiUserGroup, HiSparkles } from "react-icons/hi2";
import { FaLinkedin, FaGithub, FaGlobe } from "react-icons/fa6";
import MinimalFooter from "../components/MinimalFooter";
import PublicNavbar from "../components/PublicNavbar";
import { Helmet } from "react-helmet-async";

const teamMembers = [
  {
    name: "Hasan MD Atik",
    designation: "Founder & Lead Developer",
    bio: "Full-stack engineer crafting responsive language software, speech synthesis pipelines, and active orthographic recall systems.",
    socials: {
      linkedin: "https://www.linkedin.com/in/hasan-md-atik/",
      github: "https://github.com/AtikHasan16",
      portfolio: "https://portfolio-atikhasan.netlify.app/",
    },
  },
  {
    name: "Academic Advisory Group",
    designation: "Orthography & Phonetics Curators",
    bio: "Applied linguists and reading specialists curating phonemic rubrics, morphology sets, and academic prose passages.",
    socials: {
      linkedin: "https://linkedin.com",
      github: "https://github.com",
    },
  },
];

export default function AboutPage() {
  return (
    <>
      <Helmet>
        <title>About SpellyCraft | English Orthography, Pronunciation &amp; Reading Studio</title>
        <meta
          name="description"
          content="Learn about SpellyCraft — a studio for mastering English orthography, spoken pronunciation recall, active reading pace, and grammatical precision."
        />
        <meta
          name="keywords"
          content="About SpellyCraft, English orthography platform, pronunciation recall, reading fluency trainer, active lexical mastery, phonetic dictation"
        />
        <meta
          property="og:title"
          content="About SpellyCraft | English Orthography, Pronunciation &amp; Reading Studio"
        />
        <meta
          property="og:description"
          content="Learn about SpellyCraft — an active workspace for mastering English spelling, pronunciation, and reading speed."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.spellycraft.com/about" />
        <meta property="og:image" content="https://www.spellycraft.com/logo192.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="About SpellyCraft | English Orthography, Pronunciation &amp; Reading Studio"
        />
        <meta
          name="twitter:description"
          content="Learn about SpellyCraft — an active workspace for mastering English spelling, pronunciation, and reading speed."
        />
        <meta name="twitter:image" content="https://www.spellycraft.com/logo192.png" />
      </Helmet>
      <div className="min-h-screen bg-white flex flex-col justify-between selection:bg-plum/20 selection:text-plum">
        <PublicNavbar />

        {/* Main Content */}
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full space-y-12 pt-28">
          {/* Title */}
          <div className="text-center space-y-3">
            <h1 className="text-3xl sm:text-4xl font-black text-body-dark tracking-tight">
              About SpellyCraft
            </h1>
            <p className="text-lg text-muted-label max-w-2xl mx-auto">
              SpellyCraft is an active English studio for mastering orthography,
              pronunciation recall, rapid academic reading, and lexical precision.
            </p>
          </div>

          {/* Section 1: Our Goal */}
          <div className="imlaa-card p-6 sm:p-8 space-y-4">
            <div className="flex items-center space-x-3 text-plum">
              <div className="w-10 h-10 rounded-xl bg-plum/10 flex items-center justify-center">
                <HiFlag className="w-6 h-6 text-plum" />
              </div>
              <h2 className="text-2xl font-bold text-body-dark">Our Goal</h2>
            </div>
            <p className="text-base text-body-dark leading-relaxed">
              SpellyCraft eliminates visual crutches in vocabulary learning. By isolating
              pure phonemic listening, segmented word completion, real-word judgment, and
              structured 3-Pass repeated reading speed drills with instant dictionary
              cards, learners build both auditory-orthographic precision and comfortable
              200–220 WPM reading fluency.
            </p>
          </div>

          {/* Section 2: Who Will Benefit */}
          <div className="imlaa-card p-6 sm:p-8 space-y-4">
            <div className="flex items-center space-x-3 text-plum">
              <div className="w-10 h-10 rounded-xl bg-plum/10 flex items-center justify-center">
                <HiAcademicCap className="w-6 h-6 text-plum" />
              </div>
              <h2 className="text-2xl font-bold text-body-dark">Who Will Benefit</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div className="p-4 rounded-xl bg-plum/5 border border-plum/15 space-y-1.5">
                <div className="font-bold text-body-dark text-base">Fluency Seekers</div>
                <div className="text-sm text-muted-label leading-relaxed">
                  Learners eliminating silent-letter errors, double-consonant slips, and
                  subtle phonemic confusions under time pressure.
                </div>
              </div>
              <div className="p-4 rounded-xl bg-plum/5 border border-plum/15 space-y-1.5">
                <div className="font-bold text-body-dark text-base">Academic Writers</div>
                <div className="text-sm text-muted-label leading-relaxed">
                  Students mastering formal academic word lists, parallelism, and
                  grammatical coherence.
                </div>
              </div>
              <div className="p-4 rounded-xl bg-plum/5 border border-plum/15 space-y-1.5">
                <div className="font-bold text-body-dark text-base">
                  Educators & Trainers
                </div>
                <div className="text-sm text-muted-label leading-relaxed">
                  Instructors seeking hardware-bound, distraction-free assessment
                  environments for candidates.
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: About The Team */}
          <div className="imlaa-card p-6 sm:p-8 space-y-6">
            <div className="flex items-center space-x-3 text-plum">
              <div className="w-10 h-10 rounded-xl bg-plum/10 flex items-center justify-center">
                <HiUserGroup className="w-6 h-6 text-plum" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-body-dark">About the Team</h2>
                <p className="text-sm text-muted-label">
                  The minds designing and curating the SpellyCraft workspace
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              {teamMembers.map((member) => (
                <div
                  key={member.name}
                  className="p-5 rounded-xl border border-plum/20 bg-white shadow-xs space-y-3 flex flex-col justify-between hover:border-plum/40 transition"
                >
                  <div className="space-y-1.5">
                    <div className="text-lg font-bold text-body-dark">{member.name}</div>
                    <div className="text-sm font-semibold text-plum">
                      {member.designation}
                    </div>
                    <p className="text-sm text-muted-label leading-relaxed pt-1">
                      {member.bio}
                    </p>
                  </div>

                  <div className="flex items-center space-x-3 pt-3 border-t border-plum/10 text-plum">
                    {member.socials.linkedin && (
                      <a
                        href={member.socials.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="LinkedIn"
                        className="p-1.5 rounded-lg hover:bg-plum/10 transition"
                      >
                        <FaLinkedin className="w-4 h-4" />
                      </a>
                    )}
                    {member.socials.github && (
                      <a
                        href={member.socials.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="GitHub"
                        className="p-1.5 rounded-lg hover:bg-plum/10 transition"
                      >
                        <FaGithub className="w-4 h-4" />
                      </a>
                    )}
                    {member.socials.portfolio && (
                      <a
                        href={member.socials.portfolio}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Portfolio"
                        className="p-1.5 rounded-lg hover:bg-plum/10 transition"
                      >
                        <FaGlobe className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="imlaa-card p-6 sm:p-8 space-y-4">
            <div className="flex items-center space-x-3 text-plum">
              <div className="w-10 h-10 rounded-xl bg-plum/10 flex items-center justify-center">
                <HiSparkles className="w-6 h-6 text-plum" />
              </div>
              <h2 className="text-2xl font-bold text-body-dark">AI Technology</h2>
            </div>
            <div className="space-y-2 text-base text-body-dark leading-relaxed">
              <p>
                Our <strong>AI Help Assistant</strong> utilizes{" "}
                <strong>Google's Gemini models via Google AI Studio</strong> to assist
                with vocabulary definitions, grammar explanations, and platform guidance.
              </p>
              <p>
                Our <strong>AI Vocabulary Generation</strong> utilizes{" "}
                <strong>NVIDIA NIM</strong> to assist with meaning translations and
                English definitions across multiple languages.
              </p>
              <p className="text-sm text-muted-label">
                Provider data handling follows their respective terms; chat conversations
                are not stored by SpellyCraft.
              </p>
            </div>
          </div>
        </main>

        {/* Simple Footer */}
        <MinimalFooter />
      </div>
    </>
  );
}
