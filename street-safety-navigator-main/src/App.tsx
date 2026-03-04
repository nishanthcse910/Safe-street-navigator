
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Index from "./pages/Index";
import Home from "./pages/Home";
import Report from "./pages/Report";
import PathInput from "./pages/PathInput";
import PathRisk from "./pages/PathRisk";
import LiveMap from "./pages/LiveMap";
import ReportHistory from "./pages/ReportHistory";
import Chatbot from "./pages/Chatbot";
import Emergency from "./pages/Emergency";
import Settings from "./pages/Settings";
import MapInput from "./pages/MapInput";
import About from "./pages/About";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import SOS from "./pages/SOS";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/home" element={<Home />} />
              <Route path="/report" element={<Report />} />
              <Route path="/path-input" element={<PathInput />} />
              <Route path="/path-risk" element={<PathRisk />} />
              <Route path="/live-map" element={<LiveMap />} />
              <Route path="/report-history" element={<ReportHistory />} />
              <Route path="/map-input" element={<MapInput />} />
              <Route path="/chatbot" element={<Chatbot />} />
              <Route path="/emergency" element={<Emergency />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/about" element={<About />} />
              <Route path="/admin-login" element={<AdminLogin />} />
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
              <Route path="/sos" element={<SOS />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
