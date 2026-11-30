import { lazy, Suspense } from "react";
import { OfflineOverlay } from "@/components/OfflineOverlay";
import { UpdateAvailableBanner } from "@/components/UpdateAvailableBanner";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { GameProvider } from "@/contexts/GameContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useAbilityRegistry } from '@/hooks/useAbilityRegistry';
import { useClassRegistry } from "@/hooks/useClassRegistry";
import { useRaceRegistry } from "@/hooks/useRaceRegistry";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { UnsupportedDeviceScreen } from "@/components/UnsupportedDeviceScreen";
import { isCurrentDeviceUnsupported } from "@/shared/device/support";


const GameRoute = lazy(() => import("./pages/GameRoute"));
const AdminRoute = lazy(() => import("./pages/AdminRoute"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const GalleryPage = lazy(() => import("./pages/GalleryPage"));
const OAuthConsentPage = lazy(() => import("./pages/OAuthConsent"));

const queryClient = new QueryClient();

const LoadingFallback = () => (
  <div className="flex min-h-screen items-center justify-center parchment-bg">
    <p className="font-display text-primary text-glow animate-pulse">Loading...</p>
  </div>
);

const SupportedApp = () => {
  // Load configurable class rows into the shared class registry.
  useClassRegistry();
  // Load configurable race rows into the shared race registry.
  useRaceRegistry();
  // Load configurable ability rows into the shared ability registry.
  useAbilityRegistry();
  return (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <OfflineOverlay />
      <UpdateAvailableBanner />
      <BrowserRouter>
        <GameProvider>
          <ErrorBoundary>
            <Suspense fallback={<LoadingFallback />}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/game" element={<GameRoute />} />
                <Route path="/admin" element={<AdminRoute />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/.lovable/oauth/consent" element={<OAuthConsentPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </GameProvider>
      </BrowserRouter>

    </TooltipProvider>
  </QueryClientProvider>
  );
};

// Phones are refused before login, registries or routing load.
const App = () => (isCurrentDeviceUnsupported() ? <UnsupportedDeviceScreen /> : <SupportedApp />);

export default App;
