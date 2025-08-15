import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  CheckCircle, 
  Users, 
  FileText, 
  Cloud, 
  Heart, 
  MapPin, 
  Search,
  Settings,
  ArrowRight,
  Info,
  Shield,
  Clock
} from "lucide-react";
import { Link } from "wouter";

export default function UserGuide() {
  const sections = [
    {
      id: "getting-started",
      title: "Getting Started",
      icon: <BookOpen className="w-5 h-5" />,
      color: "bg-blue-500",
      description: "Set up your account and select your region"
    },
    {
      id: "task-management",
      title: "Managing Tasks",
      icon: <CheckCircle className="w-5 h-5" />,
      color: "bg-green-500", 
      description: "Organize and track your bereavement tasks"
    },
    {
      id: "family-collaboration",
      title: "Family Collaboration",
      icon: <Users className="w-5 h-5" />,
      color: "bg-purple-500",
      description: "Invite family members and share responsibilities"
    },
    {
      id: "document-management",
      title: "Document Management",
      icon: <FileText className="w-5 h-5" />,
      color: "bg-orange-500",
      description: "Scan documents and connect cloud storage"
    },
    {
      id: "cloud-storage",
      title: "Cloud Storage",
      icon: <Cloud className="w-5 h-5" />,
      color: "bg-indigo-500",
      description: "Access files from Google Drive, Dropbox, and more"
    },
    {
      id: "regional-resources",
      title: "Regional Resources",
      icon: <MapPin className="w-5 h-5" />,
      color: "bg-teal-500",
      description: "Find local support services and professionals"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile-Optimized Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
          <div className="flex items-center justify-between">
            <div className="flex-1 mr-4">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">User Guide</h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">Complete guide to using the Afterlife bereavement platform</p>
            </div>
            <Link href="/">
              <Button variant="outline" className="touch-target mobile-button-spacing">
                <span className="hidden sm:inline">Back to Dashboard</span>
                <span className="sm:hidden">Back</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-8 mobile-bottom-padding">
        {/* Quick Navigation */}
        <Card className="mb-6 sm:mb-8 mobile-card-spacing">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-lg sm:text-xl">
              <Search className="w-5 h-5" />
              <span>Quick Navigation</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3 sm:gap-4">
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="flex items-center space-x-3 p-4 sm:p-3 rounded-lg border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-colors touch-target"
                >
                  <div className={`p-2 ${section.color} rounded-lg`}>
                    {section.icon}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900 mobile-text-base">{section.title}</div>
                    <div className="text-sm text-gray-600 mt-1">{section.description}</div>
                  </div>
                </a>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Getting Started */}
        <Card id="getting-started" className="mb-6 sm:mb-8 mobile-card-spacing">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <div className="p-2 bg-blue-500 rounded-lg">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span>Getting Started</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center space-x-2 mb-2">
                <Info className="w-4 h-4 text-blue-600" />
                <span className="font-medium text-blue-900">Welcome to Afterlife</span>
              </div>
              <p className="text-blue-800 text-sm">
                This platform helps you navigate the administrative, legal, and emotional challenges 
                following the loss of a loved one. Everything is organized by your location to ensure 
                you get the right guidance for your region.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">First Steps:</h3>
              
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <Badge className="bg-blue-100 text-blue-800">1</Badge>
                  <div>
                    <h4 className="font-medium text-gray-900">Select Your Region</h4>
                    <p className="text-gray-600 text-sm">
                      Choose your country and state/province from the region selector. This ensures 
                      you see the correct legal requirements and local resources.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Badge className="bg-blue-100 text-blue-800">2</Badge>
                  <div>
                    <h4 className="font-medium text-gray-900">Review Your Tasks</h4>
                    <p className="text-gray-600 text-sm">
                      The system automatically creates region-specific tasks covering legal requirements, 
                      funeral arrangements, estate management, and essential life management.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Badge className="bg-blue-100 text-blue-800">3</Badge>
                  <div>
                    <h4 className="font-medium text-gray-900">Invite Family Members</h4>
                    <p className="text-gray-600 text-sm">
                      Share the workload by inviting family members to collaborate on tasks and 
                      keep everyone informed of progress.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Task Management */}
        <Card id="task-management" className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <div className="p-2 bg-green-500 rounded-lg">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
              <span>Managing Tasks</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Task Categories</h3>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-red-700">Legal Tasks</div>
                    <div className="text-sm text-gray-600">Death certificates, probate, legal notifications</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-purple-700">Funeral Tasks</div>
                    <div className="text-sm text-gray-600">Arrangements, ceremonies, memorial services</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-blue-700">Estate Tasks</div>
                    <div className="text-sm text-gray-600">Financial accounts, assets, inheritance</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-teal-700">Universal Tasks</div>
                    <div className="text-sm text-gray-600">Essential life management tasks</div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Task Actions</h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-1" />
                    <div>
                      <div className="font-medium text-gray-900">Mark Complete</div>
                      <div className="text-sm text-gray-600">Check off tasks as you complete them</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Clock className="w-4 h-4 text-orange-500 mt-1" />
                    <div>
                      <div className="font-medium text-gray-900">Set Status</div>
                      <div className="text-sm text-gray-600">Track progress: Not Started, In Progress, Complete</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Users className="w-4 h-4 text-purple-500 mt-1" />
                    <div>
                      <div className="font-medium text-gray-900">Assign Tasks</div>
                      <div className="text-sm text-gray-600">Delegate tasks to family members</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <FileText className="w-4 h-4 text-blue-500 mt-1" />
                    <div>
                      <div className="font-medium text-gray-900">Add Notes</div>
                      <div className="text-sm text-gray-600">Keep track of important details and progress</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Family Collaboration */}
        <Card id="family-collaboration" className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <div className="p-2 bg-purple-500 rounded-lg">
                <Users className="w-5 h-5 text-white" />
              </div>
              <span>Family Collaboration</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <p className="text-purple-800 text-sm">
                Share the responsibility with family members. Everyone can see progress, 
                add comments, and help complete important tasks.
              </p>
            </div>

            <div className="flex flex-col gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Inviting Family</h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <Badge className="bg-purple-100 text-purple-800">1</Badge>
                    <div>
                      <div className="font-medium text-gray-900">Send Invitations</div>
                      <div className="text-sm text-gray-600">Enter email addresses to invite family members</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Badge className="bg-purple-100 text-purple-800">2</Badge>
                    <div>
                      <div className="font-medium text-gray-900">Set Permissions</div>
                      <div className="text-sm text-gray-600">Choose what each person can view and edit</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Badge className="bg-purple-100 text-purple-800">3</Badge>
                    <div>
                      <div className="font-medium text-gray-900">Track Activity</div>
                      <div className="text-sm text-gray-600">See who completed what and when</div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Collaboration Features</h3>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-gray-900">Task Assignment</div>
                    <div className="text-sm text-gray-600">Delegate specific tasks to family members</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-gray-900">Comments & Notes</div>
                    <div className="text-sm text-gray-600">Add updates and communicate about tasks</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-gray-900">Activity Feed</div>
                    <div className="text-sm text-gray-600">See real-time updates from all family members</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Document Management */}
        <Card id="document-management" className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <div className="p-2 bg-orange-500 rounded-lg">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <span>Document Management</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Document Scanner</h3>
                <div className="space-y-3">
                  <p className="text-gray-600 text-sm">
                    Use our AI-powered scanner to extract information from important documents.
                  </p>
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-900">Supported Documents:</div>
                    <div className="flex flex-col gap-2 text-sm text-gray-600">
                      <div>• Death certificates</div>
                      <div>• Birth certificates</div>
                      <div>• Wills & testaments</div>
                      <div>• Marriage certificates</div>
                      <div>• Insurance policies</div>
                      <div>• Property deeds</div>
                      <div>• Bank statements</div>
                      <div>• Medical records</div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">How to Scan Documents</h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <Badge className="bg-orange-100 text-orange-800">1</Badge>
                    <div>
                      <div className="font-medium text-gray-900">Upload Document</div>
                      <div className="text-sm text-gray-600">Drag and drop or click to select files</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Badge className="bg-orange-100 text-orange-800">2</Badge>
                    <div>
                      <div className="font-medium text-gray-900">AI Processing</div>
                      <div className="text-sm text-gray-600">Our system extracts key information automatically</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Badge className="bg-orange-100 text-orange-800">3</Badge>
                    <div>
                      <div className="font-medium text-gray-900">Review & Save</div>
                      <div className="text-sm text-gray-600">Check extracted data and save to your records</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cloud Storage */}
        <Card id="cloud-storage" className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <div className="p-2 bg-indigo-500 rounded-lg">
                <Cloud className="w-5 h-5 text-white" />
              </div>
              <span>Cloud Storage Integration</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200">
              <div className="flex items-center space-x-2 mb-2">
                <Shield className="w-4 h-4 text-indigo-600" />
                <span className="font-medium text-indigo-900">Secure & Private</span>
              </div>
              <p className="text-indigo-800 text-sm">
                We use read-only access to your cloud storage. No files are stored on our servers, 
                and you can disconnect at any time.
              </p>
            </div>

            <div className="flex flex-col gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Supported Platforms</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-3 border rounded-lg">
                    <span className="text-2xl">🗂️</span>
                    <div>
                      <div className="font-medium text-gray-900">Google Drive</div>
                      <div className="text-sm text-gray-600">Access your Google Drive files</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 border rounded-lg">
                    <span className="text-2xl">📦</span>
                    <div>
                      <div className="font-medium text-gray-900">Dropbox</div>
                      <div className="text-sm text-gray-600">Connect to your Dropbox account</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 border rounded-lg">
                    <span className="text-2xl">☁️</span>
                    <div>
                      <div className="font-medium text-gray-900">OneDrive</div>
                      <div className="text-sm text-gray-600">Microsoft OneDrive integration</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 border rounded-lg">
                    <span className="text-2xl">☁️</span>
                    <div>
                      <div className="font-medium text-gray-900">iCloud Drive</div>
                      <div className="text-sm text-gray-600">Apple iCloud Drive access</div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Connection Steps</h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <Badge className="bg-indigo-100 text-indigo-800">1</Badge>
                    <div>
                      <div className="font-medium text-gray-900">Click Connect</div>
                      <div className="text-sm text-gray-600">Choose which cloud storage to connect</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Badge className="bg-indigo-100 text-indigo-800">2</Badge>
                    <div>
                      <div className="font-medium text-gray-900">Authorize Access</div>
                      <div className="text-sm text-gray-600">Sign in and grant read-only permissions</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Badge className="bg-indigo-100 text-indigo-800">3</Badge>
                    <div>
                      <div className="font-medium text-gray-900">Access Documents</div>
                      <div className="text-sm text-gray-600">View and open your files directly from the dashboard</div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">What You Can Do:</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <div>• View recent documents</div>
                    <div>• Search for specific files</div>
                    <div>• Open documents in their original apps</div>
                    <div>• See file details and modification dates</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Regional Resources */}
        <Card id="regional-resources" className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <div className="p-2 bg-teal-500 rounded-lg">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <span>Regional Resources</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-teal-50 p-4 rounded-lg border border-teal-200">
              <p className="text-teal-800 text-sm">
                Find verified professional services in your area, including grief counselors, 
                legal aid, and support groups. All resources are tailored to your selected region.
              </p>
            </div>

            <div className="flex flex-col gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Resource Types</h3>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-teal-600">Grief Counseling</div>
                    <div className="text-sm text-gray-600">Professional therapists and counselors specializing in bereavement</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-blue-600">Legal Aid</div>
                    <div className="text-sm text-gray-600">Lawyers and legal services for estate and probate matters</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-purple-600">Support Groups</div>
                    <div className="text-sm text-gray-600">Local support groups and peer counseling services</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-orange-600">Bereavement Services</div>
                    <div className="text-sm text-gray-600">Specialized bereavement support and guidance services</div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Using Regional Resources</h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <Badge className="bg-teal-100 text-teal-800">1</Badge>
                    <div>
                      <div className="font-medium text-gray-900">Browse by Category</div>
                      <div className="text-sm text-gray-600">Filter resources by type of service needed</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Badge className="bg-teal-100 text-teal-800">2</Badge>
                    <div>
                      <div className="font-medium text-gray-900">Search Services</div>
                      <div className="text-sm text-gray-600">Use the search bar to find specific types of help</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Badge className="bg-teal-100 text-teal-800">3</Badge>
                    <div>
                      <div className="font-medium text-gray-900">Contact Directly</div>
                      <div className="text-sm text-gray-600">Phone numbers and contact details provided for each service</div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Resource Information:</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <div>• Verified professional services</div>
                    <div>• Country-specific contact numbers</div>
                    <div>• Service ratings and reviews</div>
                    <div>• Specialization details</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Support & Contact */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <div className="p-2 bg-coral-400 rounded-lg">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <span>Support & Help</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-coral-50 p-4 rounded-lg border border-coral-200">
              <p className="text-coral-800 text-sm">
                If you need additional help or have questions about using the platform, 
                we're here to support you during this difficult time.
              </p>
            </div>

            <div className="flex flex-col gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Getting Help</h3>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-gray-900">Platform Support</div>
                    <div className="text-sm text-gray-600">Technical questions about using the platform</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-gray-900">Regional Resources</div>
                    <div className="text-sm text-gray-600">Use the regional resources section to find local professional help</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-gray-900">Family Collaboration</div>
                    <div className="text-sm text-gray-600">Invite family members to share the workload</div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Supporting the Platform</h3>
                <div className="space-y-3">
                  <p className="text-gray-600 text-sm">
                    Afterlife is provided as a free service to help families during bereavement. 
                    Your donations help us maintain the platform and provide support to more families.
                  </p>
                  <div className="p-4 bg-coral-50 rounded-lg">
                    <div className="font-medium text-coral-900 mb-2">Donations Help Fund:</div>
                    <div className="space-y-1 text-sm text-coral-800">
                      <div>• Free counseling sessions</div>
                      <div>• Platform maintenance and updates</div>
                      <div>• Regional resource verification</div>
                      <div>• Support for families in need</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer Navigation */}
        <div className="flex justify-center mt-8 sm:mt-12">
          <Link href="/">
            <Button className="bg-pastel-green-500 hover:bg-pastel-green-600 text-white touch-target mobile-button-spacing">
              <ArrowRight className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Return to Dashboard</span>
              <span className="sm:hidden">Back to Dashboard</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}