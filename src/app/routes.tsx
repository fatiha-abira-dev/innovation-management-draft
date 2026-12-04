import { Navigate, Route, useLocation, useParams } from 'react-router-dom';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { RequireView } from '@/components/layout/RequireView';
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';
import { HomeScreen } from '@/screens/public/HomeScreen';
import { CallsScreen } from '@/screens/public/CallsScreen';
import { CallDetailScreen } from '@/screens/public/CallDetailScreen';
import { KnowledgeScreen } from '@/screens/public/KnowledgeScreen';
import { AboutPage, AccountPage, ApplicationsPage, ChallengeIdeaPage, ContactPage, EcosystemDirectoryPage, EcosystemPage, GeneralIdeaPage, HelpPage, ImpactPage, IdeasPage, JoinPage, KnowledgeDetailPage, LoginPage, NewsDetailPage, NewsPage, NotificationsPage, PasswordRecoveryPage, ProgramsPage, SavedPage, SearchPage, SettingsPage, SolutionsPage, TrendDetailPage, TrendsPage, VerifyEmailPage } from '@/screens/public/V3PublicPages';
import { ApplicantDashboardScreen } from '@/screens/applicant/ApplicantDashboardScreen';
import { ApplicationFormScreen } from '@/screens/applicant/ApplicationFormScreen';
import { SubmissionDetailScreen } from '@/screens/applicant/SubmissionDetailScreen';
import { RevisionScreen } from '@/screens/applicant/RevisionScreen';
import { AppealScreen } from '@/screens/applicant/AppealScreen';
import { QueueScreen } from '@/screens/secretariat/QueueScreen';
import { EligibilityScreen } from '@/screens/secretariat/EligibilityScreen';
import { AssignReviewersScreen } from '@/screens/secretariat/AssignReviewersScreen';
import { PublicationQueueScreen } from '@/screens/secretariat/PublicationQueueScreen';
import { MyReviewsScreen } from '@/screens/reviewer/MyReviewsScreen';
import { ConflictScreen } from '@/screens/reviewer/ConflictScreen';
import { ReviewScreen } from '@/screens/reviewer/ReviewScreen';
import { ProgrammeDashboardScreen } from '@/screens/programme/ProgrammeDashboardScreen';
import { CallEditorScreen } from '@/screens/programme/CallEditorScreen';
import { PanelScreen } from '@/screens/programme/PanelScreen';
import { DecisionScreen } from '@/screens/programme/DecisionScreen';
import { SignalsScreen } from '@/screens/programme/SignalsScreen';
import { DirectoryScreen } from '@/screens/programme/DirectoryScreen';
import { InitiativeScreen } from '@/screens/programme/InitiativeScreen';
import { LeadershipDashboardScreen } from '@/screens/leadership/LeadershipDashboardScreen';
import { UsersScreen } from '@/screens/admin/UsersScreen';
import { AuditScreen } from '@/screens/admin/AuditScreen';
import { ResiliencePage } from '@/screens/public/ResiliencePage';
import { usePath } from '@/hooks/usePath';
import { InnovatorQualificationPage, InnovatorStatusPage } from '@/screens/public/InnovatorQualification';
import { InnovatorRequestsScreen } from '@/screens/programme/InnovatorRequestsScreen';

function LegacyCallsRedirect() {
  const { search, pathname } = useLocation();
  const { id } = useParams();
  const { to } = usePath();
  const suffix = pathname.endsWith('/calls') ? '' : `/${id ?? ''}`;
  return <Navigate to={`${to(`challenges${suffix}`)}${search}`} replace />;
}

