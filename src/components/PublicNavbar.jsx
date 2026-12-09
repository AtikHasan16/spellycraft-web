import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { HiBars3, HiOutlineUserCircle, HiXMark } from "react-icons/hi2";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";
import PublicFeaturesDrawer from "./PublicFeaturesDrawer";
import ThemeSwitcher from "./ThemeSwitcher";

const links = [
  { to: "/", label: "Home" },
  { to: "/dictionary", label: "Dictionary" },
  { to: "/ielts", label: "IELTS" },
  { to: "/det", label: "DET" },
  { to: "/about", label: "About" },
  { to: "/resources", label: "Resources" },
  { to: "/pricing", label: "Pricing" },
  { to: "/contact", label: "Contact" },
  { to: "/support-us", label: "Support Us" },
];

function MatrixGridIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className={className}>
      {[3, 9, 15].map((cx) =>
        [3, 9, 15].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.55" />),
      )}
    </svg>
  );
}

export default function PublicNavbar({ flush = false }) {
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [featuresDrawerOpen, setFeaturesDrawerOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);
  const { isAuthenticated, loading, logout } = useAuth();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;

      if (currentY < 40) {
        setVisible(true);
        lastScrollY.current = currentY;
      } else if (Math.abs(delta) >= 4) {
        setVisible(delta < 0);
        lastScrollY.current = currentY;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isRouteActive = (to) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  const accountActions = isAuthenticated ? (
    <>
      <Link
        to="/workspace/flashcard"
        className="imlaa-btn-primary min-h-11 rounded-xl px-5 text-sm font-bold shadow-sm transition-transform duration-150 hover:-translate-y-0.5"
      >
        Workspace
      </Link>
      <details className="dropdown dropdown-end relative">
        <summary
          aria-label="Profile menu"
          className="inline-flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded-full border border-plum/20 text-plum transition hover:bg-plum/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
        >
          <HiOutlineUserCircle aria-hidden="true" className="h-6 w-6" />
        </summary>
        <div className="absolute right-0 z-50 mt-2 w-48 rounded-xl theme-floating-panel p-2 shadow-lg">
          <Link
            to="/workspace/profile"
            className="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-plum/5"
          >
            Profile
          </Link>
          <Link
            to="/workspace/flashcard"
            className="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-plum/5"
          >
            Flashcards
          </Link>
          <Link
            to="/workspace/spelling"
            className="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-plum/5"
          >
            Spelling
          </Link>
          <Link
            to="/workspace/grammar"
            className="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-plum/5"
          >
            Grammar
          </Link>
          <button
            type="button"
            onClick={() => logout()}
            className="min-h-11 w-full rounded-lg px-3 text-left text-sm text-rose-700 hover:bg-rose-50 cursor-pointer"
          >
            Log out
          </button>
        </div>
      </details>
    </>
  ) : loading ? null : (
    <>
      <Link
        to="/login"
        className="imlaa-btn-secondary min-h-11 rounded-xl px-4 text-sm font-semibold whitespace-nowrap transition-transform duration-150 hover:-translate-y-0.5"
      >
        Sign in
      </Link>
      <Link
        to="/register"
        className="imlaa-btn-primary min-h-11 rounded-xl px-4 text-sm font-bold whitespace-nowrap shadow-sm transition-transform duration-150 hover:-translate-y-0.5"
      >
        Create account
      </Link>
    </>
  );

  const featuresTriggerButton = (
    <button
      type="button"
      onClick={() => {
        setMobileMenuOpen(false);
        setFeaturesDrawerOpen(true);
      }}
      aria-label="Open latest features drawer"
      aria-expanded={featuresDrawerOpen}
      title="Latest features & updates"
      className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-plum/20 bg-[var(--surface-1)]/55 text-body-dark transition-all duration-150 hover:-translate-y-0.5 hover:border-plum/45 hover:bg-plum/10 hover:text-plum cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
    >
      <MatrixGridIcon className="h-5 w-5" />
      <span
        aria-hidden="true"
        className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-plum animate-pulse"
      />
    </button>
  );

  return (
    <>
      <header
        className={`fixed left-1/2 top-3 z-40 w-full max-w-[1380px] -translate-x-1/2 px-4 transition-transform duration-300 sm:px-6 ${
          visible ? "translate-y-0" : "translate-y-[-150%]"
        }`}
      >
        <div className="relative rounded-2xl border theme-navbar shadow-lg backdrop-blur-2xl backdrop-saturate-150">
          {/* Decorative Curved Ribbon Divider (clipped to rounded header frame) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
          >
            <svg
              viewBox="0 0 240 80"
              preserveAspectRatio="none"
              className="hidden sm:block absolute left-32 top-0 h-full w-48 opacity-85"
            >
              <defs>
                <linearGradient id="public-nav-wave" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity="0.34" />
                  <stop offset="55%" stopColor="var(--brand-button)" stopOpacity="0.20" />
                  <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity="0.06" />
                </linearGradient>
              </defs>
              <path
                d="M18,80 C76,78 96,4 166,0 L214,0 C142,4 126,78 66,80 Z"
                fill="url(#public-nav-wave)"
              />
            </svg>
          </div>

          <div className="relative z-10 flex min-h-18 items-center justify-between gap-2 px-4 sm:px-5">
            <Logo tagline="Spelling · IELTS · DET" />

            {/* Inset Pill Track Navigation */}
            <nav
              aria-label="Main navigation"
              className="hidden xl:flex min-w-0 shrink items-center gap-0.5 rounded-full border border-plum/15 bg-plum/5 px-2 py-1 shadow-2xs"
            >
              {links.map(({ to, label }) => {
                const active = isRouteActive(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    aria-current={active ? "page" : undefined}
                    className={`relative inline-flex min-h-10 items-center rounded-full px-2 text-sm whitespace-nowrap transition-all duration-200 hover:-translate-y-0.5 hover:bg-plum/10 hover:text-plum after:pointer-events-none after:absolute after:bottom-1 after:left-1/2 after:h-0.5 after:w-5 after:-translate-x-1/2 after:rounded-full after:bg-plum after:transition-transform after:duration-200 ${
                      active
                        ? "font-semibold text-plum after:scale-x-100"
                        : "font-medium text-body-dark after:scale-x-0 hover:after:scale-x-100"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden shrink-0 items-center gap-2 xl:flex">
              <ThemeSwitcher placement="navbar" />
              {accountActions}
              {featuresTriggerButton}
            </div>

            <div className="flex items-center gap-2 xl:hidden">
              {featuresTriggerButton}
              <ThemeSwitcher placement="navbar" />
              <button
                type="button"
                aria-label={
                  mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
                }
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((open) => !open)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-plum/20 text-plum cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <HiXMark aria-hidden="true" className="h-5 w-5" />
                ) : (
                  <HiBars3 aria-hidden="true" className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="relative z-10 border-t border-plum/10 px-4 pb-4 pt-2 xl:hidden">
              <nav aria-label="Mobile main navigation" className="flex flex-col">
                {links.map(({ to, label }) => {
                  const active = isRouteActive(to);
                  return (
                    <Link
                      key={to}
                      to={to}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`inline-flex min-h-11 items-center rounded-xl px-3 text-base whitespace-nowrap transition hover:bg-plum/8 hover:text-plum ${
                        active ? "bg-plum/10 font-semibold text-plum" : "font-medium text-body-dark"
                      }`}
                    >
                      {label}
                    </Link>
                  );
                })}
              </nav>
              <div className="flex flex-wrap items-center gap-2 pt-3">{accountActions}</div>
            </div>
          )}
        </div>
      </header>
      {!flush && <div aria-hidden="true" className="h-21 shrink-0" />}

      <PublicFeaturesDrawer
        open={featuresDrawerOpen}
        onClose={() => setFeaturesDrawerOpen(false)}
      />
    </>
  );
}
