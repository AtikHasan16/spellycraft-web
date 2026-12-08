import { Link } from "react-router";
import { HiArrowTopRightOnSquare } from "react-icons/hi2";
import MinimalFooter from "../components/MinimalFooter";
import ResourceDirectory from "../components/resources/ResourceDirectory";
import PublicNavbar from "../components/PublicNavbar";
import { CURATED_STUDY_RESOURCES } from "../data/externalResourcesData";

export default function ResourcesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-body-dark">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-10 sm:px-6 sm:py-14">
        <section className="theme-hero rounded-3xl border border-plum/15 p-6 sm:p-10">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-plum">
            Free English Study Library
          </p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-body-dark sm:text-5xl">
            Orthography, Reading &amp; Pronunciation Toolkit
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-label sm:text-lg">
            Free, indexable study materials, audio-linked printables, and academic
            vocabulary lists curated for deliberate language mastery.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="theme-badge rounded-full px-4 py-2 text-sm font-semibold shadow-sm">
              Academic vocabulary
            </span>
            <span className="theme-badge rounded-full px-4 py-2 text-sm font-semibold shadow-sm">
              English spelling and listening practice
            </span>
            <span className="theme-badge rounded-full px-4 py-2 text-sm font-semibold shadow-sm">
              Lexical mastery workspace
            </span>
          </div>
        </section>

        <section aria-label="Public study resources" className="space-y-5">
          <div>
            <h2 className="text-2xl font-black text-body-dark">Explore free resources</h2>
            <p className="mt-1 text-muted-label">
              Preview opens the shared document in Google Drive in a new tab.
            </p>
          </div>
          <ResourceDirectory visibility="public" />
        </section>

        <section aria-label="Official exam portals and references" className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-plum">
              Official Exam Bodies &amp; Dictionaries
            </p>
            <h2 className="mt-1 text-2xl font-black text-body-dark">
              Trusted external prep portals &amp; lexicons
            </h2>
            <p className="mt-1 text-muted-label">
              Bookmark official IELTS and Duolingo hubs alongside high-signal academic references.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CURATED_STUDY_RESOURCES.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group theme-card flex flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-plum/40 hover:shadow-md min-h-11"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-plum/10 px-2.5 py-0.5 text-xs font-bold text-plum">
                      {item.tag}
                    </span>
                    <HiArrowTopRightOnSquare
                      className="h-4 w-4 shrink-0 text-muted-label transition group-hover:text-plum"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="text-base font-bold text-body-dark group-hover:text-plum">
                    {item.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-label">{item.description}</p>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className="grid gap-5 rounded-2xl border border-plum/15 bg-plum/5 p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-plum">
              More free materials for members
            </p>
            <h2 className="mt-2 text-2xl font-black text-body-dark">
              Sign in to browse the private resource collection.
            </h2>
            <p className="mt-2 leading-relaxed text-muted-label">
              All available SpellyCraft study resources are free. Sign-in simply
              unlocks additional member resources and learning tools.
            </p>
          </div>
          <Link
            to="/workspace/resources"
            className="imlaa-btn-primary inline-flex min-h-12 items-center justify-center px-5 font-bold"
          >
            Browse member resources
          </Link>
        </section>
      </main>
      <MinimalFooter />
    </div>
  );
}
