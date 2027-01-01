import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { ToastProvider } from './components/Toast.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AnalyticsPage } from './pages/AnalyticsPage.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { ChallengePage } from './pages/ChallengePage.jsx';
import { GardenHomePage } from './pages/GardenHomePage.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { OnboardingSkillsPage } from './pages/OnboardingSkillsPage.jsx';
import { SettingsPage } from './pages/SettingsPage.jsx';
import { SkillDetailPage } from './pages/SkillDetailPage.jsx';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <div className="app-shell">
              <a href="#main-content" className="skip-link">
                Skip to main content
              </a>
              <Navbar />
              <main id="main-content" className="main-content">
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/auth" element={<AuthPage />} />
                  <Route
                    path="/onboarding"
                    element={
                      <ProtectedRoute requireOnboarding={false}>
                        <OnboardingSkillsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/garden"
                    element={
                      <ProtectedRoute>
                        <GardenHomePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/skills/:skill"
                    element={
                      <ProtectedRoute>
                        <SkillDetailPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/challenge/:skill"
                    element={
                      <ProtectedRoute>
                        <ChallengePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/analytics"
                    element={
                      <ProtectedRoute>
                        <AnalyticsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <SettingsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <footer className="app-footer">
                Skill Decay Tracker · Practice coding fundamentals without AI ·
                Forecast curves are simplified estimates, not guarantees.
              </footer>
            </div>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
