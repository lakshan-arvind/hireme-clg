import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/routing/ProtectedRoute';
import AuthPortalSync from './components/routing/AuthPortalSync';
import ErrorBoundary from './components/ErrorBoundary';

// Landing page components
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import WhatIsHireMe from './components/WhatIsHireMe';
import HowItWorks from './components/HowItWorks';
import KeyFeatures from './components/KeyFeatures';
import UserTypesSection from './components/UserTypesSection';
import AiCapabilities from './components/AiCapabilities';
import CareerJourney from './components/CareerJourney';
import BenefitsSection from './components/BenefitsSection';
import AboutUsSection from './components/AboutUsSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import AnimatedSection from './components/ui/AnimatedSection';

// Auth pages
import LoginPage from './components/auth/LoginPage';
import RegisterPage from './components/auth/RegisterPage';

// Dashboards
import StudentDashboard from './components/dashboard/StudentDashboard';
import AcademicianDashboard from './components/dashboard/AcademicianDashboard';
import CompanyDashboard from './components/dashboard/CompanyDashboard';
import InstitutionDashboard from './components/dashboard/InstitutionDashboard';
import AdminDashboard from './components/dashboard/AdminDashboard';
import PlaceholderDashboard from './components/dashboard/PlaceholderDashboard';

// Institution Portal pages
import InstitutionHome from './components/dashboard/institution/InstitutionHome';
import StudentDirectory from './components/dashboard/institution/StudentDirectory';
import StudentDetail from './components/dashboard/institution/StudentDetail';
import SkillAnalytics from './components/dashboard/institution/SkillAnalytics';
import SkillGapManagement from './components/dashboard/institution/SkillGapManagement';
import TrainingManagement from './components/dashboard/institution/TrainingManagement';
import InternshipMonitoring from './components/dashboard/institution/InternshipMonitoring';
import ApprenticeshipMonitoring from './components/dashboard/institution/ApprenticeshipMonitoring';
import ProjectMonitoring from './components/dashboard/institution/ProjectMonitoring';
import PlacementReadiness from './components/dashboard/institution/PlacementReadiness';
import RecruitmentAnalytics from './components/dashboard/institution/RecruitmentAnalytics';
import PlacementTracking from './components/dashboard/institution/PlacementTracking';
import IndustryDemand from './components/dashboard/institution/IndustryDemand';
import Collaborations from './components/dashboard/institution/Collaborations';
import Reports from './components/dashboard/institution/Reports';
import InstitutionNotifications from './components/dashboard/institution/InstitutionNotifications';

// Admin Portal pages
import AdminHome from './components/dashboard/admin/AdminHome';
import UserManagement from './components/dashboard/admin/UserManagement';
import RoleManagement from './components/dashboard/admin/RoleManagement';
import InstitutionManagement from './components/dashboard/admin/InstitutionManagement';
import IndustryManagement from './components/dashboard/admin/IndustryManagement';
import SkillManagement from './components/dashboard/admin/SkillManagement';
import SkillTaxonomy from './components/dashboard/admin/SkillTaxonomy';
import AssessmentManagement from './components/dashboard/admin/AssessmentManagement';
import QuestionManagement from './components/dashboard/admin/QuestionManagement';
import OpportunityModeration from './components/dashboard/admin/OpportunityModeration';
import ContentManagement from './components/dashboard/admin/ContentManagement';
import VerificationManagement from './components/dashboard/admin/VerificationManagement';
import AuditLog from './components/dashboard/admin/AuditLog';
import AdminReports from './components/dashboard/admin/AdminReports';
import AdminNotifications from './components/dashboard/admin/AdminNotifications';
import EcosystemAnalytics from './components/dashboard/admin/EcosystemAnalytics';

