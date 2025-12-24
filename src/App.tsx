import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Route,
  RouterProvider,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { MantineProvider, Loader, Center } from "@mantine/core";
import "@mantine/core/styles.css";
import { Suspense, lazy, useEffect, useState } from "react";
import PrivateRoute from "./auth/PrivateRoute";
import TermsOfUseModal from "./components/common/TermsOfUseModal";
import { useAuth } from "./auth/useAuth";
import AdminRoute from "./auth/AdminRoute";
import { mantineTheme } from "./theme/mantineTheme";

// ===== Lazy-loaded pages =====
const LoginPage = lazy(() => import("./pages/LoginPage"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const SidebarLayout = lazy(() => import("./components/SidebarLayout"));
const DashboardHome = lazy(() => import("./pages/DashboardHome"));
const ContextSetupPage = lazy(
  () => import("./pages/Dashboard/ContextSetupPage")
);
const ChatPage = lazy(() => import("./pages/ChatPage"));
const DocViewPage = lazy(
  () => import("./pages/Dashboard/Admin/DocumentViewPage")
);
const DocUploadPage = lazy(
  () => import("./pages/Dashboard/Admin/doc_components/DocUpload")
);
const AdminLayout = lazy(() => import("./pages/Dashboard/Admin/AdminLayout"));
const TermsPage = lazy(() => import("./pages/TermsPage"));

// ✅ New page import
// const TrainingResourcesPage = lazy(() => import("./pages/TrainingResourcesPage"));

// ===== Auth handler =====
function AuthHandler() {
  const { account } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!account) return;
    const accepted = localStorage.getItem(
      `termsAccepted_${account.homeAccountId}`
    );
    if (accepted === "true") {
      setTermsAccepted(true);
    }
    setChecked(true);
  }, [account]);

  const handleAccept = () => {
    if (account) {
      localStorage.setItem(`termsAccepted_${account.homeAccountId}`, "true");
    }
    setTermsAccepted(true);
  };

  const handleDecline = () => navigate("/terms", { replace: true });

  useEffect(() => {
    if (
      !account &&
      location.pathname !== "/login" &&
      location.pathname !== "/terms"
    ) {
      navigate("/login", { replace: true });
    }
  }, [account, location.pathname, navigate]);

  if (!checked && account) {
    return (
      <Center h="100vh">
        <Loader color="blue" size="md" />
      </Center>
    );
  }

  if (account && !termsAccepted && location.pathname !== "/terms") {
    return (
      <TermsOfUseModal
        opened
        onAccept={handleAccept}
        onDecline={handleDecline}
      />
    );
  }

  return <Outlet />;
}

// ===== Router configuration =====
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<AuthHandler />}>
      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/terms" element={<TermsPage />} />

      {/* Dashboard with sidebar & protected routes */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      >
        <Route element={<SidebarLayout />}>
          <Route index element={<DashboardHome />} />
          <Route path="chat/:sessionId" element={<ChatPage />} />
          <Route path="context-setup" element={<ContextSetupPage />} />

          {/* ✅ NEW TRAINING PAGE */}
          {/* <Route path="training" element={<TrainingResourcesPage />} /> */}

          {/* Admin sub-routes */}
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="view" replace />} />
            <Route
              path="upload"
              element={
                <AdminRoute>
                  <DocUploadPage />
                </AdminRoute>
              }
            />
            <Route path="view" element={<DocViewPage />} />
          </Route>
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  )
);

// ===== Main app component =====
export default function App() {
  return (
    <MantineProvider defaultColorScheme="dark" theme={mantineTheme}>
      <Suspense
        fallback={
          <Center h="100vh">
            <Loader color="blue" size="md" />
          </Center>
        }
      >
        <RouterProvider router={router} />
      </Suspense>
    </MantineProvider>
  );
}
