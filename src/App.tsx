import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import PremiumLanding from "./pages/PremiumLanding";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import GenerateData from "./pages/GenerateData";
import Analytics from "./pages/Analytics";
import MLFeatures from "./pages/MLFeatures";
import Exports from "./pages/Exports";
import Billing from "./pages/Billing";
import BillingPayment from "./pages/BillingPayment";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public routes */}
        <Route path="/" element={<PremiumLanding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Dashboard routes - should be protected in production */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard/generate" element={<GenerateData />} />
        <Route path="/dashboard/analytics" element={<Analytics />} />
        <Route path="/dashboard/ml" element={<MLFeatures />} />
        <Route path="/dashboard/exports" element={<Exports />} />
        <Route path="/dashboard/billing" element={<Billing />} />
        <Route path="/dashboard/billing/payment" element={<BillingPayment />} />
        <Route path="/dashboard/settings" element={<Settings />} />
        
        {/* Catch-all */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AnimatedRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
