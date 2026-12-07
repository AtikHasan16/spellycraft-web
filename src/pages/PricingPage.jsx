import { Helmet } from "react-helmet-async";
import { HiCheckCircle } from "react-icons/hi2";
import { Link } from "react-router";
import MinimalFooter from "../components/MinimalFooter";
import PublicNavbar from "../components/PublicNavbar";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    unit: "forever",
    tagline: "Everything you need to practise every day.",
    features: [
      "2,000+ academic vocabulary words",
      "Flashcards, spelling & grammar",
      "3-Pass reading and Skills Lab",
      "Neural audio pronunciation",
      "Progress saved to your account",
    ],
    cta: "Start learning",
    to: "/workspace/dashboard",
  },
  {
    name: "Supporter",
    price: "Any",
    unit: "amount",
    tagline: "Keep SpellyCraft free for every learner.",
    featured: true,
    features: [
      "Everything in Free",
      "Keeps neural audio and servers online",
      "Funds new IELTS content",
      "No ads, no locked lessons",
      "Voluntary — never unlocks extra features",
    ],
    cta: "Support us",
    to: "/support-us",
  },
  {
    name: "Volunteer",
    price: "Your",
    unit: "time",
    tagline: "Help build lessons, code, and the roadmap.",
    features: [
      "Everything in Free",
      "Contribute vocabulary or grammar content",
      "Lend development or teaching skills",
      "Shape the next version of SpellyCraft",
    ],
    cta: "Work with us",
    to: "/support-us?tab=volunteer",
  },
];

export default function PricingPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-white text-body-dark">
      <Helmet>
        <title>Free Pricing | SpellyCraft</title>
        <meta
          name="description"
          content="SpellyCraft is free to use. Choose the free plan, support the platform, or volunteer to help build it."
        />
      </Helmet>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-24 h-80 w-80 rounded-[5rem] bg-plum/5"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-52 h-96 w-96 rounded-[6rem] bg-plum/5"
      />

      <PublicNavbar />

      <main className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-plum">
            Simple pricing
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">
            Choose your plan
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-label sm:text-base">
            Every learning tool is free. Supporting or volunteering is optional and
            never unlocks extra lessons.
          </p>
        </div>

        <section
          aria-label="SpellyCraft plans"
          className="mt-10 grid w-full gap-5 sm:mt-12 sm:grid-cols-3 sm:items-center"
        >
          {PLANS.map((plan) => (
            <article
              key={plan.name}
              className={`flex flex-col rounded-2xl border p-5 text-center sm:p-6 ${
                plan.featured
                  ? "border-plum bg-plum text-white shadow-xl sm:-my-2 sm:py-8"
                  : "theme-card border-plum/20"
              }`}
            >
              <span
                className={`mx-auto inline-flex rounded-lg border px-3 py-1 text-sm font-[500] ${
                  plan.featured ? "border-white/30 text-white" : "border-plum/30 text-plum"
                }`}
              >
                {plan.name}
              </span>

              <div className="mt-3 flex items-baseline justify-center gap-1">
                <span className="text-4xl font-black tracking-tight sm:text-5xl">
                  {plan.price}
                </span>
                <span
                  className={`text-xs font-medium ${
                    plan.featured ? "text-white/70" : "text-muted-label"
                  }`}
                >
                  / {plan.unit}
                </span>
              </div>

              <p
                className={`mt-2 min-h-10 text-xs leading-relaxed ${
                  plan.featured ? "text-white/75" : "text-muted-label"
                }`}
              >
                {plan.tagline}
              </p>

              <ul
                className={`mt-5 flex-1 space-y-2.5 border-t pt-5 text-left text-sm ${
                  plan.featured ? "border-white/15" : "border-plum/10"
                }`}
              >
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <HiCheckCircle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        plan.featured ? "text-emerald-300" : "text-emerald-600"
                      }`}
                      aria-hidden="true"
                    />
                    <span className={plan.featured ? "text-white/90" : "text-body-dark"}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                to={plan.to}
                className={`mt-6 inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-[500] transition ${
                  plan.featured
                    ? "bg-white text-plum hover:bg-white/90"
                    : "imlaa-btn-secondary"
                }`}
              >
                {plan.cta}
              </Link>
            </article>
          ))}
        </section>

        <p className="mt-8 text-center text-sm text-muted-label">
          Questions about using SpellyCraft with a class?{" "}
          <Link to="/contact" className="font-semibold text-plum underline">
            Contact us
          </Link>
          .
        </p>
      </main>

      <MinimalFooter />
    </div>
  );
}