/* ─────────────────────────────────────────────────────────────────
   Landing Page — all Phase 1 sections intact
───────────────────────────────────────────────────────────────── */
function LandingPage({ theme, onToggleTheme }) {
  return (
    <div className="min-h-screen bg-section-main text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <main>
        <HeroSection />
        <AnimatedSection><WhatIsHireMe /></AnimatedSection>
        <AnimatedSection delay={0.05}><HowItWorks /></AnimatedSection>
        <AnimatedSection delay={0.05}><KeyFeatures /></AnimatedSection>
        <AnimatedSection delay={0.05}><UserTypesSection /></AnimatedSection>
        <AnimatedSection delay={0.05}><AiCapabilities /></AnimatedSection>
        <AnimatedSection delay={0.05}><CareerJourney /></AnimatedSection>
        <AnimatedSection delay={0.05}><BenefitsSection /></AnimatedSection>
        <AnimatedSection delay={0.05}><AboutUsSection /></AnimatedSection>
        <AnimatedSection delay={0.05}><ContactSection /></AnimatedSection>
      </main>
      <Footer />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Root App — Theme state lives here, shared to all pages
───────────────────────────────────────────────────────────────── */
const THEME_STORAGE_KEY = 'hireme-theme';

function getInitialTheme() {
  // index.html applies the saved/system theme before first paint; mirror it here.
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('light')) return 'light';
  return 'dark';
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('theme-transition');
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    try { localStorage.setItem(THEME_STORAGE_KEY, theme); } catch { /* storage unavailable */ }
    const t = setTimeout(() => root.classList.remove('theme-transition'), 400);
    return () => clearTimeout(t);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <AuthPortalSync />
          <Routes>
          {/* Landing */}
          <Route path="/" element={<LandingPage theme={theme} onToggleTheme={toggleTheme} />} />

          {/* Auth — unified sign-in + register */}
          <Route path="/auth" element={<LoginPage theme={theme} onToggleTheme={toggleTheme} />} />
          <Route path="/auth/login/:role" element={<LoginPage theme={theme} onToggleTheme={toggleTheme} />} />
          <Route path="/auth/register/:role" element={<RegisterPage theme={theme} onToggleTheme={toggleTheme} />} />

          {/* Student Dashboard — protected with URL-based navigation */}
          <Route
            path="/student/*"
            element={
              <ProtectedRoute requiredRole="student">
                <StudentDashboard theme={theme} onToggleTheme={toggleTheme} />
              </ProtectedRoute>
            }
          />
          <Route path="/dashboard/student" element={<Navigate to="/student/dashboard" replace />} />
          <Route path="/dashboard/student/*" element={<Navigate to="/student/dashboard" replace />} />

          {/* Academician Dashboard — protected */}
          <Route
            path="/dashboard/academician"
            element={
              <ProtectedRoute requiredRole="academician">
                <AcademicianDashboard theme={theme} onToggleTheme={toggleTheme} />
              </ProtectedRoute>
            }
          />

          {/* Company / Industry Dashboard — protected */}
          <Route
            path="/dashboard/company"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyDashboard theme={theme} onToggleTheme={toggleTheme} />
              </ProtectedRoute>
            }
          />

          {/* Institution Portal — protected nested routes */}
          <Route
            path="/institution"
            element={
              <ProtectedRoute requiredRole="institution">
                <InstitutionDashboard theme={theme} onToggleTheme={toggleTheme} />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<InstitutionHome />} />
            <Route path="students" element={<StudentDirectory />} />
            <Route path="students/:id" element={<StudentDetail />} />
            <Route path="skills" element={<SkillAnalytics />} />
            <Route path="skill-gaps" element={<SkillGapManagement />} />
            <Route path="training" element={<TrainingManagement />} />
            <Route path="internships" element={<InternshipMonitoring />} />
            <Route path="apprenticeships" element={<ApprenticeshipMonitoring />} />
            <Route path="projects" element={<ProjectMonitoring />} />
            <Route path="placement-readiness" element={<PlacementReadiness />} />
            <Route path="recruitment" element={<RecruitmentAnalytics />} />
            <Route path="placements" element={<PlacementTracking />} />
            <Route path="industry-demand" element={<IndustryDemand />} />
            <Route path="collaborations" element={<Collaborations />} />
            <Route path="reports" element={<Reports />} />
            <Route path="notifications" element={<InstitutionNotifications />} />
          </Route>

          {/* Legacy institution dashboard path → redirect */}
          <Route path="/dashboard/institution" element={<Navigate to="/institution/dashboard" replace />} />
          <Route path="/dashboard/institution/*" element={<Navigate to="/institution/dashboard" replace />} />

          {/* Admin Portal — protected nested routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard theme={theme} onToggleTheme={toggleTheme} />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminHome />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="roles" element={<RoleManagement />} />
            <Route path="institutions" element={<InstitutionManagement />} />
            <Route path="industries" element={<IndustryManagement />} />
            <Route path="skills" element={<SkillManagement />} />
            <Route path="skill-taxonomy" element={<SkillTaxonomy />} />
            <Route path="assessments" element={<AssessmentManagement />} />
            <Route path="questions" element={<QuestionManagement />} />
            <Route path="opportunities" element={<OpportunityModeration />} />
            <Route path="content" element={<ContentManagement />} />
            <Route path="verifications" element={<VerificationManagement />} />
            <Route path="audit" element={<AuditLog />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="ecosystem-analytics" element={<EcosystemAnalytics />} />
            <Route path="notifications" element={<AdminNotifications />} />
          </Route>

          {/* Other Role Dashboards — protected */}
          {['mentor'].map((role) => (
            <Route
              key={role}
              path={`/dashboard/${role}`}
              element={
                <ProtectedRoute requiredRole={role}>
                  <PlaceholderDashboard theme={theme} onToggleTheme={toggleTheme} />
                </ProtectedRoute>
              }
            />
          ))}

          {/* Catch-all → Home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </ErrorBoundary>
  );
}
