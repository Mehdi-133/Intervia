import { lazy } from 'react';
import { Route, Routes } from 'react-router';
import HomePage from '../pages/HomePage.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import WorkspacePage from '../pages/WorkspacePage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';

const MissionsPage = lazy(() => import('../pages/technician/MissionsPage.jsx'));
const NearbyReportsPage = lazy(() => import('../pages/technician/NearbyReportsPage.jsx'));
const TechnicianPositionPage = lazy(() => import('../pages/technician/TechnicianPositionPage.jsx'));
const SectorStatisticsPage = lazy(() => import('../pages/client/SectorStatisticsPage.jsx'));
const SitesPage = lazy(() => import('../pages/client/SitesPage.jsx'));
const CreateSitePage = lazy(() => import('../pages/client/CreateSitePage.jsx'));

const CreateInterventionPage = lazy(() => import('../pages/client/CreateInterventionPage.jsx'));
const InterventionsPage = lazy(() => import('../pages/client/InterventionsPage.jsx'));
const InterventionDetailsPage = lazy(() => import('../pages/client/InterventionDetailsPage.jsx'));
const EditSitePage = lazy(() => import('../pages/client/EditSitePage.jsx'));

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute roles={['client']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/client" element={<WorkspacePage />} />
          <Route path="/client/statistics" element={<SectorStatisticsPage />} />
          <Route path="/client/sites" element={<SitesPage />} />
          <Route path="/client/sites/new" element={<CreateSitePage />} />
          <Route path="/client/interventions" element={<InterventionsPage />} />
          <Route path="/client/interventions/:id" element={<InterventionDetailsPage />} />
          <Route path="/client/interventions/new" element={<CreateInterventionPage />} />
          <Route path="/client/sites/:siteId/edit" element={<EditSitePage />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute roles={['technician']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/technician" element={<TechnicianPositionPage />} />
          <Route path="/technician/nearby" element={<NearbyReportsPage />} />
          <Route path="/technician/missions" element={<MissionsPage />} />
          <Route path="/technician/missions/:id" element={<InterventionDetailsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
