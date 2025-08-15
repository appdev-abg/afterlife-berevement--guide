import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Heart, 
  Users, 
  Clock, 
  ArrowRight, 
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  FileText,
  Bell,
  UserPlus,
  Globe,
  CheckCircle,
  Settings,
  MessageCircle
} from "lucide-react";

interface OnboardingWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

const GUIDE_STEPS = [
  {
    id: 0,
    title: "Welcome to Afterlife",
    subtitle: "Your compassionate support companion",
    icon: Sparkles,
    description: "We're here to guide you through this difficult time with practical support and resources."
  },
  {
    id: 1, 
    title: "Understanding Your Dashboard",
    subtitle: "Navigate your personalized workspace",
    icon: FileText,
    description: "Learn about the key sections and how to manage your tasks effectively."
  },
  {
    id: 2,
    title: "Task Management",
    subtitle: "Organize and track important actions",
    icon: CheckCircle,
    description: "Discover how to use the task system to stay organized during this time."
  },
  {
    id: 3,
    title: "Family Collaboration", 
    subtitle: "Share the workload with loved ones",
    icon: Users,
    description: "Learn how to invite family members and collaborate on important tasks."
  },
  {
    id: 4,
    title: "Regional Resources",
    subtitle: "Access location-specific support",
    icon: Globe,
    description: "Find legal requirements, support services, and resources for your area."
  },
  {
    id: 5,
    title: "Getting Support",
    subtitle: "You're never alone on this journey", 
    icon: Heart,
    description: "Discover available emotional support, counseling, and professional services."
  }
];

