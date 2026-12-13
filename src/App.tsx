import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { AppLayout } from "./components/layout/AppLayout";
import { LandingPage } from "./pages/LandingPage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { DiscoverPage } from "./pages/DiscoverPage";
import { MatchesPage } from "./pages/MatchesPage";
import { ChatPage } from "./pages/ChatPage";
import { VerifyEntryPage } from "./pages/verify/VerifyEntryPage";
import { VerifyOtpPage } from "./pages/verify/VerifyOtpPage";
import { VerifyIdPage } from "./pages/verify/VerifyIdPage";
import { VerifyPendingPage } from "./pages/verify/VerifyPendingPage";
import { VerifySuccessPage } from "./pages/verify/VerifySuccessPage";
import { appRoutes } from "./config/navigation";

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path={appRoutes.home} element={<LandingPage />} />
            <Route path={appRoutes.verify} element={<VerifyEntryPage />} />
            <Route path={appRoutes.verifyOtp} element={<VerifyOtpPage />} />
            <Route path={appRoutes.verifyId} element={<VerifyIdPage />} />
            <Route
              path={appRoutes.verifyPending}
              element={<VerifyPendingPage />}
            />
            <Route
              path={appRoutes.verifySuccess}
              element={<VerifySuccessPage />}
            />
            <Route path={appRoutes.onboarding} element={<OnboardingPage />} />
            <Route
              path="/join"
              element={<Navigate to={appRoutes.verify} replace />}
            />
            <Route
              path={appRoutes.discover}
              element={<DiscoverPage />}
            />
            <Route
              path={appRoutes.matches}
              element={<MatchesPage />}
            />
            <Route
              path={appRoutes.chat}
              element={<ChatPage />}
            />
            <Route path="*" element={<Navigate to={appRoutes.home} replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
