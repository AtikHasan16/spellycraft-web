import { useState } from "react";
import { Link } from "react-router";
import { HiArrowRight, HiPlus, HiSparkles } from "react-icons/hi2";
import { GITHUB_REPO_URL } from "../../data/externalResourcesData";

const FAQ_ITEMS = [
  {
    q: "Is SpellyCraft really free to use without paywalls?",
    a: "Yes. Core spelling dictation, flip flashcards, grammar lessons, 3-Pass reading sprints, Skills Lab drills, and upcoming experimental IELTS & DET mock interfaces are open without subscription fees.",
  },
  {
    q: "How does Acoustic Dictation build better spelling than spell-check?",
    a: "Passive red underlines fix mistakes for you without forcing memory retrieval. SpellyCraft plays clear Microsoft Edge neural speech first so you recall letter sequences by ear, then logs recurring mistakes directly into focused review rounds.",
  },
  {
    q: "What will be included in the IELTS Mock Suite?",
    a: "Planned experimental coverage spans Cambridge Academic Books 15–20 (24 full papers) plus 5 original practice mocks, dedicated Listening, Reading, Writing, and Speaking rooms, and per-question-type drills.",
  },
  {
    q: "How will the Duolingo English Test (DET) Studio work?",
    a: "Designed around adaptive tier routing (10–160 integrated subscores covering Literacy, Comprehension, Conversation, and Production) across all 13 DET item types like Read & Complete, Listen & Type, and Interactive Reading.",
  },
  {
    q: "Can I study with my own vocabulary lists?",
    a: "Yes. Signed-in learners can upload custom CSV or TSV word banks cleanly in Study Uploads, practice private flashcards or dictation sets, and bookmark unknown words from any reading passage.",
  },
  {
    q: "How can I contribute words, study sheets, or code?",
    a: "Use the in-app Contribute tool or Support Us volunteer tracks to suggest academic packs, open bug reports, or contribute directly to the open frontend repository on GitHub.",
  },
];

export default function DecorativeFaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      aria-label="Frequently asked questions"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20"
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Decorative Intro Column */}
        <div className="lg:sticky lg:top-24 lg:col-span-5 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-plum/20 bg-plum/8 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em] text-plum">
            <HiSparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Questions &amp; Answers</span>
          </div>

          <h2 className="text-3xl font-black tracking-tight text-body-dark sm:text-4xl">
            Everything worth knowing before your first session.
          </h2>

          <p className="text-sm leading-relaxed text-muted-label sm:text-base">
            Designed to stay quiet, keyboard-friendly, and fast across desktop study rooms and
            mobile flashcards.
          </p>

          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="theme-card rounded-2xl p-3.5 text-center">
              <p className="font-mono text-lg font-black text-plum">2,000+</p>
              <p className="mt-0.5 text-xs text-muted-label">Academic words</p>
            </div>
            <div className="theme-card rounded-2xl p-3.5 text-center">
              <p className="font-mono text-lg font-black text-plum">29</p>
              <p className="mt-0.5 text-xs text-muted-label">Planned IELTS mocks</p>
            </div>
            <div className="theme-card rounded-2xl p-3.5 text-center">
              <p className="font-mono text-lg font-black text-plum">13</p>
              <p className="mt-0.5 text-xs text-muted-label">DET item types</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/workspace/contribute"
              className="imlaa-btn-primary min-h-11 gap-2 rounded-xl px-5 text-sm font-bold"
            >
              <span>Contribute</span>
              <HiArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="imlaa-btn-secondary min-h-11 rounded-xl px-5 text-sm font-bold"
            >
              View GitHub Repo
            </a>
          </div>
        </div>

        {/* Interactive Decorative Accordion */}
        <div className="space-y-3 lg:col-span-7">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`theme-card rounded-2xl border transition ${
                  isOpen ? "border-plum/35 shadow-md" : "border-plum/15"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                >
                  <span className="flex items-center gap-3 text-sm font-bold text-body-dark sm:text-base">
                    <span className="font-mono text-xs text-plum">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{item.q}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-plum/20 bg-plum/5 text-plum transition-transform duration-200 ${
                      isOpen ? "rotate-45 bg-plum text-white" : ""
                    }`}
                  >
                    <HiPlus className="h-4 w-4" />
                  </span>
                </button>
                {isOpen && (
                  <div className="border-t border-plum/10 px-5 pt-3 pb-5 text-sm leading-relaxed text-muted-label animate-tab-enter">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
