import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import {
  AlertTriangle, BarChart3, Eye, ExternalLink, FileText, Gamepad2, LayoutDashboard, Loader2, LogOut,
  Megaphone, Menu, SearchCheck, Settings, ShieldCheck, ShoppingBag, Smartphone, Star, Tags, Users,
} from 'lucide-react';
import { Toaster } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { signInGoogle, signOutAdmin, useAdmin, useDataError } from './useAdmin';
import Dashboard from './Dashboard';
import ListingManager from './ListingManager';
import BlogManager from './BlogManager';
import BlogEditor from './BlogEditor';
import Ratings from './Ratings';
import UsersPage from './UsersPage';
import Admins from './Admins';
import Analytics from './Analytics';
import SettingsPage from './SettingsPage';
import Categories from './Categories';
import ItemAnalytics from './ItemAnalytics';
import SeoPage from './SeoPage';
import ViewAnalytics from './ViewAnalytics';
import SitemapSync from './SitemapSync';
import AdsPage from './AdsPage';

const groups = [
  {
    label: 'Overview',
    items: [{ to: '/weback30', label: 'Dashboard', Icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Content',
    items: [
      { to: '/weback30/apps', label: 'Apps', Icon: Smartphone },
      { to: '/weback30/games', label: 'Games', Icon: Gamepad2 },
      { to: '/weback30/products', label: 'Products', Icon: ShoppingBag },
      { to: '/weback30/categories', label: 'Categories', Icon: Tags },
      { to: '/weback30/blogs', label: 'Blogs', Icon: FileText },
      { to: '/weback30/ratings', label: 'Ratings', Icon: Star },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/weback30/views', label: 'View Analytics', Icon: Eye },
      { to: '/weback30/analytics', label: 'Traffic', Icon: BarChart3 },
    ],
  },
  {
    label: 'Site',
    items: [
      { to: '/weback30/seo', label: 'SEO', Icon: SearchCheck },
      { to: '/weback30/ads', label: 'Ads', Icon: Megaphone },
      { to: '/weback30/users', label: 'Users', Icon: Users },
      { to: '/weback30/admins', label: 'Admins', Icon: ShieldCheck },
      { to: '/weback30/settings', label: 'Settings', Icon: Settings },
    ],
  },
];

function Brand() {
  return (
    <Link to="/weback30" className="flex items-center gap-2.5 px-2">
      <img src="/favicon.png" alt="" width={32} height={32} className="h-8 w-8 rounded-lg" />
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold leading-tight">App Loka</span>
        <span className="block text-[11px] leading-tight text-muted-foreground">Admin panel</span>
      </span>
    </Link>
  );
}

function SideNav({ onPick }: { onPick?: () => void }) {
  return (
    <nav aria-label="Admin" className="flex flex-col gap-4 overflow-y-auto">
      {groups.map((g) => (
        <div key={g.label}>
          <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/80">{g.label}</p>
          <div className="flex flex-col gap-0.5">
            {g.items.map(({ to, label, Icon, end }) => (
              <NavLink key={to} to={to} end={end} onClick={onPick}
                className={({ isActive }) => cn(
                  'group relative flex h-9 items-center gap-2.5 rounded-lg px-3 text-[13px] transition-colors',
                  isActive
                    ? 'bg-primary/[0.08] font-medium text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}>
                {({ isActive }) => (
                  <>
                    <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} />
                    <span className="truncate">{label}</span>
                    {isActive && <span aria-hidden className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

function Gate({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-5">
      <div className="w-full max-w-sm rounded-2xl border bg-card p-8 text-center shadow-sm">
        <img src="/favicon.png" alt="App Loka" width={56} height={56} className="mx-auto h-14 w-14 rounded-xl" />
        <h1 className="mt-5 text-xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{body}</p>
        <div className="mt-6 flex flex-col gap-2">{children}</div>
      </div>
    </div>
  );
}

/** Actionable hints for the sign-in failures that are really configuration problems. */
const AUTH_HINTS: Record<string, string> = {
  'auth/unauthorized-domain': 'Add this site\u2019s domain in Firebase Console \u2192 Authentication \u2192 Settings \u2192 Authorized domains, then try again.',
  'auth/operation-not-allowed': 'Enable the Google provider in Firebase Console \u2192 Authentication \u2192 Sign-in method.',
  'auth/popup-blocked': 'Allow popups for this site, then try again.',
  'auth/popup-closed-by-user': 'The sign-in popup was closed before finishing.',
  'auth/network-request-failed': 'Check that Authentication and Firestore are enabled for this Firebase project and reachable.',
};

export default function AdminApp() {
  const { user, isAdmin, loading, error, ownerEmail } = useAdmin();
  const dataError = useDataError();
  const [open, setOpen] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signing, setSigning] = useState(false);

  useEffect(() => {
    document.title = 'Admin — App Loka';
    let m = document.querySelector('meta[name="robots"]');
    if (!m) { m = document.createElement('meta'); m.setAttribute('name', 'robots'); document.head.appendChild(m); }
    m.setAttribute('content', 'noindex, nofollow');
  }, []);

  const login = async () => {
    setSigning(true); setAuthError('');
    try { await signInGoogle(); }
    catch (e) {
      const code = (e as { code?: string }).code ?? '';
      setAuthError([code, e instanceof Error ? e.message : 'Google sign-in failed'].filter(Boolean).join(' \u2014 '));
    } finally { setSigning(false); }
  };
  const authHint = AUTH_HINTS[authError.split(' \u2014 ')[0]];

  if (loading) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;

  if (!user) return (
    <Gate title="Admin sign in" body="Sign in with your Google account to manage App Loka.">
      {authError && (
        <div className="rounded-xl bg-destructive/10 p-3 text-left text-xs text-destructive">
          {authError}
          {authHint && <p className="mt-1 text-muted-foreground">{authHint}</p>}
        </div>
      )}
      <Button onClick={login} disabled={signing} className="h-11 rounded-full">{signing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Continue with Google</Button>
      <Button asChild variant="ghost" className="rounded-full"><Link to="/">Back to website</Link></Button>
    </Gate>
  );

  if (!isAdmin) return (
    <Gate title="Access denied" body={error ? `Couldn't verify access: ${error}` : `${user.email} is not an admin.`}>
      <p className="rounded-xl bg-muted p-3 text-left text-xs text-muted-foreground">
        {ownerEmail && ownerEmail !== user.email?.toLowerCase()
          ? <>The owner account for this website is <span className="font-medium text-foreground">{ownerEmail}</span>. Sign in with it, or have it add <span className="font-medium text-foreground">{user.email}</span> on the Admins page.</>
          : <>Sign in with an account that exists in the <span className="font-mono">admins</span> collection, or ask the owner to add you on the Admins page.</>}
      </p>
      <Button variant="outline" onClick={signOutAdmin} className="rounded-full">Sign out</Button>
    </Gate>
  );

  const foot = (
    <div className="mt-auto space-y-1 border-t pt-3">
      <Link to="/" target="_blank" className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
        <ExternalLink className="h-4 w-4" />View website
      </Link>
      <div className="flex items-center gap-2 px-2 pt-1">
        {user.photoURL ? <img src={user.photoURL} alt="" className="h-7 w-7 rounded-full" /> : <div className="h-7 w-7 rounded-full bg-muted" />}
        <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{user.email}</span>
        <button onClick={signOutAdmin} aria-label="Sign out" title="Sign out" className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"><LogOut className="h-4 w-4" /></button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-5 border-r bg-card px-3 py-4 md:flex">
        <Brand />
        <SideNav />
        {foot}
      </aside>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="flex w-72 flex-col gap-5 px-3 py-4">
          <SheetTitle asChild><div><Brand /></div></SheetTitle>
          <SideNav onPick={() => setOpen(false)} />
          {foot}
        </SheetContent>
      </Sheet>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-card/90 px-3 backdrop-blur md:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg p-2 hover:bg-muted"><Menu className="h-5 w-5" /></button>
          <span className="flex items-center gap-2 text-sm font-semibold"><img src="/favicon.png" alt="" width={22} height={22} className="h-[22px] w-[22px] rounded-md" />App Loka Admin</span>
          <Link to="/" target="_blank" aria-label="View website" className="ml-auto rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"><ExternalLink className="h-4 w-4" /></Link>
        </header>

        <main className="mx-auto max-w-6xl p-4 md:p-8">
          {dataError && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-medium">Could not read <span className="font-mono">{dataError.name}</span></p>
                <p className="text-xs text-muted-foreground">{dataError.message}</p>
                <p className="mt-1 text-xs text-muted-foreground">An empty list therefore means the read was rejected, not that there is no data. Check the Firestore security rules and that this account is an admin.</p>
              </div>
            </div>
          )}
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="products" element={<ListingManager category="Products" />} />
            <Route path="apps" element={<ListingManager category="Apps" />} />
            <Route path="games" element={<ListingManager category="Games" />} />
            <Route path="categories" element={<Categories />} />
            <Route path="items/:id" element={<ItemAnalytics />} />
            <Route path="blogs" element={<BlogManager />} />
            <Route path="blogs/new" element={<BlogEditor author={user.displayName ?? ''} />} />
            <Route path="blogs/:id" element={<BlogEditor author={user.displayName ?? ''} />} />
            <Route path="seo" element={<SeoPage />} />
            <Route path="ads" element={<AdsPage />} />
            <Route path="views" element={<ViewAnalytics />} />
            <Route path="ratings" element={<Ratings />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="admins" element={<Admins me={user.email!.toLowerCase()} />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </main>
      </div>
      <SitemapSync />
      <Toaster position="top-center" />
    </div>
  );
}
