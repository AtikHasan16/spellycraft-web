import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  HiArrowDownTray,
  HiArrowRight,
  HiArrowTopRightOnSquare,
  HiHeart,
  HiSparkles,
} from "react-icons/hi2";
import Logo from "./Logo";
import { GITHUB_REPO_URL, OFFICIAL_EXAM_LINKS } from "../data/externalResourcesData";

const PLATFORM_LINKS = [
  { to: "/workspace/spelling", label: "Spelling Dictation" },
  { to: "/workspace/flashcard", label: "Flip Flashcards" },
  { to: "/workspace/skills", label: "Skills Lab" },
  { to: "/workspace/grammar", label: "Grammar Drills" },
  { to: "/ielts", label: "IELTS Mock Studio" },
  { to: "/det", label: "DET Mock Studio" },
];

const RESOURCE_LINKS = [
  { to: "/resources", label: "Study Resource Library" },
  { to: "/dictionary", label: "Public IPA Dictionary" },
  { to: "/workspace/saved", label: "Saved Word Bank" },
  { to: "/ielts-workspace", label: "IELTS Workspace" },
  { to: "/det-workspace", label: "DET Workspace" },
];

const COMPANY_LINKS = [
  { to: "/about", label: "About SpellyCraft" },
  { to: "/pricing", label: "Pricing & Philosophy" },
  { to: "/workspace/community", label: "Community Desk" },
  { to: "/contact", label: "Contact" },
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms of Service" },
];

