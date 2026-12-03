import { useState } from "react";
import { useSearchParams } from "react-router";
import {
  HiBugAnt,
  HiChatBubbleLeftRight,
  HiLightBulb,
  HiRocketLaunch,
  HiShieldCheck,
} from "react-icons/hi2";
import CommunityRequests from "../features/community/CommunityRequests";
import CommunityShowcase from "../features/community/CommunityShowcase";

const COMMUNITY_TABS = [
  { id: "overview", label: "Releases & Roadmap", icon: HiRocketLaunch },
  { id: "board", label: "Support & Feature Board", icon: HiChatBubbleLeftRight },
  { id: "mine", label: "My Tickets & Encrypted Chat", icon: HiShieldCheck },
];
const COMMUNITY_TAB_IDS = new Set(COMMUNITY_TABS.map(({ id }) => id));

export default function ContributePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [requestOpenSignal, setRequestOpenSignal] = useState(0);
  const [requestOpenType, setRequestOpenType] = useState("feature");
  const requestedTab = searchParams.get("tab");
  const activeTab = COMMUNITY_TAB_IDS.has(requestedTab)
    ? requestedTab
    : searchParams.has("compose")
      ? "board"
      : "overview";

  const selectTab = (tab) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", tab);
    next.delete("hire");
    setSearchParams(next, { replace: true });
  };

  const handleTabClick = (tab) => {
    setRequestOpenSignal(0);
    selectTab(tab);
  };

  const openRequestForm = (requestType) => {
    setRequestOpenType(requestType);
    selectTab("board");
    setRequestOpenSignal((signal) => signal + 1);
  };

  const handleTabKeyDown = (event, currentIndex) => {
    let nextIndex;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % COMMUNITY_TABS.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + COMMUNITY_TABS.length) % COMMUNITY_TABS.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = COMMUNITY_TABS.length - 1;
    else return;

    event.preventDefault();
    const nextTab = COMMUNITY_TABS[nextIndex];
    handleTabClick(nextTab.id);
    document.getElementById(`community-tab-${nextTab.id}`)?.focus();
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 pb-12">
      <header className="theme-card rounded-3xl p-5 sm:p-7 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-plum">
            SpellyCraft Product Hub &amp; Support
          </p>
          <h1 className="text-2xl font-black tracking-tight text-body-dark sm:text-3xl">
            Releases, Roadmap &amp; Encrypted Ticket Support
          </h1>
          <p className="text-sm text-muted-label max-w-2xl">
            Track shipped git improvements, preview upcoming builds, or open a support
            ticket with private AES-256 Vault encrypted messaging to Admin.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => openRequestForm("feature")}
            className="imlaa-btn-primary inline-flex min-h-11 items-center justify-center gap-2 px-4 text-xs sm:text-sm font-bold"
          >
            <HiLightBulb className="h-4 w-4" aria-hidden="true" />
            <span>Suggest Feature</span>
          </button>
          <button
            type="button"
            onClick={() => openRequestForm("bug")}
            className="imlaa-btn-secondary inline-flex min-h-11 items-center justify-center gap-2 px-4 text-xs sm:text-sm font-bold"
          >
            <HiBugAnt className="h-4 w-4" aria-hidden="true" />
            <span>Open Support Ticket</span>
          </button>
        </div>
      </header>

      <section aria-label="Community sections" className="space-y-5">
        <div
          role="tablist"
          aria-label="Product hub sections"
          className="flex flex-wrap gap-2"
        >
          {COMMUNITY_TABS.map(({ id, label, icon: Icon }, index) => {
            const selected = activeTab === id;
            return (
              <button
                key={id}
                id={`community-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`community-panel-${id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => handleTabClick(id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-2xl border px-4 text-xs sm:text-sm font-bold transition-all cursor-pointer active:scale-95 ${
                  selected
                    ? "border-plum bg-plum text-white shadow-sm"
                    : "theme-card-soft text-muted-label hover:border-plum/40 hover:text-body-dark"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div
          key={activeTab}
          id={`community-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`community-tab-${activeTab}`}
          tabIndex={0}
          className="animate-tab-enter"
        >
          {activeTab === "overview" && (
            <CommunityShowcase
              onSuggestFeature={() => openRequestForm("feature")}
              onReportIssue={() => openRequestForm("bug")}
            />
          )}
          {activeTab === "board" && (
            <CommunityRequests
              view="board"
              openRequestSignal={requestOpenSignal}
              openRequestType={requestOpenType}
            />
          )}
          {activeTab === "mine" && <CommunityRequests view="mine" />}
        </div>
      </section>
    </div>
  );
}
