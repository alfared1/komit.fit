import { RouterProvider, createRouter, createRoute, createRootRoute } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import LandingPage from './pages/LandingPage';
import ChallengeGallery from './pages/ChallengeGallery';
import ChallengeDetail from './pages/ChallengeDetail';
import UserDashboard from './pages/UserDashboard';
import NewChallengeForm from './pages/NewChallengeForm';
import Layout from './components/Layout';

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
});

const galleryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/tantangan',
  component: ChallengeGallery,
});

const detailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/tantangan/$challengeId',
  component: ChallengeDetail,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  component: UserDashboard,
});

const newChallengeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/pakta-baru',
  component: NewChallengeForm,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  galleryRoute,
  detailRoute,
  dashboardRoute,
  newChallengeRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}
