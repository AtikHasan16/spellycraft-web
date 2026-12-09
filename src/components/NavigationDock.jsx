import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import {
  HiAcademicCap,
  HiArrowLeft,
  HiArrowRightOnRectangle,
  HiBars3,
  HiBolt,
  HiBookmark,
  HiBookOpen,
  HiChartBar,
  HiCheckBadge,
  HiChevronDown,
  HiChevronLeft,
  HiChevronRight,
  HiChevronUp,
  HiCloudArrowUp,
  HiFolder,
  HiMagnifyingGlass,
  HiMicrophone,
  HiPencilSquare,
  HiSparkles,
  HiSpeakerWave,
  HiSquares2X2,
  HiTrophy,
  HiUserGroup,
  HiXMark,
} from "react-icons/hi2";
import { MdAdminPanelSettings, MdMonitorHeart } from "react-icons/md";
import logo from "../assets/logo.png";
import { useAuth } from "../context/AuthContext";
import { MOCK_EXAMS } from "../data/mockShowcaseData";
import { getAvatarColor, getInitials } from "../utils/avatarColors";
import { showConfirmModal } from "../utils/sweetalert";
import QuickDictionaryLookup from "./QuickDictionaryLookup";
import ThemeSwitcher from "./ThemeSwitcher";

const EXAM_ICON_MAP = {
  overview: HiSquares2X2,
  full: HiAcademicCap,
  listening: HiSpeakerWave,
  reading: HiBookOpen,
  writing: HiPencilSquare,
  speaking: HiMicrophone,
  types: HiBolt,
  progress: HiChartBar,
  board: HiTrophy,
};

const MOBILE_CORE_TABS = [
  { to: "/workspace/dashboard", label: "Home", icon: HiSquares2X2 },
  { to: "/workspace/flashcard", label: "Cards", icon: HiBookOpen },
  { to: "/workspace/grammar", label: "Grammar", icon: HiAcademicCap },
  { to: "/workspace/skills", label: "Skills", icon: HiBolt },
  { to: "/workspace/saved-words", label: "Saved", icon: HiBookmark },
];

