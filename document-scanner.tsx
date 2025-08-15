import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { DocumentScanner } from "@/components/DocumentScanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SupportiveTooltip } from "@/components/SupportiveTooltip";
import { tooltipContent } from "@/lib/tooltipContent";
import { 
  FileText, 
  Scan, 
  History, 
  Camera,
  CheckCircle,
  Clock,
  XCircle,
  ArrowLeft
} from "lucide-react";
import { Link } from "wouter";
import type { OcrDocument } from "@shared/schema";

export default function DocumentScannerPage() {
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

  // Fetch OCR documents
  const { data: documents = [], isLoading: documentsLoading, refetch } = useQuery<OcrDocument[]>({
    queryKey: ["/api/ocr-documents"],
    enabled: !!user,
    retry: (failureCount, error) => {
      if (error && isUnauthorizedError(error as Error)) {
        return false;
      }
      return failureCount < 3;
    },
    refetchInterval: 5000, // Poll every 5 seconds for processing updates
  });

  const handleDocumentProcessed = (document: OcrDocument) => {
    refetch();
  };

  const handleDocumentDeleted = (documentId: string) => {
    refetch();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'processing':
        return <Clock className="w-4 h-4 text-blue-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDocumentType = (type: string) => {
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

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

  const processingDocuments = documents.filter(doc => doc.status === 'processing');
  const completedDocuments = documents.filter(doc => doc.status === 'completed');
  const failedDocuments = documents.filter(doc => doc.status === 'failed');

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
                <div className="w-10 h-10 bg-sage-400 rounded-lg flex items-center justify-center">
                  <Scan className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-semibold text-gray-900">Document Scanner</h1>
                    <SupportiveTooltip 
                      content={tooltipContent.documentScanner}
                      side="right"
                    />
                  </div>
                  <p className="text-sm text-gray-600">Scan and extract data from documents</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                {documents.length} documents scanned
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col gap-8">
          {/* Left Column: Scanner */}
          <div className="lg:col-span-2 space-y-6">
            <DocumentScanner 
              onDocumentProcessed={handleDocumentProcessed}
              onDocumentDeleted={handleDocumentDeleted}
            />

            {/* Processing Documents */}
            {processingDocuments.length > 0 && (
              <Card>
                <CardHeader className="flex flex-col space-y-1.5 p-6 bg-[#dfdaf8]">
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-blue-500" />
                    <span>Processing ({processingDocuments.length})</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-0 space-y-4 bg-[#dfdaf8]">
                  {processingDocuments.map((document) => (
                    <DocumentScanner
                      key={document.id}
                      document={document}
                      onDocumentProcessed={handleDocumentProcessed}
                      onDocumentDeleted={handleDocumentDeleted}
                    />
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Recent Documents */}
            {completedDocuments.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <History className="w-5 h-5 text-sage-600" />
                    <span>Recent Documents ({completedDocuments.length})</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {completedDocuments.slice(0, 5).map((document) => (
                    <DocumentScanner
                      key={document.id}
                      document={document}
                      onDocumentProcessed={handleDocumentProcessed}
                      onDocumentDeleted={handleDocumentDeleted}
                    />
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Failed Documents */}
            {failedDocuments.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <XCircle className="w-5 h-5 text-red-500" />
                    <span>Failed Processing ({failedDocuments.length})</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {failedDocuments.map((document) => (
                    <DocumentScanner
                      key={document.id}
                      document={document}
                      onDocumentProcessed={handleDocumentProcessed}
                      onDocumentDeleted={handleDocumentDeleted}
                    />
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column: Info & Help */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-sage-600" />
                  <span>Scanner Stats</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Scanned</span>
                  <Badge variant="secondary">{documents.length}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Completed</span>
                  <Badge className="bg-green-100 text-green-800">{completedDocuments.length}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Processing</span>
                  <Badge className="bg-blue-100 text-blue-800">{processingDocuments.length}</Badge>
                </div>
                {failedDocuments.length > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Failed</span>
                    <Badge variant="destructive">{failedDocuments.length}</Badge>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Supported Documents */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Camera className="w-5 h-5 text-sage-600" />
                  <span>Supported Documents</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="space-y-1 text-sm">
                  <p className="font-medium text-sage-700">Legal Documents:</p>
                  <ul className="text-gray-600 space-y-1 ml-3">
                    <li>• Death Certificates</li>
                    <li>• Birth Certificates</li>
                    <li>• Marriage Certificates</li>
                    <li>• Wills & Testaments</li>
                  </ul>
                </div>
                <div className="space-y-1 text-sm">
                  <p className="font-medium text-sage-700">Financial Documents:</p>
                  <ul className="text-gray-600 space-y-1 ml-3">
                    <li>• Bank Statements</li>
                    <li>• Insurance Policies</li>
                    <li>• Property Deeds</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Tips */}
            <Card>
              <CardHeader>
                <CardTitle>Scanning Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-gray-600">
                <p>• Ensure good lighting and clear focus</p>
                <p>• Keep documents flat and straight</p>
                <p>• Use high resolution images for best results</p>
                <p>• Avoid shadows and glare</p>
                <p>• Supported formats: JPG, PNG, GIF</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}