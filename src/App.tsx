import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { Toaster } from '@/components/ui/sonner';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Hero from './components/Hero';
import CategoryCards from './components/CategoryCards';
import FeaturedCards from './components/FeaturedCards';
import Upcoming from './components/Upcoming';
import LatestPosts from './components/LatestPosts';
import { Features, Overview } from './components/HomeInfo';
import { DisclaimerCallout, FAQ } from './components/FaqDisclaimer';
import DisclaimerModal from './components/DisclaimerModal';
import Footer, { BackToTop } from './components/Footer';
import TelegramFab from './components/TelegramFab';
import AdTags from './components/AdTags';
import AdBanner from './components/AdBanner';
import BrowsePage from './pages/BrowsePage';
import ItemDetail from './pages/ItemDetail';
import Blog from './pages/Blog';
import Privacy from './pages/Privacy';
import Disclaimer from './pages/Disclaimer';
import Maintenance from './pages/Maintenance';
import Terms from './pages/Terms';
import SearchPage from './pages/SearchPage';
import { ListingsProvider, useSite } from './data/listings';
import SideRail from './components/SideRail';
import { PUBLIC_PAGES } from './lib/seo';
import { useSeo } from './lib/useSeo';
import { applyInitialTheme } from './lib/theme';
import { cn } from '@/lib/utils';
import { refreshScroll, scrollToElement, scrollToTop, SmoothScroll } from './lib/smooth-scroll';

applyInitialTheme();

// The admin panel carries its own libraries (charts, rich-text editor), so it is
// loaded only when someone opens /weback30 — the public site never downloads it.
const AdminApp = lazy(() => import('./admin/AdminApp'));

// The article renderer pulls in the markdown stack, so it loads on the article
// route only — a visitor reading the library never downloads it.
const BlogPost = lazy(() => import('./pages/BlogPost'));

const Home = () => (
  <>
    <Hero />
    <CategoryCards />
    <FeaturedCards />
    <Overview />
    <Upcoming />
    <LatestPosts />
    <Features />
    <FAQ />
    <DisclaimerCallout />
  </>
);

function StaticSeo({ pathname }: { pathname: string }) {
  const page = PUBLIC_PAGES.find((p) => p.path === pathname);
  const isSearch = pathname === '/search';
  const known = !!page || pathname === '/' || isSearch;
  useSeo(known ? pathname : '/', pathname.startsWith('/item/') || pathname.startsWith('/blog/') || isSearch ? null
    : { title: page?.title ?? '', description: page?.description, noindex: !known });
  return null;
}

function Shell() {
  const { pathname, hash } = useLocation();
  const { settings, loading } = useSite();

  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => {
        const el = document.getElementById(hash.slice(1));
        if (el) scrollToElement(el);
      }, 80);
      return () => clearTimeout(t);
    }
    scrollToTop(false);
    refreshScroll();
  }, [pathname, hash]);

    // Re-measure once the listing data and images have settled the layout.
    useEffect(() => { refreshScroll(); }, [loading]);

  const withRail = /^\/(products|apps|games|blog|item)(\/|$)/.test(pathname);
  if (!loading && settings.maintenanceEnabled) return <Maintenance settings={settings} />;

  return (
    <>
      <Header />
      <SmoothScroll>
        <div className="stage flex min-h-screen flex-col pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-0">
          <StaticSeo pathname={pathname} />
          <main key={pathname} className={cn(
            withRail ? 'page-fade mx-auto flex w-full max-w-6xl flex-1 gap-0 lg:px-6' : 'page-fade flex flex-1 flex-col',
            pathname !== '/' && 'pt-16 md:pt-[76px]',
          )}>
            {withRail && <SideRail />}
            <div className="min-w-0 flex-1">
              <Suspense fallback={<div className="min-h-[60vh]" />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<BrowsePage category="Products" title="Products" subtitle="Software, services and gear featured on the channel." />} />
                <Route path="/apps" element={<BrowsePage category="Apps" title="Apps" subtitle="Useful apps, hand-picked by the channel." />} />
                <Route path="/games" element={<BrowsePage category="Games" title="Games" subtitle="Mobile, PC and web games worth your time." />} />
                <Route path="/item/:id" element={<ItemDetail />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/disclaimer" element={<Disclaimer />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="*" element={<Home />} />
              </Routes>
              </Suspense>
            </div>
          </main>
          <AdBanner />
          <AdTags />
          <Footer />
        </div>
      </SmoothScroll>
      <TelegramFab />
      <BackToTop />
      <BottomNav />
      <DisclaimerModal />
      <Toaster position="top-center" />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/weback30/*"
          element={<Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Loading admin…</div>}><AdminApp /></Suspense>}
        />
        <Route path="*" element={<ListingsProvider><Shell /></ListingsProvider>} />
      </Routes>
    </BrowserRouter>
  );
}
