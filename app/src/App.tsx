import { useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation, type Location } from 'react-router-dom';
import { InstallPage } from './pages/InstallPage';
import { ReferencePage } from './pages/ReferencePage';
import { Layout } from './components/Layout';
import { CardDetailModal } from './components/CardDetail';
import { ToastProvider } from './components/ui';
import { MixHome } from './pages/MixHome';
import { SourcePage } from './pages/SourcePage';
import { LibraryPage } from './pages/LibraryPage';
import { SavedPage } from './pages/SavedPage';
import { ConsolePage } from './pages/ConsolePage';
import { PacksPage } from './pages/PacksPage';
import { TroubleshootPage } from './pages/TroubleshootPage';
import { FestivalPage } from './pages/FestivalPage';
import { ArtistsPage } from './pages/ArtistsPage';
import { ToolsPage } from './pages/ToolsPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { MorePage } from './pages/MorePage';
import { SettingsPage } from './pages/SettingsPage';
import { CoveragePage } from './pages/CoveragePage';
import { useUser } from './lib/storage/userStore';

function useThemeSync() {
  const theme = useUser((s) => s.preferences.theme);
  const large = useUser((s) => s.preferences.largeText);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.largeText = String(large);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'daylight' ? '#ffffff' : '#151311');
  }, [theme, large]);
}

export function App() {
  useThemeSync();
  const location = useLocation();
  const background = (location.state as { background?: Location } | null)?.background;
  const pageLocation = background ?? location;
  return (
    <ToastProvider>
      <Layout pageKey={pageLocation.key}>
        <Routes location={pageLocation}>
          <Route path="/" element={<MixHome />} />
          <Route path="/source/:sourceId" element={<SourcePage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/saved" element={<SavedPage />} />
          <Route path="/console" element={<ConsolePage />} />
          <Route path="/console/:taskId" element={<ConsolePage />} />
          <Route path="/packs" element={<PacksPage />} />
          <Route path="/troubleshoot" element={<TroubleshootPage />} />
          <Route path="/troubleshoot/:symptomId" element={<TroubleshootPage />} />
          <Route path="/festival" element={<FestivalPage />} />
          <Route path="/festival/:showId" element={<FestivalPage />} />
          <Route path="/artists" element={<ArtistsPage />} />
          <Route path="/artists/:artistId" element={<ArtistsPage />} />
          <Route path="/tools" element={<Navigate to="/tools/delay" replace />} />
          <Route path="/tools/:tool" element={<ToolsPage />} />
          <Route path="/glossary" element={<GlossaryPage />} />
          <Route path="/more" element={<MorePage />} />
          <Route path="/install" element={<InstallPage />} />
          <Route path="/reference" element={<ReferencePage />} />
          <Route path="/reference/:mixId" element={<ReferencePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/coverage" element={<CoveragePage />} />
          {/* Deep link straight to a card: show it over the Mix home. */}
          <Route path="/card/:id" element={<MixHome />} />
          <Route path="*" element={<div className="empty">Page not found. <Link to="/">Go to Mix reference</Link></div>} />
        </Routes>
      </Layout>
      {location.pathname.startsWith('/card/') && (
        <Routes>
          <Route path="/card/:id" element={<CardDetailModal />} />
        </Routes>
      )}
    </ToastProvider>
  );
}
