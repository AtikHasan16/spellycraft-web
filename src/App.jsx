import { lazy, Suspense, useEffect, useRef } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigationType,
} from "react-router";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ErrorBoundary from "./components/ErrorBoundary";
import CapacityGuardModal from "./components/CapacityGuardModal";
import SeoManager from "./components/SeoManager";
import { PublicRouteLoader, SkeletonPage } from "./components/Skeletons";
import LandingPage from "./pages/LandingPage";
const AuthPage = lazy(() => import("./pages/AuthPage"));
const WorkspaceLayout = lazy(() => import("./components/WorkspaceLayout"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const FlashcardPage = lazy(() => import("./pages/FlashcardPage"));
const SpellingPage = lazy(() => import("./pages/SpellingPage"));
const GrammarPage = lazy(() => import("./pages/GrammarPage"));
const GrammarLessonPage = lazy(() => import("./pages/GrammarLessonPage"));
const SkillsLabPage = lazy(() => import("./pages/SkillsLabPage"));
const SavedWordsPage = lazy(() => import("./pages/SavedWordsPage"));
const UploadStudyPage = lazy(() => import("./pages/UploadStudyPage"));
const AdminDashboardPage = lazy(() => import("./pages/AdminDashboardPage"));
const VocabMonitorPage = lazy(() => import("./pages/VocabMonitorPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const ContributePage = lazy(() => import("./pages/ContributePage"));
const SupportUsPage = lazy(() => import("./pages/SupportUsPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const ResourcesPage = lazy(() => import("./pages/ResourcesPage"));
const PrivateResourcesPage = lazy(() => import("./pages/PrivateResourcesPage"));
const PricingPage = lazy(() => import("./pages/PricingPage"));
const DictionaryPage = lazy(() => import("./pages/DictionaryPage"));
const LegalPage = lazy(() => import("./pages/LegalPage"));
const HelpAssistant = lazy(() => import("./features/help/HelpAssistant"));
const HelpAssistantPage = lazy(() =>
  import("./features/help/HelpAssistant").then((module) => ({
    default: module.HelpAssistantPage,
  })),
);
const IeltsPublicShowcase = lazy(() =>
  import("./pages/MockShowcasePage").then((module) => ({
    default: module.IeltsPublicShowcase,
  })),
);
const DetPublicShowcase = lazy(() =>
  import("./pages/MockShowcasePage").then((module) => ({
    default: module.DetPublicShowcase,
  })),
);
const IeltsWorkspaceShowcase = lazy(() =>
  import("./pages/MockShowcasePage").then((module) => ({
    default: module.IeltsWorkspaceShowcase,
  })),
);
const DetWorkspaceShowcase = lazy(() =>
  import("./pages/MockShowcasePage").then((module) => ({
    default: module.DetWorkspaceShowcase,
  })),
);

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const previousPathname = useRef(pathname);

  useEffect(() => {
    const pathnameChanged = previousPathname.current !== pathname;
    previousPathname.current = pathname;

    if (pathnameChanged && !hash && navigationType !== "POP") {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, navigationType]);

  return null;
}

function PageRoute({ component: Page }) {
  const { pathname } = useLocation();
  const isWorkspaceShell =
    pathname === "/workspace" ||
    pathname.startsWith("/workspace/") ||
    pathname.startsWith("/ielts-workspace") ||
    pathname.startsWith("/det-workspace");

  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          isWorkspaceShell ? (
            <div className="min-h-screen bg-white">
              <SkeletonPage />
            </div>
          ) : (
            <PublicRouteLoader />
          )
        }
      >
        {isWorkspaceShell ? (
          <Page />
        ) : (
          <div key={pathname} className="animate-page-enter">
            <Page />
          </div>
        )}
      </Suspense>
    </ErrorBoundary>
  );
}

// Protected Route Guard
function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, loading, role } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <SkeletonPage />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (requiredRole === "admin" && role !== "admin") {
    return <Navigate to="/workspace/flashcard" replace />;
  }

  return children;
}

export default function App() {
  useEffect(() => {
    const preventContextMenu = (event) => event.preventDefault();
    document.addEventListener("contextmenu", preventContextMenu, true);
    return () => document.removeEventListener("contextmenu", preventContextMenu, true);
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <SeoManager />
        <CapacityGuardModal />
        <Routes>
          {/* Public Landing & Information */}
          <Route path="/" element={<PageRoute component={LandingPage} />} />
          <Route path="/dictionary" element={<PageRoute component={DictionaryPage} />} />
          <Route path="/login" element={<PageRoute component={AuthPage} />} />
          <Route path="/register" element={<PageRoute component={AuthPage} />} />
          <Route path="/about" element={<PageRoute component={AboutPage} />} />
          <Route path="/resources" element={<PageRoute component={ResourcesPage} />} />
          <Route path="/contact" element={<PageRoute component={ContactPage} />} />
          <Route path="/support-us" element={<PageRoute component={SupportUsPage} />} />
          <Route path="/pricing" element={<PageRoute component={PricingPage} />} />
          <Route path="/ielts" element={<PageRoute component={IeltsPublicShowcase} />} />
          <Route path="/ielts/:sectionId" element={<PageRoute component={IeltsPublicShowcase} />} />
          <Route path="/det" element={<PageRoute component={DetPublicShowcase} />} />
          <Route path="/det/:sectionId" element={<PageRoute component={DetPublicShowcase} />} />
          <Route path="/terms" element={<PageRoute component={LegalPage} />} />
          <Route path="/privacy" element={<PageRoute component={LegalPage} />} />
          <Route
            path="/help"
            element={
              <ProtectedRoute>
                <PageRoute component={HelpAssistantPage} />
              </ProtectedRoute>
            }
          />
          <Route path="/reset-password" element={<PageRoute component={ResetPasswordPage} />} />

          {/* Preserve old access-status URLs as redirects after retiring those pages. */}
          <Route path="/access/pending" element={<Navigate to="/" replace />} />
          <Route path="/access/rejected" element={<Navigate to="/" replace />} />

          {/* Authenticated Workspace Shell */}
          <Route
            path="/workspace"
            element={
              <ProtectedRoute>
                <PageRoute component={WorkspaceLayout} />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<PageRoute component={DashboardPage} />} />
            <Route path="flashcard" element={<PageRoute component={FlashcardPage} />} />
            <Route path="spelling" element={<PageRoute component={SpellingPage} />} />
            <Route path="vocab" element={<Navigate to="/workspace/flashcard" replace />} />
            <Route path="grammar" element={<PageRoute component={GrammarPage} />} />
            <Route path="grammar/lesson/:topicId?" element={<PageRoute component={GrammarLessonPage} />} />
            <Route path="skills/:moduleId?" element={<PageRoute component={SkillsLabPage} />} />
            <Route path="saved-words" element={<PageRoute component={SavedWordsPage} />} />
            <Route path="contribute" element={<Navigate to="/workspace/community" replace />} />
            <Route path="community" element={<PageRoute component={ContributePage} />} />
            <Route path="developer" element={<Navigate to="/workspace/community" replace />} />
            <Route
              path="developer/application"
              element={<Navigate to="/workspace/community" replace />}
            />
            <Route path="support-us" element={<PageRoute component={SupportUsPage} />} />
            <Route
              path="upload"
              element={
                <ProtectedRoute>
                  <PageRoute component={UploadStudyPage} />
                </ProtectedRoute>
              }
            />
            <Route
              path="admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <PageRoute component={AdminDashboardPage} />
                </ProtectedRoute>
              }
            />
            <Route path="vocab-monitor" element={<Navigate to="/workspace/upload-monitor" replace />} />
            <Route
              path="upload-monitor"
              element={
                <ProtectedRoute requiredRole="admin">
                  <PageRoute component={VocabMonitorPage} />
                </ProtectedRoute>
              }
            />
            <Route path="profile" element={<PageRoute component={ProfilePage} />} />
            <Route
              path="resources"
              element={<PageRoute component={PrivateResourcesPage} />}
            />
          </Route>

          {/* Authenticated IELTS Mock Workspace Shell */}
          <Route
            path="/ielts-workspace"
            element={
              <ProtectedRoute>
                <PageRoute component={WorkspaceLayout} />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path=":sectionId" element={<PageRoute component={IeltsWorkspaceShowcase} />} />
          </Route>

          {/* Authenticated DET Mock Workspace Shell */}
          <Route
            path="/det-workspace"
            element={
              <ProtectedRoute>
                <PageRoute component={WorkspaceLayout} />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path=":sectionId" element={<PageRoute component={DetWorkspaceShowcase} />} />
          </Route>

          {/* Catch-all 404 */}
          <Route path="*" element={<PageRoute component={NotFoundPage} />} />
        </Routes>
        <Suspense fallback={null}>
          <HelpAssistant />
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
