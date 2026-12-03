import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import {
  HiBugAnt,
  HiChatBubbleLeftRight,
  HiLightBulb,
  HiRocketLaunch,
  HiShieldCheck,
} from "react-icons/hi2";
import { useAuth } from "../context/AuthContext";
import {
  listMyTickets,
  listTicketMessageSummaries,
} from "../services/communityService";
import {
  buildUserTicketNotifications,
  readTicketSeenMap,
  writeTicketSeenMap,
} from "../features/community/ticketNotifications";
import CommunityRequests from "../features/community/CommunityRequests";
import CommunityShowcase from "../features/community/CommunityShowcase";
import UserTicketNotificationBell from "../features/community/UserTicketNotificationBell";

const COMMUNITY_TABS = [
  { id: "overview", label: "Releases & Roadmap", icon: HiRocketLaunch },
  { id: "board", label: "Support & Feature Board", icon: HiChatBubbleLeftRight },
  { id: "mine", label: "My Tickets & Messages", icon: HiShieldCheck },
];
const COMMUNITY_TAB_IDS = new Set(COMMUNITY_TABS.map(({ id }) => id));

export default function ContributePage() {
  const { user, isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [requestOpenSignal, setRequestOpenSignal] = useState(0);
  const [requestOpenType, setRequestOpenType] = useState("feature");

  const [myTickets, setMyTickets] = useState([]);
  const [loadingMyTickets, setLoadingMyTickets] = useState(false);
  const [myTicketsError, setMyTicketsError] = useState("");
  const [summariesByTicketId, setSummariesByTicketId] = useState({});
  const [seenMap, setSeenMap] = useState(() => readTicketSeenMap(user?.id));
  const [selectedMyTicketId, setSelectedMyTicketId] = useState(null);

  const requestedTab = searchParams.get("tab");
  const activeTab = COMMUNITY_TAB_IDS.has(requestedTab)
    ? requestedTab
    : searchParams.has("compose")
      ? "board"
      : "overview";

  useEffect(() => {
    setSeenMap(readTicketSeenMap(user?.id));
  }, [user?.id]);

  const refreshMyTicketsAndMessages = useCallback(async () => {
    if (!user?.id) {
      setMyTickets([]);
      setSummariesByTicketId({});
      setLoadingMyTickets(false);
      return;
    }
    setLoadingMyTickets(true);
    setMyTicketsError("");
    try {
      const tickets = await listMyTickets();
      setMyTickets(tickets);
      setSelectedMyTicketId((prev) =>
        prev && tickets.some((t) => t.id === prev)
          ? prev
          : tickets[0]?.id || null,
      );
      if (tickets.length > 0) {
        const summaries = await listTicketMessageSummaries(
          tickets.map((t) => t.id),
        );
        setSummariesByTicketId(summaries);
      } else {
        setSummariesByTicketId({});
      }
    } catch (err) {
      console.error("Could not load user tickets/messages:", err);
      setMyTickets([]);
      setMyTicketsError("Your ticket history is temporarily unavailable.");
    } finally {
      setLoadingMyTickets(false);
    }
  }, [user?.id]);

  useEffect(() => {
    refreshMyTicketsAndMessages();
    const handleFocus = () => refreshMyTicketsAndMessages();
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [refreshMyTicketsAndMessages]);

  const notifications = useMemo(
    () => buildUserTicketNotifications(myTickets, summariesByTicketId, seenMap),
    [myTickets, summariesByTicketId, seenMap],
  );

  const unreadByTicketId = useMemo(() => {
    const unread = {};
    for (const item of notifications) {
      if (item.unread) unread[item.ticketId] = true;
    }
    return unread;
  }, [notifications]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => item.unread).length,
    [notifications],
  );

  const userId = user?.id;

  const markTicketSeenNow = useCallback(
    (ticketId) => {
      if (!userId || !ticketId) return;
      const nowIso = new Date().toISOString();
      setSeenMap((prev) => {
        const next = { ...prev, [ticketId]: nowIso };
        writeTicketSeenMap(userId, next);
        return next;
      });
    },
    [userId],
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!userId) return;
    const nowIso = new Date().toISOString();
    setSeenMap((prev) => {
      const next = { ...prev };
      for (const item of notifications) {
        next[item.ticketId] = nowIso;
      }
      writeTicketSeenMap(userId, next);
      return next;
    });
  }, [notifications, userId]);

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

  const handleSelectNotification = (notification) => {
    setRequestOpenSignal(0);
    setSelectedMyTicketId(notification.ticketId);
    markTicketSeenNow(notification.ticketId);
    selectTab("mine");
  };

  const handleSelectMyTicket = (ticketId) => {
    setSelectedMyTicketId(ticketId);
    markTicketSeenNow(ticketId);
  };

  const handleMessageSent = (ticketId, sentItem) => {
    markTicketSeenNow(ticketId);
    if (!sentItem) return;
    setSummariesByTicketId((prev) => ({
      ...prev,
      [ticketId]: {
        ticket_id: ticketId,
        last_body: String(sentItem.body || "").slice(0, 240),
        last_sender_role: sentItem.sender_role || "reporter",
        last_created_at: sentItem.created_at || new Date().toISOString(),
        last_is_mine: true,
        message_count: (prev[ticketId]?.message_count || 0) + 1,
      },
    }));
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
    <div className="w-full max-w-7xl mx-auto space-y-4 pb-8">
      {/* Compact Single Command Header */}
      <header className="theme-card rounded-2xl border border-plum/15 px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center rounded-full bg-plum/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-plum">
            Support &amp; Releases
          </span>
          <h1 className="text-lg sm:text-xl font-black tracking-tight text-body-dark truncate">
            SpellyCraft Product Desk
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isAuthenticated && (
            <UserTicketNotificationBell
              notifications={notifications}
              onSelectNotification={handleSelectNotification}
              onMarkAllRead={markAllNotificationsRead}
            />
          )}
          <button
            type="button"
            onClick={() => openRequestForm("feature")}
            className="imlaa-btn-primary inline-flex min-h-11 items-center justify-center gap-1.5 px-3.5 text-xs sm:text-sm font-bold"
          >
            <HiLightBulb className="h-4 w-4" aria-hidden="true" />
            <span>Suggest Feature</span>
          </button>
          <button
            type="button"
            onClick={() => openRequestForm("bug")}
            className="imlaa-btn-secondary inline-flex min-h-11 items-center justify-center gap-1.5 px-3.5 text-xs sm:text-sm font-bold"
          >
            <HiBugAnt className="h-4 w-4" aria-hidden="true" />
            <span>Support Ticket</span>
          </button>
        </div>
      </header>

      <section aria-label="Community sections" className="space-y-4">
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
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-2xl border px-3.5 text-xs sm:text-sm font-bold transition-all cursor-pointer active:scale-95 ${
                  selected
                    ? "border-plum bg-plum text-white shadow-sm"
                    : "theme-card-soft text-muted-label hover:border-plum/40 hover:text-body-dark"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
                {id === "mine" && unreadCount > 0 && (
                  <span
                    className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                      selected
                        ? "bg-[#f8f5f6] text-[#171316]"
                        : "bg-rose-600 text-white"
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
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
              onTicketCreated={refreshMyTicketsAndMessages}
            />
          )}
          {activeTab === "mine" && (
            <CommunityRequests
              view="mine"
              openRequestSignal={requestOpenSignal}
              openRequestType={requestOpenType}
              myTicketsProp={myTickets}
              myLoadingProp={loadingMyTickets}
              myErrorProp={myTicketsError}
              summariesByTicketId={summariesByTicketId}
              unreadByTicketId={unreadByTicketId}
              selectedMyTicketId={selectedMyTicketId}
              onSelectMyTicket={handleSelectMyTicket}
              onTicketCreated={refreshMyTicketsAndMessages}
              onMessageSent={handleMessageSent}
            />
          )}
        </div>
      </section>
    </div>
  );
}
