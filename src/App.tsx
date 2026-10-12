import { Suspense, lazy } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LessonPage from './pages/LessonPage';
import ReviewPage from './pages/ReviewPage';
import ProgressPage from './pages/ProgressPage';
import PacksPage from './pages/PacksPage';
import SettingsPage from './pages/SettingsPage';
import SoundLessonPage from './pages/SoundLessonPage';
import ModalQuizPage from './pages/ModalQuizPage';
import GrammarPage from './pages/GrammarPage';
import RealEnglishPage from './pages/RealEnglishPage';
import CulturePage from './pages/CulturePage';
import ListeningPage from './pages/ListeningPage';
import ListenLessonPage from './pages/ListenLessonPage';
import WritingPage from './pages/WritingPage';
import WritingMissionPage from './pages/WritingMissionPage';
import PlacementPage from './pages/PlacementPage';
import ReferralPage from './pages/ReferralPage';
import ConjugationPage from './pages/ConjugationPage';
import StoriesPage from './pages/StoriesPage';
import SongsPage from './pages/SongsPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import BottomNav from './components/BottomNav';
import RequireAuth from './components/RequireAuth';

// La boîte à outils pèse lourd en données (phrases, adverbes, verbes, adjectifs) :
// on la charge à la demande pour ne pas alourdir le démarrage sur un téléphone
// d’entrée de gamme. Le service worker précache le fichier, donc elle reste
// disponible hors-ligne dès la première ouverture.
const ToolboxPage = lazy(() => import('./pages/ToolboxPage'));
// Le quiz tire les mêmes données que la boîte à outils : même chargement à la demande.
const ToolboxQuizPage = lazy(() => import('./pages/ToolboxQuizPage'));

/** Attente du chargement de la boîte à outils (quelques centaines de ms hors-ligne). */
function ToolboxLoading() {
  return (
    <div className="p-6 text-center text-sm text-stone-400">Chargement de la boîte à outils…</div>
  );
}

export default function App() {
  return (
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="mx-auto min-h-dvh max-w-md bg-sand pb-24">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/placement" element={<PlacementPage />} />
          <Route path="/referral" element={<ReferralPage />} />
          <Route path="/conjugaison" element={<ConjugationPage />} />
          <Route path="/conjugaison/:id" element={<ConjugationPage />} />
          <Route path="/stories" element={<StoriesPage />} />
          <Route path="/stories/:id" element={<StoriesPage />} />
          <Route path="/songs" element={<SongsPage />} />
          <Route path="/songs/:id" element={<SongsPage />} />
          <Route path="/lesson/:id" element={<LessonPage />} />
          <Route path="/sound/:id" element={<SoundLessonPage />} />
          <Route path="/listening" element={<ListeningPage />} />
          <Route path="/listening/:id" element={<ListenLessonPage />} />
          <Route path="/writing" element={<WritingPage />} />
          <Route path="/writing/:id" element={<WritingMissionPage />} />
          <Route path="/quiz/modaux" element={<ModalQuizPage />} />
          <Route path="/grammar" element={<GrammarPage />} />
          <Route
            path="/toolbox"
            element={
              <Suspense fallback={<ToolboxLoading />}>
                <ToolboxPage />
              </Suspense>
            }
          />
          <Route
            path="/toolbox/:section"
            element={
              <Suspense fallback={<ToolboxLoading />}>
                <ToolboxPage />
              </Suspense>
            }
          />
          <Route
            path="/quiz/toolbox"
            element={
              <Suspense fallback={<ToolboxLoading />}>
                <ToolboxQuizPage />
              </Suspense>
            }
          />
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
        <BottomNav />
      </div>
    </HashRouter>
  );
}
