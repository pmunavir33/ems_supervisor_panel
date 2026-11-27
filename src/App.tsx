/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { OnboardingAuth } from './components/OnboardingAuth';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { EventsView } from './components/EventsView';
import { EventDetailsView } from './components/EventDetailsView';
import { StaffView } from './components/StaffView';
import { TeamsView } from './components/TeamsView';
import { MonitorView } from './components/MonitorView';
import { ExpensesView } from './components/ExpensesView';
import { ReportsView } from './components/ReportsView';
import { EarningsView } from './components/EarningsView';
import { NotificationsView } from './components/NotificationsView';
import { ProfileView } from './components/ProfileView';
import { AdminShell } from './components/admin/AdminShell';
import { AdminDashboardView } from './components/admin/AdminDashboardView';
import { AdminEventsView } from './components/admin/AdminEventsView';
import { AdminEventDetailView } from './components/admin/AdminEventDetailView';
import { AdminCancellationsView } from './components/admin/AdminCancellationsView';
import { AdminShortageView } from './components/admin/AdminShortageView';
import { AdminUsersView } from './components/admin/AdminUsersView';
import { AdminWagesView } from './components/admin/AdminWagesView';
import { AdminFineChartView } from './components/admin/AdminFineChartView';
import { AdminCorrectionsView } from './components/admin/AdminCorrectionsView';
import { AdminPayrollView } from './components/admin/AdminPayrollView';
import { AdminReportsView } from './components/admin/AdminReportsView';
import { AdminAuditLogView } from './components/admin/AdminAuditLogView';
import { AdminSettingsView } from './components/admin/AdminSettingsView';
import { AdminInvoiceView } from './components/admin/AdminInvoiceView';
import { AdminNotificationsView } from './components/admin/AdminNotificationsView';
import { AdminProfileView } from './components/admin/AdminProfileView';

const PortalRouter: React.FC = () => {
  const { isAuthenticated, activePortal, route, adminRoute } = useApp();

  if (!isAuthenticated) {
    return <OnboardingAuth />;
  }

  if (activePortal === 'admin') {
    return (
      <AdminShell>
        {adminRoute === 'admin-dashboard' && <AdminDashboardView />}
        {adminRoute === 'admin-events' && <AdminEventsView />}
        {adminRoute === 'admin-event-details' && <AdminEventDetailView />}
        {adminRoute === 'admin-cancellations' && <AdminCancellationsView />}
        {adminRoute === 'admin-shortage' && <AdminShortageView />}
        {adminRoute === 'admin-users' && <AdminUsersView />}
        {adminRoute === 'admin-wages' && <AdminWagesView />}
        {adminRoute === 'admin-fine-chart' && <AdminFineChartView />}
        {adminRoute === 'admin-corrections' && <AdminCorrectionsView />}
        {adminRoute === 'admin-payroll' && <AdminPayrollView />}
        {adminRoute === 'admin-reports' && <AdminReportsView />}
        {adminRoute === 'admin-audit-log' && <AdminAuditLogView />}
        {adminRoute === 'admin-settings' && <AdminSettingsView />}
        {adminRoute === 'admin-invoice' && <AdminInvoiceView />}
        {adminRoute === 'admin-notifications' && <AdminNotificationsView />}
        {adminRoute === 'admin-profile' && <AdminProfileView />}
      </AdminShell>
    );
  }

  return (
    <AppShell>
      {route === 'dashboard' && <DashboardView />}
      {route === 'events' && <EventsView />}
      {route === 'event-details' && <EventDetailsView />}
      {route === 'staff' && <StaffView />}
      {route === 'teams' && <TeamsView />}
      {route === 'monitor' && <MonitorView />}
      {route === 'expenses' && <ExpensesView />}
      {route === 'reports' && <ReportsView />}
      {route === 'earnings' && <EarningsView />}
      {route === 'notifications' && <NotificationsView />}
      {route === 'profile' && <ProfileView />}
    </AppShell>
  );
};

export default function App() {
  return (
    <AppProvider>
      <PortalRouter />
    </AppProvider>
  );
}
