import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { TukSewuDataProvider } from './context/TukSewuDataContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { AttractionsPage } from './pages/AttractionsPage';
import { FacilitiesPage } from './pages/FacilitiesPage';
import { TicketsHoursPage } from './pages/TicketsHoursPage';
import { GalleryPage } from './pages/GalleryPage';
import { VisitPage } from './pages/VisitPage';

export default function App() {
  return (
    <TukSewuDataProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/attractions" element={<AttractionsPage />} />
            <Route path="/facilities" element={<FacilitiesPage />} />
            <Route path="/tickets" element={<TicketsHoursPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/visit" element={<VisitPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </TukSewuDataProvider>
  );
}
