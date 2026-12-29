import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SiteProvider } from "@/hooks/useSite";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index.tsx";
import PublicLayout from "./pages/PublicLayout";
import Cabins from "./pages/Cabins";
import Activities from "./pages/Activities";
import Contact from "./pages/Contact";
import ActivityDetail from "./pages/ActivityDetail";
import { About, Groups, Caravan, Prices, Faq, Directions, Weather, Gallery } from "./pages/GuestPages";
import CabinDetail from "./pages/CabinDetail.tsx";
import AdminLogin from "./pages/AdminLogin.tsx";
import AdminLayout from "./pages/AdminLayout.tsx";
import AdminDashboard from "./pages/AdminDashboard.tsx";
import AdminBookings from "./pages/AdminBookings.tsx";
import AdminCabins from "./pages/AdminCabins.tsx";
import AdminContent from "./pages/AdminContent.tsx";
import AdminActivities from "./pages/AdminActivities";
import AdminSettings from "./pages/AdminSettings";
import NotFound from "./pages/NotFound.tsx";
import LegacyPage from "./pages/LegacyPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <SiteProvider><AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Index />} />
              <Route path="/stugor" element={<Cabins />} />
              <Route path="/aktiviteter" element={<Activities />} />
              <Route path="/aktiviteter/vinter" element={<Activities initialSeason="Vinter" />} />
              <Route path="/aktiviteter/:slug" element={<ActivityDetail />} />
              <Route path="/om-oss" element={<About />} />
              <Route path="/gruppboende" element={<Groups />} />
              <Route path="/husvagnsplatser" element={<Caravan />} />
              <Route path="/priser" element={<Prices />} />
              <Route path="/bra-att-veta" element={<Faq />} />
              <Route path="/hitta-hit" element={<Directions />} />
              <Route path="/vader-vaglag" element={<Weather />} />
              <Route path="/galleri" element={<Gallery />} />
              <Route path="/html/:legacyFile" element={<LegacyPage />} />
              <Route path="/kontakt" element={<Contact />} />
              <Route path="/stuga/:slug" element={<CabinDetail />} />
            </Route>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="cabins" element={<AdminCabins />} />
              <Route path="content" element={<AdminContent />} />
              <Route path="activities" element={<AdminActivities />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider></SiteProvider>
  </QueryClientProvider>
);

export default App;
