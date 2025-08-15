import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Donate from "@/pages/donate";
import AcceptInvite from "@/pages/accept-invite";

import Documents from "@/pages/documents";
import DocumentScanner from "@/pages/document-scanner";
import UserGuide from "@/pages/user-guide";
import YourDocuments from "@/pages/your-documents";
import Donations from "@/pages/donations";
import OnboardingPage from "@/pages/onboarding";
import LegalChecklistPage from "@/pages/legal-checklist";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();

  // Scroll to top when route changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <Switch>
      {isLoading ? (
        <Route path="/" component={Landing} />
      ) : !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/donate" component={Donate} />
          <Route path="/accept-invite/:token" component={AcceptInvite} />
          <Route path="/document-scanner" component={DocumentScanner} />
        </>
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/landing" component={Landing} />
          <Route path="/donate" component={Donate} />
          <Route path="/accept-invite/:token" component={AcceptInvite} />

          <Route path="/documents" component={Documents} />
          <Route path="/document-scanner" component={DocumentScanner} />
          <Route path="/user-guide" component={UserGuide} />
          <Route path="/your-documents" component={YourDocuments} />
          <Route path="/donations" component={Donations} />
          <Route path="/onboarding" component={OnboardingPage} />
          <Route path="/legal-checklist" component={LegalChecklistPage} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