export default function NavigationDock({ collapsed = false, onToggleCollapse } = {}) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const searchInputRef = useRef(null);
  const navScrollerRef = useRef(null);
  const navContentRef = useRef(null);

  const [query, setQuery] = useState("");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [navScroll, setNavScroll] = useState({ up: false, down: false });
  const [openGroups, setOpenGroups] = useState({
    practice: true,
    exams: true,
    skills: false,
    library: false,
    admin: false,
    "ielts-overview": true,
    "ielts-mocks": true,
    "ielts-drills": false,
    "det-overview": true,
    "det-practice": true,
    "det-types": false,
  });

  const activeExamMode = location.pathname.startsWith("/ielts-workspace")
    ? "ielts"
    : location.pathname.startsWith("/det-workspace")
      ? "det"
      : null;

  useEffect(() => {
    setMobileDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileDrawerOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMobileDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileDrawerOpen]);

  const handleLogout = async () => {
    setMobileDrawerOpen(false);
    const res = await showConfirmModal({
      title: "Exit Workspace?",
      text: "Are you sure you want to log out and close your active study session?",
      confirmButtonText: "Exit Workspace",
      cancelButtonText: "Stay",
      isDanger: false,
      icon: "question",
    });

    if (res.isConfirmed) {
      logout();
      navigate("/", { replace: true });
    }
  };

  const navGroups = useMemo(() => {
    if (activeExamMode && MOCK_EXAMS[activeExamMode]) {
      return MOCK_EXAMS[activeExamMode].navGroups.map((group) => ({
        ...group,
        items: group.items.map((item) => ({
          ...item,
          icon: EXAM_ICON_MAP[item.iconKey] || HiAcademicCap,
        })),
      }));
    }

    return [
      {
        id: "practice",
        label: "Practice",
        items: [
          { to: "/workspace/dashboard", label: "Dashboard", icon: HiSquares2X2 },
          { to: "/workspace/flashcard", label: "Flashcards", icon: HiBookOpen },
          { to: "/workspace/spelling", label: "Spelling", icon: HiPencilSquare },
          { to: "/workspace/grammar", label: "Grammar", icon: HiAcademicCap },
        ],
      },
      {
        id: "exams",
        label: "Mock Exams",
        items: [
          { to: "/ielts-workspace/dashboard", label: "IELTS Workspace", icon: HiAcademicCap, badge: "Soon" },
          { to: "/det-workspace/dashboard", label: "DET Workspace", icon: HiBolt, badge: "Soon" },
        ],
      },
      {
        id: "skills",
        label: "Skills Lab",
        items: [
          { to: "/workspace/skills/reading-speed", label: "3-Pass Reading", icon: HiBolt },
          { to: "/workspace/skills/is-it-english", label: "Is It English?", icon: HiCheckBadge },
          { to: "/workspace/skills/gap-fill", label: "Word Gap Fill", icon: HiPencilSquare },
        ],
      },
      {
        id: "library",
        label: "Library & Community",
        items: [
          { to: "/workspace/saved-words", label: "Saved Words", icon: HiBookmark },
          { to: "/workspace/resources", label: "Resources", icon: HiFolder },
          { to: "/workspace/upload", label: "Upload Study", icon: HiCloudArrowUp },
          { to: "/workspace/community", label: "Community", icon: HiUserGroup },
          { to: "/help", label: "AI Assistant", icon: HiSparkles },
        ],
      },
      {
        id: "admin",
        label: "Administration",
        hidden: !isAdmin,
        items: [
          { to: "/workspace/upload-monitor", label: "Vocab Monitor", icon: MdMonitorHeart },
          { to: "/workspace/admin", label: "Admin Console", icon: MdAdminPanelSettings },
        ],
      },
    ].filter((group) => !group.hidden);
  }, [activeExamMode, isAdmin]);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredGroups = useMemo(() => {
    if (!normalizedQuery) return navGroups;
    return navGroups
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            item.label.toLowerCase().includes(normalizedQuery) ||
            group.label.toLowerCase().includes(normalizedQuery),
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [navGroups, normalizedQuery]);

  const toggleGroup = (groupId) => {
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const updateNavScrollState = useCallback(() => {
    const el = navScrollerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    setNavScroll({
      up: el.scrollTop > 4,
      down: maxScroll > 4 && el.scrollTop < maxScroll - 4,
    });
  }, []);

  useEffect(() => {
    const raf = window.requestAnimationFrame(updateNavScrollState);
    const scroller = navScrollerRef.current;
    const content = navContentRef.current;
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateNavScrollState) : null;
    if (scroller) ro?.observe(scroller);
    if (content) ro?.observe(content);
    window.addEventListener("resize", updateNavScrollState);
    return () => {
      window.cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", updateNavScrollState);
    };
  }, [openGroups, query, activeExamMode, collapsed, updateNavScrollState]);

  const scrollNavBy = (delta) => {
    navScrollerRef.current?.scrollBy({ top: delta, behavior: "smooth" });
  };

  const avatarColor = getAvatarColor(user?.name);
  const initials = getInitials(user?.name);
  const isMobileCoreActive = MOBILE_CORE_TABS.some((tab) =>
    location.pathname.startsWith(tab.to),
  );

  const renderGroupList = (isCompact = false, onNavigate) => (
    <div key={activeExamMode || "main"} className="animate-tab-enter space-y-2">
      {activeExamMode && (
        <NavLink
          to="/workspace/dashboard"
          onClick={onNavigate}
          aria-label="Back to SpellyCraft Workspace"
          title={isCompact ? "Back to SpellyCraft" : undefined}
          className={`imlaa-btn-secondary min-h-10 rounded-xl font-semibold ${
            isCompact
              ? "mx-auto w-11 p-0 justify-center"
              : "w-full justify-start gap-2 px-3 py-1.5 text-xs"
          }`}
        >
          <HiArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!isCompact && <span>Back to SpellyCraft</span>}
        </NavLink>
      )}
      {filteredGroups.map((group) => {
        const isGroupOpen = normalizedQuery ? true : openGroups[group.id] !== false;
        return (
          <div key={group.id} className="space-y-0.5">
            {!isCompact ? (
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                aria-expanded={isGroupOpen}
                className="flex w-full items-center justify-between px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] text-muted-label hover:text-plum transition cursor-pointer"
              >
                <span>{group.label}</span>
                <HiChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    isGroupOpen ? "rotate-0" : "-rotate-90"
                  }`}
                  aria-hidden="true"
                />
              </button>
            ) : (
              <div className="mx-auto my-1 h-px w-8 bg-plum/15" aria-hidden="true" />
            )}

            {(isCompact || isGroupOpen) && (
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onNavigate}
                      aria-label={item.label}
                      title={isCompact ? item.label : undefined}
                      className={({ isActive }) =>
                        `group relative flex items-center rounded-xl transition-all duration-150 min-h-10 focus-visible:ring-2 focus-visible:ring-plum focus-visible:outline-none ${
                          isCompact
                            ? "mx-auto w-11 h-10 justify-center"
                            : "gap-3 px-3 py-1.5 text-sm"
                        } ${
                          isActive
                            ? "bg-plum text-white shadow-xs"
                            : "text-body-dark hover:bg-plum-light hover:text-plum"
                        }`
                      }
                    >
                      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                      {!isCompact && (
                        <span className="flex flex-1 min-w-0 items-center justify-between gap-2">
                          <span className="truncate">{item.label}</span>
                          {item.badge && (
                            <span className="shrink-0 rounded-full bg-plum-light px-2 py-0.5 text-xs text-plum">
                              {item.badge}
                            </span>
                          )}
                        </span>
                      )}
                      {isCompact && (
                        <span className="theme-tooltip pointer-events-none absolute left-14 z-50 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                          {item.label}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
      {filteredGroups.length === 0 && !isCompact && (
        <p className="px-3 py-2 text-xs text-muted-label">No matching routes.</p>
      )}
    </div>
  );

  return (
    <>
      {/* ==================================================== */}
      {/* Desktop / Tablet: Floating Rounded Left Sidebar      */}
      {/* ==================================================== */}
      <aside
        aria-label="Workspace Navigation"
        className={`hidden md:flex fixed left-4 top-4 bottom-4 z-50 flex-col theme-floating-panel rounded-3xl border border-plum/15 shadow-lg transition-[width] duration-200 select-none ${
          collapsed ? "w-[76px]" : "w-68"
        }`}
      >
        {/* Edge Collapse / Expand Toggle */}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand navigation sidebar" : "Collapse navigation sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="theme-floating-panel absolute -right-3.5 top-6 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full border border-plum/20 text-plum shadow-sm hover:bg-plum hover:text-white transition cursor-pointer focus-visible:ring-2 focus-visible:ring-plum focus-visible:outline-none"
          >
            {collapsed ? (
              <HiChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <HiChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}

        {/* Top Brand + Search */}
        <div className="shrink-0 p-3 space-y-2.5 border-b border-plum/10">
          <NavLink
            to="/workspace/dashboard"
            aria-label="SpellyCraft Dashboard"
            className={`flex items-center rounded-xl transition focus-visible:ring-2 focus-visible:ring-plum focus-visible:outline-none ${
              collapsed ? "justify-center" : "gap-3 px-1.5 py-0.5"
            }`}
          >
            <span className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-plum/25 bg-[#E1DDC7] shadow-xs flex items-center justify-center">
              <img
                src={logo}
                alt="SpellyCraft"
                className="h-full w-full object-cover pointer-events-none"
                draggable="false"
              />
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <span className="font-logo block text-lg leading-tight tracking-tight text-body-dark truncate">
                  SpellyCraft<span className="text-plum">.</span>
                </span>
                <span className="block text-xs font-medium text-plum/85 truncate">
                  {activeExamMode === "ielts"
                    ? "IELTS Mock Studio"
                    : activeExamMode === "det"
                      ? "DET Mock Studio"
                      : "Study Workspace"}
                </span>
              </div>
            )}
          </NavLink>

          {collapsed ? (
            <button
              type="button"
              onClick={() => {
                onToggleCollapse?.();
                setTimeout(() => searchInputRef.current?.focus(), 60);
              }}
              aria-label="Search navigation routes"
              title="Search routes"
              className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-plum/15 text-muted-label hover:bg-plum-light hover:text-plum transition cursor-pointer"
            >
              <HiMagnifyingGlass className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <label className="relative block">
              <span className="sr-only">Search workspace routes</span>
              <HiMagnifyingGlass
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-label"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                className="w-full min-h-10 rounded-xl border border-plum/15 bg-transparent pl-9 pr-3 text-xs font-medium text-body-dark placeholder:text-muted-label focus:border-plum focus:outline-none"
              />
            </label>
          )}
        </div>

        {/* Grouped Navigation (scrollbar-free, up/down arrowed scroll) */}
        <div className="flex-1 min-h-0 flex flex-col">
          {navScroll.up && (
            <button
              type="button"
              onClick={() => scrollNavBy(-180)}
              aria-label="Scroll navigation up"
              title="Scroll up"
              className="shrink-0 flex min-h-11 w-full items-center justify-center border-b border-plum/10 text-muted-label hover:bg-plum-light hover:text-plum transition cursor-pointer"
            >
              <HiChevronUp className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          <nav
            ref={navScrollerRef}
            onScroll={updateNavScrollState}
            aria-label="Grouped workspace routes"
            className="flex-1 min-h-0 overflow-y-auto no-scrollbar scroll-smooth px-2.5 py-2.5 flex flex-col justify-start"
          >
            <div ref={navContentRef}>{renderGroupList(collapsed)}</div>
          </nav>

          {navScroll.down && (
            <button
              type="button"
              onClick={() => scrollNavBy(180)}
              aria-label="Scroll navigation down"
              title="Scroll down"
              className="shrink-0 flex min-h-11 w-full items-center justify-center border-t border-plum/10 text-plum hover:bg-plum-light transition cursor-pointer"
            >
              <HiChevronDown className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Bottom Profile, Theme Switcher & Exit */}
        <div className="shrink-0 border-t border-plum/10 p-2.5 space-y-2">
          {!collapsed && (
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] text-muted-label">Theme</span>
              <ThemeSwitcher placement="dock" compact />
            </div>
          )}
          {collapsed && (
            <div className="flex justify-center">
              <ThemeSwitcher placement="dock" compact />
            </div>
          )}

          <div
            className={`flex items-center ${
              collapsed ? "flex-col gap-1.5" : "justify-between gap-2"
            }`}
          >
            <NavLink
              to="/workspace/profile"
              aria-label="Candidate Profile"
              title={collapsed ? `Profile (${user?.name || "Learner"})` : undefined}
              className={({ isActive }) =>
                `flex items-center rounded-xl transition min-h-11 focus-visible:ring-2 focus-visible:ring-plum focus-visible:outline-none ${
                  collapsed ? "w-11 justify-center" : "flex-1 min-w-0 gap-2.5 px-2 py-1.5"
                } ${isActive ? "bg-plum-light text-plum" : "hover:bg-plum-light"}`
              }
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name || "User"}
                  className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-plum/20"
                />
              ) : (
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: avatarColor.bg }}
                >
                  {initials}
                </span>
              )}
              {!collapsed && (
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold text-body-dark">
                    {user?.name || "Learner"}
                  </span>
                  <span className="block truncate text-[11px] text-muted-label">
                    {user?.email || "Profile"}
                  </span>
                </span>
              )}
            </NavLink>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Disconnect & Exit Workspace"
              title="Exit Workspace"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted-label hover:bg-plum-light hover:text-plum transition cursor-pointer focus-visible:ring-2 focus-visible:ring-plum focus-visible:outline-none"
            >
              <HiArrowRightOnRectangle className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {/* ==================================================== */}
      {/* Mobile: 5-Tab Pill Bar + Dictionary Search Bubble */}
      {/* ==================================================== */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-3 left-3 right-3 z-50 pointer-events-auto"
      >
        <div className="mx-auto flex w-full max-w-md items-center justify-between gap-1.5 min-[390px]:gap-2">
          <div className="theme-floating-panel flex min-w-0 flex-1 items-center justify-between rounded-full border border-plum/15 px-1.5 py-1.5 shadow-xl backdrop-blur-md min-[390px]:justify-around min-[390px]:px-2">
            {MOBILE_CORE_TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  aria-label={tab.label}
                  className={({ isActive }) =>
                    `inline-flex min-h-11 flex-1 min-w-0 items-center justify-center gap-1.5 rounded-full px-1 text-xs font-bold transition-all duration-150 min-[390px]:flex-none min-[390px]:px-3 ${
                      isActive
                        ? "bg-plum text-white shadow-xs"
                        : "min-[390px]:min-w-11 text-muted-label hover:text-body-dark"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                      {isActive && (
                        <span className="hidden min-[390px]:inline whitespace-nowrap">
                          {tab.label}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}

            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-expanded={mobileDrawerOpen}
              aria-label="More workspace navigation"
              className={`inline-flex min-h-11 flex-1 min-w-0 items-center justify-center gap-1.5 rounded-full px-1 text-xs font-bold transition-all duration-150 cursor-pointer min-[390px]:flex-none min-[390px]:px-3 ${
                mobileDrawerOpen || !isMobileCoreActive
                  ? "bg-plum text-white shadow-xs"
                  : "min-[390px]:min-w-11 text-muted-label hover:text-body-dark"
              }`}
            >
              <HiBars3 className="h-5 w-5 shrink-0" aria-hidden="true" />
              {(mobileDrawerOpen || !isMobileCoreActive) && (
                <span className="hidden min-[390px]:inline whitespace-nowrap">Menu</span>
              )}
            </button>
          </div>

          <QuickDictionaryLookup variant="mobile-nav" />
        </div>
      </nav>

      {/* ==================================================== */}
      {/* Mobile: Slide-Out Grouped Navigation Drawer          */}
      {/* ==================================================== */}
      {mobileDrawerOpen && (
        <div
          className="md:hidden fixed inset-0 z-[60] flex"
          role="dialog"
          aria-modal="true"
          aria-label="Workspace navigation drawer"
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-md animate-backdrop-fade"
          />

          <div className="theme-drawer-panel relative z-10 flex h-full w-[82%] max-w-xs flex-col border-r border-plum/20 shadow-2xl animate-drawer-slide-left">
            <div className="flex items-center justify-between border-b border-plum/10 px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name || "User"}
                    className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-plum/20"
                  />
                ) : (
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{ backgroundColor: avatarColor.bg }}
                  >
                    {initials}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-body-dark">
                    {user?.name || "Learner"}
                  </p>
                  <p className="truncate text-xs text-muted-label">
                    {user?.email || "SpellyCraft Member"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close navigation drawer"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-muted-label hover:bg-plum-light hover:text-plum cursor-pointer"
              >
                <HiXMark className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="px-4 pt-3">
              <label className="relative block">
                <span className="sr-only">Search workspace routes</span>
                <HiMagnifyingGlass
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-label"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search routes..."
                  className="w-full min-h-10 rounded-xl border border-plum/15 bg-transparent pl-9 pr-3 text-sm text-body-dark placeholder:text-muted-label focus:border-plum focus:outline-none"
                />
              </label>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3 py-3">
              {renderGroupList(false, () => setMobileDrawerOpen(false))}
            </div>

            <div className="border-t border-plum/10 px-4 py-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-label">Theme</span>
                <ThemeSwitcher placement="drawer" compact />
              </div>
              <div className="flex items-center gap-2">
                <NavLink
                  to="/workspace/profile"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="imlaa-btn-secondary flex-1 min-h-11 justify-center text-xs font-bold"
                >
                  Profile
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="imlaa-btn-primary flex-1 min-h-11 justify-center gap-1.5 text-xs font-bold"
                >
                  <HiArrowRightOnRectangle className="h-4 w-4" aria-hidden="true" />
                  <span>Exit</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
