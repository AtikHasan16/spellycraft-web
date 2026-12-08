import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router";
import NavigationDock from "../components/NavigationDock";
import MinimalFooter from "../components/MinimalFooter";
import QuickDictionaryLookup from "../components/QuickDictionaryLookup";
import { usePresenceTracking } from "../hooks/usePresenceTracking";

/**
 * Universal Workspace Layout Shell
 * - No top header/navbar as mandated by the PRD
 * - Desktop/Tablet: Left padding to account for the floating dock
 * - Mobile: Bottom padding to account for the mobile dock
 * - Strict plum and white palette with centered workspace canvas
 * - Distraction-free MinimalFooter at base
 */
export default function WorkspaceLayout() {
  const { pathname } = useLocation();
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  const hideWorkspaceChrome = normalizedPath === "/workspace/developer/application";
  const isSkillsLabRoute = normalizedPath.startsWith("/workspace/skills");
  const isExamWorkspace =
    normalizedPath.startsWith("/ielts-workspace") ||
    normalizedPath.startsWith("/det-workspace");
  const isAdminRoute =
    normalizedPath === "/workspace/admin" || normalizedPath === "/admin";
  const isLockedShellRoute = isSkillsLabRoute || isAdminRoute;
  const [navCollapsed, setNavCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem("spellycraft_nav_dock_collapsed") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem("spellycraft_nav_dock_collapsed", String(navCollapsed));
    } catch {
      // Ignore storage quota / privacy mode failures
    }
  }, [navCollapsed]);

  // Publishes this session to the admin "Currently Active" roster.
  usePresenceTracking();

  return (
    <div
      className={`w-full bg-plum-light text-body-dark relative flex flex-col antialiased overflow-x-clip ${
        isLockedShellRoute ? "min-h-screen lg:h-dvh lg:overflow-hidden" : "min-h-screen"
      }`}
    >
      {!hideWorkspaceChrome && (
        <NavigationDock
          collapsed={navCollapsed}
          onToggleCollapse={() => setNavCollapsed((prev) => !prev)}
        />
      )}
      {!hideWorkspaceChrome && !isLockedShellRoute && (
        <QuickDictionaryLookup variant="floating" />
      )}

      {/* Outer Dock Offset + Rounded Inner Workspace Canvas Sheet */}
      <div
        className={`flex-1 w-full flex flex-col ${
          hideWorkspaceChrome
            ? "mx-auto max-w-7xl px-3 sm:px-6 pt-18 pb-4 sm:pb-6"
            : `pb-24 md:pb-3 md:pt-3 md:pr-3 ${
                navCollapsed ? "md:pl-[104px]" : "md:pl-[300px]"
              } transition-[padding] duration-200 ${
                isLockedShellRoute ? "lg:h-full lg:min-h-0" : ""
              }`
        }`}
      >
        <main
          className={`flex-1 w-full flex flex-col justify-start overflow-x-clip ${
            hideWorkspaceChrome
              ? ""
              : isLockedShellRoute
                ? "theme-card md:rounded-[28px] px-3 sm:px-5 py-3 lg:h-full lg:min-h-0 lg:overflow-hidden shadow-sm"
                : isExamWorkspace
                  ? "theme-card md:rounded-[28px] px-4 sm:px-7 py-5 sm:py-6 shadow-sm"
                  : "theme-card md:rounded-[28px] px-3.5 sm:px-6 md:px-8 py-5 sm:py-7 shadow-sm"
          }`}
        >
          <div
            key={normalizedPath}
            className={`animate-page-enter flex-1 flex flex-col w-full ${
              isLockedShellRoute
                ? "lg:h-full lg:min-h-0"
                : isExamWorkspace
                  ? "max-w-none"
                  : "mx-auto max-w-[1440px]"
            }`}
          >
            <Outlet />
          </div>
        </main>
      </div>

      {/* Minimal Footer (Desktop workspace only; mobile keeps footer on public routes only) */}
      {!hideWorkspaceChrome && !isLockedShellRoute && (
        <div className={`hidden md:block ${navCollapsed ? "md:pl-[104px]" : "md:pl-[300px]"} md:pr-3`}>
          <MinimalFooter compact />
        </div>
      )}
    </div>
  );
}
