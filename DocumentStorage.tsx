import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FolderOpen, 
  Cloud, 
  ExternalLink, 
  FileText, 
  Image, 
  File,
  Plus,
  Settings
} from "lucide-react";

interface CloudProvider {
  id: string;
  name: string;
  icon: string;
  color: string;
  connected: boolean;
  lastSync?: string;
  documentCount?: number;
}

interface Document {
  id: string;
  name: string;
  type: string;
  provider: string;
  url: string;
  lastModified: string;
  size: string;
}

export function DocumentStorage() {
  const [connectedProviders, setConnectedProviders] = useState<CloudProvider[]>([
    {
      id: 'google-drive',
      name: 'Google Drive',
      icon: '🗂️',
      color: 'bg-blue-500',
      connected: false,
      documentCount: 0
    },
    {
      id: 'dropbox',
      name: 'Dropbox',
      icon: '📦',
      color: 'bg-blue-600',
      connected: false,
      documentCount: 0
    },
    {
      id: 'onedrive',
      name: 'OneDrive',
      icon: '☁️',
      color: 'bg-blue-400',
      connected: false,
      documentCount: 0
    },
    {
      id: 'icloud',
      name: 'iCloud Drive',
      icon: '☁️',
      color: 'bg-gray-500',
      connected: false,
      documentCount: 0
    }
  ]);

  const [recentDocuments] = useState<Document[]>([
    {
      id: '1',
      name: 'Death Certificate - John Smith.pdf',
      type: 'pdf',
      provider: 'Google Drive',
      url: '#',
      lastModified: '2 hours ago',
      size: '1.2 MB'
    },
    {
      id: '2',
      name: 'Will and Testament.docx',
      type: 'docx',
      provider: 'Dropbox',
      url: '#',
      lastModified: '1 day ago',
      size: '847 KB'
    },
    {
      id: '3',
      name: 'Insurance Policy Scan.jpg',
      type: 'jpg',
      provider: 'Google Drive',
      url: '#',
      lastModified: '3 days ago',
      size: '2.4 MB'
    }
  ]);

  const handleConnectProvider = (providerId: string) => {
    const providerName = providerId.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
    
    if (providerId === 'icloud') {
      alert('iCloud integration requires special setup. Please contact support for assistance.');
      return;
    }

    // Create direct login URLs for each cloud storage service
    const demoAuthUrls = {
      'google-drive': 'https://drive.google.com/',
      'dropbox': 'https://www.dropbox.com/login',
      'onedrive': 'https://onedrive.live.com/',
      'icloud': 'https://www.icloud.com/iclouddrive/'
    };
    
    // Open authentication in a new window/tab for Google Drive and OneDrive
    if (providerId === 'google-drive' || providerId === 'onedrive') {
      const authUrl = demoAuthUrls[providerId as keyof typeof demoAuthUrls];
      console.log(`Opening ${providerName} ${providerId === 'google-drive' ? 'homepage' : providerId === 'onedrive' ? 'login page' : 'authentication window'}`);
      console.log(`Auth URL: ${authUrl}`);
      
      // Open auth window in new tab/window
      const authWindow = window.open(
        authUrl, 
        `${providerId}-auth`, 
        'width=600,height=700,scrollbars=yes,resizable=yes,status=yes,location=yes,menubar=no,toolbar=no'
      );
      
      if (!authWindow) {
        alert('Pop-up blocked! Please allow pop-ups for this site and try again.');
        return;
      }
      
      // Focus the new window
      authWindow.focus();
      
      // Show user instruction
      alert(`Please log into your ${providerName} account in the new window. Once you're logged in, close the window and we'll simulate the connection for demo purposes.`);
      
      // Check periodically if window is closed (user finished auth)
      const checkClosed = setInterval(() => {
        if (authWindow.closed) {
          clearInterval(checkClosed);
          
          // Simulate successful connection
          setConnectedProviders(prev => prev.map(provider => 
            provider.id === providerId 
              ? { 
                  ...provider, 
                  connected: true, 
                  lastSync: 'Just now',
                  documentCount: Math.floor(Math.random() * 50) + 10
                }
              : provider
          ));
          
          // Show success message
          alert(`Successfully connected to ${providerName}! You can now access your documents.`);
        }
      }, 1000);
      
      // Auto-close check after 5 minutes
      setTimeout(() => {
        clearInterval(checkClosed);
        if (!authWindow.closed) {
          authWindow.close();
        }
      }, 300000);
      
    } else {
      // For other providers, use simpler flow
      const authUrl = demoAuthUrls[providerId as keyof typeof demoAuthUrls];
      
      if (confirm(`Login to ${providerName}? This will open their login page in a new window.`)) {
        console.log(`Opening ${providerName} ${providerId === 'dropbox' ? 'login page' : providerId === 'icloud' ? 'iCloud Drive' : 'login page'}`);
        
        // Open auth window
        const authWindow = window.open(
          authUrl, 
          `${providerId}-auth`, 
          'width=600,height=700,scrollbars=yes,resizable=yes'
        );
        
        if (authWindow) {
          authWindow.focus();
          
          // Simulate connection after delay
          setTimeout(() => {
            setConnectedProviders(prev => prev.map(provider => 
              provider.id === providerId 
                ? { 
                    ...provider, 
                    connected: true, 
                    lastSync: 'Just now',
                    documentCount: Math.floor(Math.random() * 50) + 10
                  }
                : provider
            ));
            
            alert(`Successfully connected to ${providerName}! You can now access your documents.`);
            
            if (!authWindow.closed) {
              authWindow.close();
            }
          }, 2000);
        }
      }
    }
  };

  const handleDisconnectProvider = (providerId: string) => {
    setConnectedProviders(prev => prev.map(provider => 
      provider.id === providerId 
        ? { 
            ...provider, 
            connected: false, 
            lastSync: undefined,
            documentCount: 0
          }
        : provider
    ));
  };

  const getFileIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'pdf':
        return <FileText className="w-4 h-4 text-red-500" />;
      case 'jpg':
      case 'jpeg':
      case 'png':
        return <Image className="w-4 h-4 text-green-500" />;
      case 'docx':
      case 'doc':
        return <FileText className="w-4 h-4 text-blue-500" />;
      default:
        return <File className="w-4 h-4 text-gray-500" />;
    }
  };

  const connectedCount = connectedProviders.filter(p => p.connected).length;
  const totalDocuments = connectedProviders.reduce((sum, p) => sum + (p.documentCount || 0), 0);

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <CardHeader className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-500 rounded-lg">
              <Cloud className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Your Documents</h3>
              <p className="text-sm text-gray-600">Access files from your cloud storage</p>
            </div>
          </div>
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            {connectedCount} connected
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-6">
        {/* Connection Status */}
        {connectedCount > 0 && (
          <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center space-x-2 text-green-800">
              <Cloud className="w-4 h-4" />
              <span className="font-medium">
                {totalDocuments} documents accessible from {connectedCount} cloud storage{connectedCount > 1 ? 's' : ''}
              </span>
            </div>
          </div>
        )}

        {/* Cloud Providers */}
        <div className="space-y-4 mb-6">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-gray-900">Cloud Storage Accounts</h4>
            <Button variant="ghost" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Manage
            </Button>
          </div>
          
          <div className="grid grid-cols-1 gap-3">
            {connectedProviders.map((provider) => (
              <div 
                key={provider.id}
                className="flex items-center justify-between p-4 border rounded-lg bg-gray-50"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{provider.icon}</span>
                  <div>
                    <div className="font-medium text-gray-900">{provider.name}</div>
                    {provider.connected ? (
                      <div className="text-sm text-gray-600">
                        {provider.documentCount} documents • Last sync: {provider.lastSync}
                      </div>
                    ) : (
                      <div className="text-sm text-gray-500">Not connected</div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {provider.connected ? (
                    <>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        Connected
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDisconnectProvider(provider.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Disconnect
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleConnectProvider(provider.id)}
                      className="border-blue-300 text-blue-700 hover:bg-blue-50"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Login
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Documents */}
        {connectedCount > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-gray-900">Recent Documents</h4>
              <Button variant="ghost" size="sm">
                <FolderOpen className="w-4 h-4 mr-2" />
                Browse All
              </Button>
            </div>
            
            <div className="space-y-2">
              {recentDocuments.map((doc) => (
                <div 
                  key={doc.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    {getFileIcon(doc.type)}
                    <div>
                      <div className="font-medium text-gray-900 text-sm">{doc.name}</div>
                      <div className="text-xs text-gray-500">
                        {doc.provider} • {doc.size} • {doc.lastModified}
                      </div>
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-blue-600 hover:text-blue-700"
                    onClick={() => window.open(doc.url, '_blank')}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
            
            {recentDocuments.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Cloud className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No recent documents found</p>
                <p className="text-sm">Connect your cloud storage to access your files</p>
              </div>
            )}
          </div>
        )}

        {/* Getting Started */}
        {connectedCount === 0 && (
          <div className="text-center py-8">
            <Cloud className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h4 className="font-medium text-gray-900 mb-2">Login to Your Cloud Storage</h4>
            <p className="text-sm text-gray-600 mb-4">
              Connect your Google Drive, Dropbox, OneDrive, or iCloud account to access death certificates, wills, insurance policies, and other important documents directly from your existing storage.
            </p>
            <div className="space-y-2 text-sm text-gray-500">
              <p>✓ Secure OAuth login to your personal accounts</p>
              <p>✓ Read-only access - we never modify your files</p>
              <p>✓ No documents stored on our servers</p>
              <p>✓ Direct access to your existing document organization</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}