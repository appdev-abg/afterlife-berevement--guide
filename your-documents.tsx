import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, Scan, User, LogOut, Heart } from "lucide-react";
import { Link } from "wouter";
import { DocumentStorage } from "@/components/DocumentStorage";

export default function YourDocuments() {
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

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-sage-400 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 font-sans leading-relaxed w-full max-w-full overflow-x-hidden">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-sage-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2 lg:space-x-3 hover:opacity-80 transition-opacity">
              <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-sage-400 to-sage-500 rounded-xl flex items-center justify-center shadow-lg">
                <Heart className="w-5 h-5 lg:w-7 lg:h-7 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg lg:text-xl font-bold text-gray-900">Afterlife</h1>
                <p className="text-xs lg:text-sm text-gray-600 font-medium">Bereavement Guide</p>
              </div>
              <div className="sm:hidden">
                <h1 className="text-lg font-bold text-gray-900">Afterlife</h1>
              </div>
            </Link>
            <div className="flex items-center space-x-2 lg:space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="flex items-center gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Back to Dashboard</span>
                </Button>
              </Link>
              
              <div className="flex items-center space-x-2 lg:space-x-3">
                {/* User Profile Section */}
                <div className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-sage-100 flex items-center justify-center">
                    {user.profileImageUrl ? (
                      <img 
                        src={user.profileImageUrl} 
                        alt="Profile" 
                        className="w-8 h-8 lg:w-9 lg:h-9 rounded-full object-cover" 
                      />
                    ) : (
                      <User className="w-4 h-4 lg:w-5 lg:h-5 text-sage-600" />
                    )}
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium text-gray-900">
                      {user.firstName || user.email?.split('@')[0] || 'User'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {user.email}
                    </p>
                  </div>
                </div>
                
                {/* Logout Button */}
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={async () => {
                    toast({
                      title: "Logging out...",
                      description: "See you next time",
                    });
                    
                    try {
                      // Call logout API first
                      await apiRequest("POST", "/api/logout", {});
                      
                      // Force reload to landing page
                      window.location.href = '/';
                    } catch (error) {
                      // If API call fails, still redirect to clear session
                      window.location.href = '/api/logout';
                    }
                  }}
                  className="p-2 lg:p-3 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg touch-target transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4 lg:w-5 lg:h-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 mobile-bottom-padding w-full">
        {/* Page Header */}
        <div className="bg-gradient-to-r from-sage-50 to-softblue-50 rounded-lg sm:rounded-xl p-3 sm:p-6 lg:p-8 mb-4 sm:mb-6 lg:mb-8 border border-sage-100">
          <div className="max-w-3xl">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-sage-100 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-sage-600" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">
                  Your Documents
                </h2>
                <p className="text-sm sm:text-base text-gray-700">
                  Manage and access your important documents and cloud storage
                </p>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Link href="/document-scanner">
                <Button variant="outline" className="flex items-center gap-2 text-xs sm:text-sm bg-pastel-green-50 hover:bg-pastel-green-100 border-pastel-green-200">
                  <Scan className="w-4 h-4" />
                  <span>Document Scanner</span>
                </Button>
              </Link>
              <Link href="/documents">
                <Button variant="outline" className="flex items-center gap-2 text-xs sm:text-sm bg-beige-50 hover:bg-beige-100 border-beige-200">
                  <FileText className="w-4 h-4" />
                  <span>Legacy Documents</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Document Storage Section */}
        <div className="max-w-4xl mx-auto">
          <DocumentStorage />
        </div>
      </main>
    </div>
  );
}