export default function OnboardingWizard({ isOpen, onClose, onComplete }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  
  const handleNext = () => {
    if (currentStep < GUIDE_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    onComplete();
    onClose();
  };

  const progressPercentage = ((currentStep + 1) / GUIDE_STEPS.length) * 100;
  const currentStepData = GUIDE_STEPS[currentStep];

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh] p-0">
        {/* Header - Fixed */}
        <DialogHeader className="px-6 py-4 border-b bg-gradient-to-r from-sage-50 to-softblue-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-sage-500 rounded-lg flex items-center justify-center">
                <currentStepData.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-gray-900">
                  {currentStepData.title}
                </DialogTitle>
                <p className="text-sm text-gray-600">{currentStepData.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="bg-white/50">
                Step {currentStep + 1} of {GUIDE_STEPS.length}
              </Badge>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700 px-3 py-2"
              >
                Close
              </Button>
            </div>
          </div>
          <div className="mt-4">
            <Progress value={progressPercentage} className="h-2" />
          </div>
        </DialogHeader>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto px-6 py-6 max-h-96">
          <GuideStepContent step={currentStep} />
        </div>

        {/* Footer - Fixed */}
        <div className="px-6 py-4 border-t bg-gray-50 flex justify-between items-center">
          <div className="flex space-x-2">
            {currentStep > 0 && (
              <Button
                variant="outline"
                onClick={handlePrevious}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
            )}
          </div>
          
          <div className="flex space-x-2">
            {currentStep < GUIDE_STEPS.length - 1 ? (
              <Button
                onClick={handleNext}
                className="bg-sage-600 hover:bg-sage-700"
              >
                Continue
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleComplete}
                className="bg-gradient-to-r from-sage-600 to-softblue-600 hover:from-sage-700 hover:to-softblue-700"
              >
                Get Started
                <CheckCircle className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Individual step content components
function GuideStepContent({ step }: { step: number }) {
  switch (step) {
    case 0:
      return <WelcomeStep />;
    case 1:
      return <DashboardStep />;
    case 2:
      return <TaskManagementStep />;
    case 3:
      return <FamilyCollaborationStep />;
    case 4:
      return <RegionalResourcesStep />;
    case 5:
      return <SupportStep />;
    default:
      return null;
  }
}

// Step 0: Welcome
function WelcomeStep() {
  return (
    <div className="text-center space-y-6">
      <div className="w-24 h-24 bg-gradient-to-br from-sage-500 to-softblue-500 rounded-full mx-auto flex items-center justify-center">
        <Heart className="w-12 h-12 text-white" />
      </div>
      <div>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">
          Welcome to Afterlife
        </h3>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          We're here to guide you through this difficult time with compassion and practical support. 
          This guide will help you understand how to use the platform effectively.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-4 mt-8">
        <Card className="border-sage-200">
          <CardContent className="p-4 text-center">
            <FileText className="w-8 h-8 text-sage-600 mx-auto mb-2" />
            <h4 className="font-semibold text-gray-900">Organized Tasks</h4>
            <p className="text-sm text-gray-600">Step-by-step guidance for all necessary actions</p>
          </CardContent>
        </Card>
        <Card className="border-softblue-200">
          <CardContent className="p-4 text-center">
            <Users className="w-8 h-8 text-softblue-600 mx-auto mb-2" />
            <h4 className="font-semibold text-gray-900">Family Support</h4>
            <p className="text-sm text-gray-600">Collaborate with family members and share responsibilities</p>
          </CardContent>
        </Card>
        <Card className="border-coral-200">
          <CardContent className="p-4 text-center">
            <Globe className="w-8 h-8 text-coral-600 mx-auto mb-2" />
            <h4 className="font-semibold text-gray-900">Regional Guidance</h4>
            <p className="text-sm text-gray-600">Location-specific legal requirements and resources</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Step 1: Dashboard Overview
function DashboardStep() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl mx-auto flex items-center justify-center mb-4">
          <FileText className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Understanding Your Dashboard</h3>
        <p className="text-gray-600">Your dashboard is organized into key sections to help you manage everything efficiently.</p>
      </div>
      
      <div className="space-y-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-sage-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <CheckCircle className="w-4 h-4 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Task Sections</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Tasks are organized by category: Legal Affairs, Funeral Planning, Estate Management, and more. 
                  Each section can be collapsed or expanded as needed.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-softblue-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <Users className="w-4 h-4 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Quick Actions</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Access frequently used features like adding tasks, inviting family members, 
                  downloading checklists, and managing documents.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-coral-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <Globe className="w-4 h-4 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Regional Resources</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Find support services, crisis hotlines, legal aid, and government resources 
                  specific to your location.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Step 2: Task Management
function TaskManagementStep() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-xl mx-auto flex items-center justify-center mb-4">
          <CheckCircle className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Managing Your Tasks</h3>
        <p className="text-gray-600">Learn how to effectively organize and track important actions.</p>
      </div>
      
      <div className="space-y-4">
        <Card>
          <CardContent className="p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Task Status</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                <span className="text-sm text-gray-600">Not Started - Tasks you haven't begun yet</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                <span className="text-sm text-gray-600">In Progress - Tasks you're currently working on</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Completed - Tasks you've finished</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Priority Levels</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <div className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded">High</div>
                <span className="text-sm text-gray-600">Urgent tasks requiring immediate attention</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">Medium</div>
                <span className="text-sm text-gray-600">Important tasks to complete soon</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">Low</div>
                <span className="text-sm text-gray-600">Tasks that can be done when convenient</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Adding Custom Tasks</h4>
            <p className="text-sm text-gray-600">
              Use the "Add Task" button to create your own custom tasks. You can set priorities, 
              due dates, and assign them to family members for collaboration.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Step 3: Family Collaboration
function FamilyCollaborationStep() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl mx-auto flex items-center justify-center mb-4">
          <Users className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Family Collaboration</h3>
        <p className="text-gray-600">Share the workload and keep everyone informed during this difficult time.</p>
      </div>
      
      <div className="space-y-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <UserPlus className="w-6 h-6 text-sage-600 mt-1" />
              <div>
                <h4 className="font-semibold text-gray-900">Inviting Family Members</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Use the "Invite Family Member" button to send email invitations. 
                  Family members can view tasks, update progress, and add comments.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <MessageCircle className="w-6 h-6 text-softblue-600 mt-1" />
              <div>
                <h4 className="font-semibold text-gray-900">Task Comments</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Leave notes and updates on tasks to keep family members informed. 
                  Comments help coordinate efforts and share important information.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <Bell className="w-6 h-6 text-coral-600 mt-1" />
              <div>
                <h4 className="font-semibold text-gray-900">Activity Feed</h4>
                <p className="text-sm text-gray-600 mt-1">
                  The activity feed shows recent updates from all family members, 
                  helping everyone stay up-to-date on progress.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Step 4: Regional Resources
function RegionalResourcesStep() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl mx-auto flex items-center justify-center mb-4">
          <Globe className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Regional Resources & Support</h3>
        <p className="text-gray-600">Access location-specific guidance and professional services.</p>
      </div>
      
      <div className="space-y-4">
        <Card>
          <CardContent className="p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Legal Requirements</h4>
            <p className="text-sm text-gray-600">
              Your tasks are customized based on your location's specific legal requirements. 
              This includes death certificate procedures, probate laws, and tax obligations.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Support Services</h4>
            <p className="text-sm text-gray-600">
              Find local grief counselors, support groups, legal aid services, 
              and government offices that can provide assistance.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Crisis Support</h4>
            <p className="text-sm text-gray-600">
              Access to crisis hotlines, emergency services, and immediate support resources 
              available 24/7 in your area.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Step 5: Support
function SupportStep() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl mx-auto flex items-center justify-center mb-4">
          <Heart className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">You're Not Alone</h3>
        <p className="text-gray-600">Remember that support is always available when you need it.</p>
      </div>
      
      <div className="space-y-4">
        <Card>
          <CardContent className="p-4 text-center">
            <h4 className="font-semibold text-gray-900 mb-2">Professional Support</h4>
            <p className="text-sm text-gray-600">
              Don't hesitate to reach out to grief counselors, therapists, or support groups. 
              Professional help can provide valuable guidance during this difficult time.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <h4 className="font-semibold text-gray-900 mb-2">Take Your Time</h4>
            <p className="text-sm text-gray-600">
              There's no rush to complete everything at once. Work at your own pace 
              and prioritize your wellbeing throughout this process.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <h4 className="font-semibold text-gray-900 mb-2">We're Here to Help</h4>
            <p className="text-sm text-gray-600">
              This platform is designed to support you every step of the way. 
              Use the resources, connect with family, and remember that it's okay to ask for help.
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="mt-8 p-4 bg-sage-50 rounded-lg border border-sage-200 text-center">
        <h4 className="font-semibold text-sage-900 mb-2">Ready to Get Started?</h4>
        <p className="text-sm text-sage-700">
          Your personalized dashboard is ready. Take it one step at a time, 
          and remember that support is always available when you need it.
        </p>
      </div>
    </div>
  );
}