export const routes = (
  <>
    <Route element={<PublicLayout />}>
      <Route index element={<HomeScreen />} />
      <Route path="calls" element={<LegacyCallsRedirect />} />
      <Route path="calls/:id" element={<LegacyCallsRedirect />} />
      <Route path="challenges" element={<CallsScreen />} />
      <Route path="challenges/:slug" element={<CallDetailScreen />} />
      <Route path="become-an-innovator" element={<InnovatorQualificationPage />} />
      <Route path="innovator-status" element={<InnovatorStatusPage />} />
      <Route path="knowledge" element={<KnowledgeScreen />} />
      <Route path="help" element={<HelpPage />} />
      <Route path="about" element={<AboutPage />} />
      <Route path="news" element={<NewsPage />} />
      <Route path="news/:id" element={<NewsDetailPage />} />
      <Route path="news/:slug" element={<NewsDetailPage />} />
      <Route path="intelligence" element={<TrendsPage />} />
      <Route path="intelligence/radar" element={<TrendsPage />} />
      <Route path="intelligence/trends/:slug" element={<TrendDetailPage />} />
      <Route path="technologies" element={<SolutionsPage />} />
      <Route path="ecosystem" element={<EcosystemPage />} />
      <Route path="ecosystem/:type" element={<EcosystemDirectoryPage />} />
      <Route path="programs" element={<ProgramsPage />} />
      <Route path="knowledge/:slug" element={<KnowledgeDetailPage />} />
      <Route path="impact" element={<ImpactPage />} />
      <Route path="contact" element={<ContactPage />} />
      <Route path="join" element={<JoinPage />} />
      <Route path="account" element={<AccountPage />} />
      <Route path="account/applications" element={<ApplicationsPage />} />
      <Route path="account/applications/:id" element={<SubmissionDetailScreen />} />
      <Route path="account/ideas" element={<IdeasPage />} />
      <Route path="account/saved" element={<SavedPage />} />
      <Route path="account/notifications" element={<NotificationsPage />} />
      <Route path="account/settings" element={<SettingsPage />} />
      <Route path="ideas/submit" element={<GeneralIdeaPage />} />
      <Route path="challenges/:id/submit" element={<ChallengeIdeaPage />} />
      <Route path="search" element={<SearchPage />} />
      <Route path="resilience" element={<ResiliencePage />} />
    </Route>
    <Route path="login" element={<LoginPage />} />
    <Route path="register" element={<JoinPage />} />
    <Route path="verify-email" element={<VerifyEmailPage />} />
    <Route path="forgot-password" element={<PasswordRecoveryPage />} />
    <Route path="reset-password" element={<PasswordRecoveryPage />} />
    <Route path="password-recovery" element={<PasswordRecoveryPage />} />
    <Route element={<WorkspaceLayout />}>
      <Route element={<RequireView allow={['applicant']} />}>
        <Route path="app" element={<ApplicantDashboardScreen />} />
        <Route path="app/apply/:callId" element={<ApplicationFormScreen />} />
        <Route path="app/submissions/:id/confirmation" element={<SubmissionDetailScreen />} />
        <Route path="app/submissions/:id" element={<SubmissionDetailScreen />} />
        <Route path="app/submissions/:id/revise" element={<RevisionScreen />} />
        <Route path="app/submissions/:id/appeal" element={<AppealScreen />} />
      </Route>
      <Route element={<RequireView allow={['secretariat']} />}>
        <Route path="secretariat" element={<QueueScreen />} />
        <Route path="secretariat/submissions/:id" element={<EligibilityScreen />} />
        <Route path="secretariat/submissions/:id/reviewers" element={<AssignReviewersScreen />} />
        <Route path="secretariat/publications" element={<PublicationQueueScreen />} />
      </Route>
      <Route element={<RequireView allow={['reviewer']} />}>
        <Route path="reviews" element={<MyReviewsScreen />} />
        <Route path="reviews/:id/conflict" element={<ConflictScreen />} />
        <Route path="reviews/:id" element={<ReviewScreen />} />
      </Route>
      <Route element={<RequireView allow={['programme']} />}>
        <Route path="programme" element={<ProgrammeDashboardScreen />} />
        <Route path="programme/calls/:id/edit" element={<CallEditorScreen />} />
        <Route path="programme/submissions/:id" element={<PanelScreen />} />
        <Route path="programme/submissions/:id/decision" element={<DecisionScreen />} />
        <Route path="programme/signals" element={<SignalsScreen />} />
        <Route path="programme/innovator-requests" element={<InnovatorRequestsScreen />} />
        <Route path="programme/directory" element={<DirectoryScreen />} />
      </Route>
      <Route element={<RequireView allow={['applicant', 'programme', 'leadership']} />}>
        <Route path="initiatives/:id" element={<InitiativeScreen />} />
      </Route>
      <Route element={<RequireView allow={['leadership']} />}>
        <Route path="leadership" element={<LeadershipDashboardScreen />} />
      </Route>
      <Route element={<RequireView allow={['admin']} />}>
        <Route path="admin/users" element={<UsersScreen />} />
        <Route path="admin/audit" element={<AuditScreen />} />
      </Route>
    </Route>
    <Route path="*" element={<NotAvailable />} />
  </>
);
