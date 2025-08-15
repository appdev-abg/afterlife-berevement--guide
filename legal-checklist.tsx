import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Scale } from "lucide-react";
import { Link } from "wouter";
import { LegalChecklist } from "@/components/LegalChecklist";
import type { Task } from "@shared/schema";

export default function LegalChecklistPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch user tasks to populate checklist
  const { data: tasks = [], isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
    enabled: !!user,
    retry: (failureCount, error) => {
      if (error && isUnauthorizedError(error as Error)) {
        return false;
      }
      return failureCount < 3;
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-sage-400 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-sage-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div className="h-6 w-px bg-gray-300" />
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                  <Scale className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-gray-900">Legal Checklist</h1>
                  <p className="text-sm text-gray-600">Region-specific legal requirements and progress tracking</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                {user.firstName || user.email?.split('@')[0] || 'User'}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Page Description */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Scale className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-blue-900 mb-2">
                  Legal Requirements Checklist
                </h2>
                <p className="text-blue-800 text-sm leading-relaxed">
                  This comprehensive checklist helps you track all legal requirements specific to your region. 
                  It identifies potential missing information and allows you to download a complete PDF report 
                  for your records or to share with legal professionals.
                </p>
                <div className="mt-3 text-xs text-blue-700">
                  <strong>Features:</strong> Regional legal requirements • Progress tracking • PDF export • Missing item identification
                </div>
              </div>
            </div>
          </div>

          {/* Legal Checklist Component */}
          <LegalChecklist 
            userRegion={user.region || undefined}
            tasks={tasks}
          />

          {/* Help Information */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <h3 className="text-sm font-medium text-amber-900 mb-2">Important Legal Disclaimer</h3>
            <p className="text-xs text-amber-800 leading-relaxed">
              This checklist provides general guidance on common legal requirements and should not be considered 
              legal advice. Requirements may vary by jurisdiction and individual circumstances. Always consult with 
              qualified legal professionals for advice specific to your situation. The checklist is updated regularly 
              but laws and procedures may change.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}