const COMPACT_LINKS = [
  { to: "/ielts", label: "IELTS Mock" },
  { to: "/det", label: "DET Mock" },
  { to: "/resources", label: "Resources" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
  { to: "/support-us", label: "Support" },
  { to: "/terms", label: "Terms" },
  { to: "/privacy", label: "Privacy" },
];

function GithubMark({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

function InstallAppButton({ darkSurface = false }) {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    const onBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const onAppInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };
    const standalone = window.matchMedia("(display-mode: standalone)");
    const onDisplayModeChange = () => setInstalled(standalone.matches);

    setInstalled(standalone.matches || window.navigator.standalone === true);
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);
    standalone.addEventListener?.("change", onDisplayModeChange);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
      standalone.removeEventListener?.("change", onDisplayModeChange);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) {
      setShowInstructions(true);
      return;
    }

    try {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === "dismissed") setShowInstructions(true);
    } catch {
      setShowInstructions(true);
    } finally {
      setInstallPrompt(null);
    }
  };

  if (installed) return null;

  const isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const instructions = isAppleMobile
    ? "In Safari, tap Share, then Add to Home Screen."
    : "Use your browser menu and choose Install app or Add to Home screen.";

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleInstall}
        className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-xs sm:text-sm font-semibold transition cursor-pointer ${
          darkSurface
            ? "border-white/20 bg-white/10 text-white hover:bg-white/15"
            : "border-plum/25 bg-white text-plum shadow-sm hover:bg-plum/5"
        }`}
      >
        <HiArrowDownTray aria-hidden="true" className="h-4 w-4" />
        <span>Install app</span>
      </button>
      {showInstructions && (
        <p
          role="status"
          className={`max-w-xs text-xs ${darkSurface ? "text-white/75" : "text-muted-label"}`}
        >
          {instructions}
        </p>
      )}
    </div>
  );
}

export default function MinimalFooter({ compact = false }) {
  const footerRef = useRef(null);
  const [wordmarkShift, setWordmarkShift] = useState(0);

  useEffect(() => {
    if (compact) return undefined;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReducedMotion) return undefined;

    let frameId = null;
    const updateShift = () => {
      frameId = null;
      const node = footerRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height * 0.45)));
      setWordmarkShift(Math.round((progress - 0.5) * 48));
    };

    const onScroll = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateShift);
      }
    };

    updateShift();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, [compact]);

  if (compact) {
    return (
      <footer className="mt-auto w-full border-t border-plum/15 py-4 text-muted-label">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <Logo />
          <nav
            aria-label="Workspace footer navigation"
            className="flex flex-wrap items-center justify-center gap-x-1 sm:justify-end"
          >
            {COMPACT_LINKS.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className="inline-flex min-h-11 items-center rounded px-2 text-xs text-muted-label transition hover:text-plum hover:underline"
              >
                {label}
              </Link>
            ))}
          </nav>
          <InstallAppButton />
        </div>
      </footer>
    );
  }

  return (
    <footer
      ref={footerRef}
      className="relative mt-auto w-full overflow-hidden border-t border-[var(--brand-border)] text-white"
      style={{
        background: "var(--surface-footer)",
      }}
    >
      {/* Theme-tinted top aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 opacity-75"
        style={{
          background: "var(--surface-footer-aura)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6 lg:pt-16">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left Column: Open Source, Contribute & Official GitHub Card */}
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-3">
              <div
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-semibold tracking-wider uppercase"
                style={{ color: "var(--footer-accent)" }}
              >
                <HiSparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open English Learning Studio</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight text-white">
                Built with learners, for sharper recall &amp; exam readiness.
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-white/75">
                Help expand academic word banks, report audio fixes, or inspect the open
                frontend repository on GitHub.
              </p>
            </div>

            {/* Action Buttons: Contribute + Support */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/workspace/contribute"
                className="imlaa-btn-primary min-h-11 gap-2 rounded-xl px-4 text-sm font-bold shadow-md"
              >
                <span>Contribute</span>
                <HiArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/support-us"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/8 px-4 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                <HiHeart
                  className="h-4 w-4 shrink-0"
                  style={{ color: "var(--footer-accent)" }}
                  aria-hidden="true"
                />
                <span>Support Us</span>
              </Link>
            </div>

            {/* Decorated GitHub Link + PWA Install */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-11 items-center gap-3 rounded-xl border border-white/20 bg-gradient-to-r from-white/12 to-white/5 px-4 py-2 text-sm transition hover:border-white/40 hover:from-white/18"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f8f5f6] text-[#140b0e] shadow-xs">
                  <GithubMark className="h-5 w-5" />
                </span>
                <span className="text-left">
                  <span className="block text-xs font-bold text-white">
                    Open on GitHub
                  </span>
                  <span className="block font-mono text-xs text-white/70">
                    AtikHasan16/spellycraft-web
                  </span>
                </span>
                <HiArrowTopRightOnSquare
                  className="ml-1 h-4 w-4 text-white/65 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                  aria-hidden="true"
                />
              </a>

              <InstallAppButton darkSurface />
            </div>
          </div>

          {/* Right Columns: Platform, Official Resources, Company & Policies */}
          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7"
          >
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white/55">
                Platform
              </h3>
              <ul className="space-y-1">
                {PLATFORM_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex min-h-11 items-center text-sm text-white/80 transition hover:text-white hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white/55">
                Resources &amp; Official
              </h3>
              <ul className="space-y-1">
                {RESOURCE_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex min-h-11 items-center text-sm text-white/80 transition hover:text-white hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                {OFFICIAL_EXAM_LINKS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm transition hover:text-white hover:underline"
                      style={{ color: "var(--footer-accent)" }}
                    >
                      <span>{item.name}</span>
                      <HiArrowTopRightOnSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 col-span-2 sm:col-span-1">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white/55">
                About &amp; Policies
              </h3>
              <ul className="space-y-1">
                {COMPANY_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex min-h-11 items-center text-sm text-white/80 transition hover:text-white hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        {/* Legal & Attribution Bar */}
        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col gap-3 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} SpellyCraft. All rights reserved. · Speech by
            Microsoft Edge TTS · AI by Google Gemini and NVIDIA NIM
          </p>
          <div className="flex items-center gap-5 shrink-0">
            <Link to="/terms" className="min-h-11 inline-flex items-center hover:text-white transition">
              Terms of Service
            </Link>
            <Link to="/privacy" className="min-h-11 inline-flex items-center hover:text-white transition">
              Privacy Policy
            </Link>
          </div>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-white/45">
          Disclaimer: IELTS® is a registered trademark of British Council, IDP: IELTS Australia,
          and Cambridge Assessment English. This platform is not affiliated with, approved by, or
          endorsed by the trademark owners.
        </p>
      </div>

      {/* Bottom Scroll-Responsive Faded Brand Wordmark */}
      <div
        aria-hidden="true"
        className="relative overflow-hidden border-t border-white/10 pt-2 pb-1 select-none pointer-events-none"
      >
        <p
          className="font-logo text-center uppercase whitespace-nowrap leading-[0.86] tracking-[0.04em] bg-gradient-to-b from-white/22 via-white/8 to-transparent bg-clip-text text-transparent transition-transform duration-150 ease-out"
          style={{
            fontSize: "clamp(3.6rem, 15.2vw, 13rem)",
            transform: `translate3d(${wordmarkShift}px, 0, 0)`,
          }}
        >
          spellycraft
        </p>
      </div>
    </footer>
  );
}
