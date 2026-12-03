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
  const isSkillsLabRoute = normalizedPath === "/workspace/skills";
  const isAdminRoute =
    normalizedPath === "/workspace/admin" || normalizedPath === "/admin";
  const isLockedShellRoute = isSkillsLabRoute || isAdminRoute;

  // Publishes this session to the admin "Currently Active" roster.
  usePresenceTracking();

  return (
    <div
      className={`w-full bg-white text-body-dark relative flex flex-col antialiased overflow-x-clip ${
        isLockedShellRoute ? "min-h-screen lg:h-dvh lg:overflow-hidden" : "min-h-screen"
      }`}
    >
      {!hideWorkspaceChrome && <NavigationDock />}
      {!hideWorkspaceChrome && !isLockedShellRoute && (
        <QuickDictionaryLookup variant="floating" />
      )}

      {/* Main Workspace Canvas with responsive offsets */}
      <main
        className={`flex-1 w-full mx-auto flex flex-col justify-start overflow-x-clip ${
          hideWorkspaceChrome
            ? "max-w-7xl px-3 sm:px-6 pt-18 pb-4 sm:pb-6"
            : isLockedShellRoute
              ? "max-w-none px-3 sm:px-5 pt-3 pb-24 md:py-4 md:pl-28 md:pr-5 lg:py-3 lg:pb-3 lg:min-h-0 lg:overflow-hidden"
              : "max-w-[1480px] px-3 sm:px-6 pt-18 pb-4 sm:pb-6 md:px-8 md:py-8 md:pt-20 md:pl-28 md:pr-8 lg:pr-10 mb-24 md:mb-8"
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

      {/* Minimal Footer */}
      {!hideWorkspaceChrome && !isLockedShellRoute && (
        <div className="md:pl-24 mb-16 md:mb-0">
          <MinimalFooter />
        </div>
      )}
    </div>
  );
}
