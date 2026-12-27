import { Suspense, lazy } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import BottomNav from './components/BottomNav';
import RequireAuth from './components/RequireAuth';
import SubscriptionGate from './components/SubscriptionGate';
import SplashScreen from './components/SplashScreen';

// Découpage par route : sur un téléphone d'entrée de gamme, seuls l'accueil et
// la navigation sont téléchargés au démarrage. Chaque écran arrive à la demande
// (quelques dizaines de Ko au lieu d'un bundle unique de ~800 Ko), et le service
// worker les précache ensuite, donc ils restent disponibles hors-ligne.
const LessonPage = lazy(() => import('./pages/LessonPage'));
const ReviewPage = lazy(() => import('./pages/ReviewPage'));
const ProgressPage = lazy(() => import('./pages/ProgressPage'));
const PacksPage = lazy(() => import('./pages/PacksPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const SoundLessonPage = lazy(() => import('./pages/SoundLessonPage'));
const SoundsPage = lazy(() => import('./pages/SoundsPage'));
const ModalQuizPage = lazy(() => import('./pages/ModalQuizPage'));
const GrammarPage = lazy(() => import('./pages/GrammarPage'));
const RealEnglishPage = lazy(() => import('./pages/RealEnglishPage'));
const CulturePage = lazy(() => import('./pages/CulturePage'));
const ListeningPage = lazy(() => import('./pages/ListeningPage'));
const ListenLessonPage = lazy(() => import('./pages/ListenLessonPage'));
const WritingPage = lazy(() => import('./pages/WritingPage'));
const WritingMissionPage = lazy(() => import('./pages/WritingMissionPage'));
const PlacementPage = lazy(() => import('./pages/PlacementPage'));
const ReferralPage = lazy(() => import('./pages/ReferralPage'));
const ConjugationPage = lazy(() => import('./pages/ConjugationPage'));
const StoriesPage = lazy(() => import('./pages/StoriesPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ToolboxPage = lazy(() => import('./pages/ToolboxPage'));
const ToolboxQuizPage = lazy(() => import('./pages/ToolboxQuizPage'));
const DailyPhrasePage = lazy(() => import('./pages/DailyPhrasePage'));
const CertificatePage = lazy(() => import('./pages/CertificatePage'));
const CertificateVerifyPage = lazy(() => import('./pages/CertificateVerifyPage'));
const CommunityPage = lazy(() => import('./pages/CommunityPage'));
const ModerationPage = lazy(() => import('./pages/ModerationPage'));
const FixToLearnPage = lazy(() => import('./pages/FixToLearnPage'));
const PortfolioPage = lazy(() => import('./pages/PortfolioPage'));
const PathPage = lazy(() => import('./pages/PathPage'));
const UnitPage = lazy(() => import('./pages/UnitPage'));
const ChapterTestPage = lazy(() => import('./pages/ChapterTestPage'));
const ChapterCertificatesPage = lazy(() => import('./pages/ChapterCertificatesPage'));
const JobsPage = lazy(() => import('./pages/JobsPage'));
const ConversationsPage = lazy(() => import('./pages/ConversationsPage'));

/** Attente d'un écran chargé à la demande (quelques centaines de ms au pire). */
function PageLoading() {
  return (
    <div className="p-6 text-center text-sm text-stone-400" role="status">
      Chargement…
    </div>
  );
}

export default function App() {
  return (
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      {/* Voile de lancement animé (>= 2 s) : remplace le logo figé du WebView. */}
      <SplashScreen />
      {/* La barre de navigation est fixe : on réserve sa hauteur (6 rem) PLUS la
          zone sûre basse d'iOS. Sinon, sur un iPhone à barre gestuelle, la nav
          grandit de ~34 px et le dernier élément d'un écran passe dessous. */}
      <div
        className="mx-auto min-h-dvh max-w-md bg-sand"
        style={{ paddingBottom: 'calc(6rem + var(--mboka-safe-bottom))' }}
      >
        <Suspense fallback={<PageLoading />}>
          <SubscriptionGate>
            <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/placement" element={<PlacementPage />} />
            <Route path="/referral" element={<ReferralPage />} />
            <Route path="/conjugaison" element={<ConjugationPage />} />
            <Route path="/conjugaison/:id" element={<ConjugationPage />} />
            <Route path="/stories" element={<StoriesPage />} />
            <Route path="/stories/:id" element={<StoriesPage />} />
            <Route path="/conversations" element={<ConversationsPage />} />
            <Route path="/conversations/:id" element={<ConversationsPage />} />
            <Route path="/phrase-du-jour" element={<DailyPhrasePage />} />
            <Route path="/certificat" element={<CertificatePage />} />
            <Route path="/certificat/:id" element={<CertificateVerifyPage />} />
            <Route path="/communaute" element={<CommunityPage />} />
            <Route path="/moderation" element={<ModerationPage />} />
            <Route path="/corriger" element={<FixToLearnPage />} />
            <Route path="/portfolio" element={<PortfolioPage />} />
            <Route path="/parcours" element={<PathPage />} />
            <Route path="/parcours/:chapterId/test" element={<ChapterTestPage />} />
            <Route path="/parcours/:chapterId/:unitId" element={<UnitPage />} />
            <Route path="/certificats" element={<ChapterCertificatesPage />} />
            <Route path="/metiers" element={<JobsPage />} />
            <Route path="/lesson/:id" element={<LessonPage />} />
            <Route path="/sounds" element={<SoundsPage />} />
            <Route path="/sound/:id" element={<SoundLessonPage />} />
            <Route path="/listening" element={<ListeningPage />} />
            <Route path="/listening/:id" element={<ListenLessonPage />} />
            <Route path="/writing" element={<WritingPage />} />
            <Route path="/writing/:id" element={<WritingMissionPage />} />
            <Route path="/quiz/modaux" element={<ModalQuizPage />} />
            <Route path="/grammar" element={<GrammarPage />} />
            <Route path="/toolbox" element={<ToolboxPage />} />
            <Route path="/toolbox/:section" element={<ToolboxPage />} />
            <Route path="/quiz/toolbox" element={<ToolboxQuizPage />} />
            <Route path="/real-english" element={<RealEnglishPage />} />
            <Route path="/culture" element={<CulturePage />} />
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route
              path="/profile"
              element={
                <RequireAuth>
                  <ProfilePage />
                </RequireAuth>
              }
            />
            <Route path="/packs" element={<PacksPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<HomePage />} />
            </Routes>
          </SubscriptionGate>
        </Suspense>
        <BottomNav />
      </div>
    </HashRouter>
  );
}
