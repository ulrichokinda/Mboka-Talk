import { HashRouter, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LessonPage from './pages/LessonPage';
import ReviewPage from './pages/ReviewPage';
import ProgressPage from './pages/ProgressPage';
import PacksPage from './pages/PacksPage';
import SettingsPage from './pages/SettingsPage';
import SoundLessonPage from './pages/SoundLessonPage';
import BottomNav from './components/BottomNav';

export default function App() {
  return (
    <HashRouter>
      <div className="mx-auto min-h-dvh max-w-md bg-sand pb-24">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/lesson/:id" element={<LessonPage />} />
          <Route path="/sound/:id" element={<SoundLessonPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/packs" element={<PacksPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
        <BottomNav />
      </div>
    </HashRouter>
  );
}
