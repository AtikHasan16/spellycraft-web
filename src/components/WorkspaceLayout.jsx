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
      className={`w-full bg-white text-body-dark relative flex flex-col antialiased overflow-x-clip ${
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

      {/* Main Workspace Canvas with responsive offsets */}
      <main
        className={`flex-1 w-full mx-auto flex flex-col justify-start overflow-x-clip ${
          hideWorkspaceChrome
            ? "max-w-7xl px-3 sm:px-6 pt-18 pb-4 sm:pb-6"
            : isLockedShellRoute
              ? `max-w-none px-3 sm:px-5 pt-3 pb-24 md:py-4 ${
                  navCollapsed ? "md:pl-[108px]" : "md:pl-[304px]"
                } md:pr-5 lg:py-3 lg:pb-3 lg:min-h-0 lg:overflow-hidden`
              : `max-w-[1480px] px-3 sm:px-6 pt-6 pb-24 sm:pb-8 md:px-8 md:py-8 ${
                  navCollapsed ? "md:pl-[108px]" : "md:pl-[304px]"
                } md:pr-8 lg:pr-10 md:mb-8`
        }`}
      >
        <div
          key={normalizedPath}
          className={`animate-page-enter flex-1 flex flex-col ${
            isLockedShellRoute ? "lg:h-full lg:min-h-0" : ""
          }`}
        >
          <Outlet />
        </div>
      </main>

      {/* Minimal Footer (Desktop workspace only; mobile keeps footer on public routes only) */}
      {!hideWorkspaceChrome && !isLockedShellRoute && (
        <div className={`hidden md:block ${navCollapsed ? "md:pl-[92px]" : "md:pl-[288px]"}`}>
          <MinimalFooter />
        </div>
      )}
    </div>
  );
}
