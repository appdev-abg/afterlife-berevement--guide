import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, Scan, LogOut, User } from "lucide-react";
import { Link } from "wouter";
import { DocumentStorage } from "@/components/DocumentStorage";

export default function Documents() {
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

  // Early returns after all hooks are called
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sage-50 to-softblue-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-sage-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sage-50 to-softblue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="flex items-center space-x-2">
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Dashboard</span>
                </Button>
              </Link>
              <div className="h-6 w-px bg-gray-200"></div>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-sage-400 to-sage-500 rounded-xl flex items-center justify-center shadow-lg">
                  <FileText className="w-5 h-5 lg:w-7 lg:h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Document Center</h1>
                  <p className="text-sm text-gray-600 font-medium">Access and manage your important documents</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Link href="/document-scanner">
                <Button variant="outline" className="flex items-center space-x-2">
                  <Scan className="w-4 h-4" />
                  <span>Document Scanner</span>
                </Button>
              </Link>
              <div className="flex items-center space-x-3">
                {/* User Profile Section */}
                <div className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-sage-100 flex items-center justify-center">
                    {user.profileImageUrl ? (
                      <img 
                        src={user.profileImageUrl} 
                        alt="Profile" 
                        className="w-8 h-8 rounded-full object-cover" 
                      />
                    ) : (
                      <User className="w-4 h-4 text-sage-600" />
                    )}
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {user.firstName || user.email?.split('@')[0] || 'User'}
                  </span>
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
                  className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-sage-50 to-softblue-50 rounded-xl p-6 mb-8 border border-sage-100">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              Document Management Center
            </h2>
            <p className="text-gray-700 mb-4 leading-relaxed">
              Access your important documents from cloud storage accounts or scan new documents for processing. 
              Connect your Google Drive, Dropbox, OneDrive, or iCloud to securely access death certificates, 
              wills, insurance policies, and other essential bereavement documents.
            </p>
            
            <div className="flex flex-wrap items-center gap-6 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-gray-600">Secure cloud access</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                <span className="text-gray-600">OCR document scanning</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
                <span className="text-gray-600">Privacy protected</span>
              </div>
            </div>
          </div>
        </div>

        {/* Document Management Grid */}
        <div className="flex flex-col gap-8">
          {/* Main Document Storage */}
          <div className="lg:col-span-2">
            <DocumentStorage />
          </div>

          {/* Quick Actions Sidebar */}
          <div className="space-y-6">
            {/* Document Scanner Card */}
            <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
              <CardHeader className="px-6 py-4 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100">
                <CardTitle className="flex items-center space-x-3">
                  <div className="p-2 bg-amber-500 rounded-lg">
                    <Scan className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Document Scanner</h3>
                    <p className="text-sm text-gray-600">AI-powered OCR processing</p>
                  </div>
                </CardTitle>
              </CardHeader>
              
              <CardContent className="p-6">
                <p className="text-gray-600 mb-4">
                  Scan and extract data from death certificates, wills, insurance policies, 
                  and other important documents using advanced OCR technology.
                </p>
                
                <div className="space-y-2 text-sm text-gray-500 mb-4">
                  <p>✓ Extract structured data automatically</p>
                  <p>✓ Support for multiple document types</p>
                  <p>✓ High accuracy text recognition</p>
                  <p>✓ Secure processing and storage</p>
                </div>
                
                <Link href="/document-scanner">
                  <Button className="w-full bg-beige-500 hover:bg-beige-600 text-white">
                    <Scan className="w-4 h-4 mr-2" />
                    Open Scanner
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Help & Support Card */}
            <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
              <CardHeader className="px-6 py-4 bg-gradient-to-r from-softblue-50 to-indigo-50 border-b border-blue-100">
                <CardTitle className="flex items-center space-x-3">
                  <div className="p-2 bg-softblue-500 rounded-lg">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Document Help</h3>
                    <p className="text-sm text-gray-600">Tips and guidance</p>
                  </div>
                </CardTitle>
              </CardHeader>
              
              <CardContent className="p-6">
                <div className="space-y-3 text-sm">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">Essential Documents:</h4>
                    <ul className="text-gray-600 space-y-1">
                      <li>• Death certificates (multiple copies)</li>
                      <li>• Will and testament</li>
                      <li>• Insurance policies</li>
                      <li>• Bank statements</li>
                      <li>• Property deeds</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">Cloud Storage Tips:</h4>
                    <ul className="text-gray-600 space-y-1">
                      <li>• Organize documents in dedicated folders</li>
                      <li>• Use descriptive file names</li>
                      <li>• Keep backup copies in multiple locations</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}