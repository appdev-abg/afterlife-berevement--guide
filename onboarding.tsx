import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import OnboardingWizard from "@/components/OnboardingWizard";
import { Link } from "wouter";

export default function OnboardingPage() {
  const { user, isAuthenticated, isLoading } = useAuth();

  // Redirect unauthenticated users
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = '/api/login';
    }
  }, [isAuthenticated, isLoading]);

  if (isLoading || !isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sage-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <OnboardingWizard
      isOpen={true}
      onClose={() => {
        // Redirect to dashboard after onboarding
        window.location.href = '/';
      }}
      onComplete={() => {
        // Redirect to dashboard after completion
        window.location.href = '/';
      }}
    />
  );
}