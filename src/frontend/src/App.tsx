import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Header } from "./components/Header";
import { ProfileSetupModal } from "./components/ProfileSetupModal";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useCallerUserProfile } from "./hooks/useQueries";
import { ChannelPage } from "./pages/ChannelPage";
import { CreatorStudioPage } from "./pages/CreatorStudioPage";
import { HomePage } from "./pages/HomePage";
import { UploadPage } from "./pages/UploadPage";
import { WatchPage } from "./pages/WatchPage";

function Footer() {
  const year = new Date().getFullYear();
  const utm = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;
  return (
    <footer className="border-t border-border/50 mt-16 py-8 px-4 md:px-6">
      <div className="max-w-screen-xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <img
            src="/assets/generated/buzicast-logo.dim_240x60.png"
            alt="BuziCast"
            className="h-6 w-auto opacity-70"
          />
        </div>
        <p>
          © {year}. Built with ❤️ using{" "}
          <a
            href={utm}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </footer>
  );
}

function ProfileSetupWrapper() {
  const { identity } = useInternetIdentity();
  const { data: profile, isLoading } = useCallerUserProfile();
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (identity && !isLoading && profile === null) {
      setShowModal(true);
    }
  }, [identity, isLoading, profile]);

  return (
    <ProfileSetupModal
      open={showModal}
      onComplete={() => setShowModal(false)}
    />
  );
}

function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
      <ProfileSetupWrapper />
      <Toaster />
    </div>
  );
}

const rootRoute = createRootRoute({
  component: Layout,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : undefined,
  }),
});

const watchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/watch/$videoId",
  component: WatchPage,
});

const uploadRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/upload",
  component: UploadPage,
});

const channelRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/channel/$userId",
  component: ChannelPage,
});

const creatorStudioRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/creator-studio",
  component: CreatorStudioPage,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  watchRoute,
  uploadRoute,
  channelRoute,
  creatorStudioRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
