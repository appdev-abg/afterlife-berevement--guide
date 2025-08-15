import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { formatRegionName } from "@/lib/regionUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Plus, HelpCircle, ChevronDown, FileText, BookOpen, Scan, LogOut, User, Upload, HandHeart, Users, Sparkles, ArrowRight, Folder, Gift, UserPlus, CheckCircle, Clock, Target, ArrowUp, ScaleIcon } from "lucide-react";
import afterlifeLogo from "@assets/an-app-logo-that-assists-loved-ones-with-admin-tas (2)_1754645640196.png";

import { ModernStatsCard } from "@/components/ModernStatsCard";
import { InteractiveProgress } from "@/components/InteractiveProgress";
import { SupportiveTooltip } from "@/components/SupportiveTooltip";
import { tooltipContent } from "@/lib/tooltipContent";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Link } from "wouter";
import { RegionSelector } from "@/components/RegionSelector";
import { LegalSection } from "@/components/LegalSection";
import { FuneralSection } from "@/components/FuneralSection";
import { EstateSection } from "@/components/EstateSection";

import { UniversalSection } from "@/components/UniversalSection";
import { FamilyManagement } from "@/components/FamilyManagement";
import { ActivityFeed } from "@/components/ActivityFeed";
import { RegionalResources } from "@/components/RegionalResources";
import { PersonalizedGreeting } from "@/components/PersonalizedGreeting";
import { DashboardSkeleton } from "@/components/DashboardSkeleton";
import { TaskSectionSkeleton } from "@/components/TaskSectionSkeleton";
import { DisclaimerSection } from "@/components/DisclaimerSection";
import OnboardingWizard from "@/components/OnboardingWizard";
import type { Task, Region, UserOnboarding } from "@shared/schema";

export default function Dashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showGreeting, setShowGreeting] = useState(false);
  const [hasShownGreeting, setHasShownGreeting] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Add essential tasks mutation
  const addEssentialTasksMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/users/add-essential-tasks", {});
    },
    onSuccess: (data: any) => {
      toast({
        title: "Essential Tasks Added",
        description: data.message || "Successfully added essential tasks to your dashboard",
      });
      // Refresh the tasks list
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to add essential tasks. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAddEssentialTasks = () => {
    addEssentialTasksMutation.mutate();
  };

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

  // Trigger personalized greeting when user loads dashboard
  useEffect(() => {
    if (user && !hasShownGreeting && !isLoading) {
      // Check if greeting was shown today using localStorage
      const today = new Date().toDateString();
      const lastGreetingDate = localStorage.getItem(`greeting-shown-${user.id}`);
      
      if (lastGreetingDate !== today) {
        // Small delay to ensure dashboard components are ready
        setTimeout(() => {
          setShowGreeting(true);
          setHasShownGreeting(true);
          localStorage.setItem(`greeting-shown-${user.id}`, today);
        }, 500);
      }
    }
  }, [user, hasShownGreeting, isLoading]);

  // Fetch user tasks
  const { data: tasks = [], isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
    enabled: !!user,
  });

  // Fetch regions
  const { data: regions = [] } = useQuery<Region[]>({
    queryKey: ["/api/regions"],
  });

  // Fetch onboarding status
  const { data: onboardingData } = useQuery<UserOnboarding>({
    queryKey: ["/api/onboarding"],
    enabled: !!user,
  });

  // Update region mutation
  const updateRegionMutation = useMutation({
    mutationFn: async (regionId: string) => {
      const response = await apiRequest("POST", "/api/users/region", { regionId });
      return response;
    },
    onSuccess: (data, regionId) => {
      const selectedRegion = regions.find(r => r.id === regionId);
      toast({
        title: "Region Updated",
        description: `Successfully switched to ${selectedRegion ? formatRegionName(selectedRegion.displayName) : regionId}`,
      });
      // Refresh user data and tasks immediately
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/regions"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to update region. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Early return after all hooks are called
  if (isLoading || !user) {
    return <DashboardSkeleton />;
  }

  const currentRegion = regions.find(r => r.id === user?.region);
  const completedTasks = tasks.filter((task: Task) => task.status === "completed").length;
  const pendingTasks = tasks.filter((task: Task) => task.status !== "completed").length;
  
  const legalTasks = tasks.filter((task: Task) => task.categoryId === "legal");
  const funeralTasks = tasks.filter((task: Task) => task.categoryId === "funeral");
  const estateTasks = tasks.filter((task: Task) => task.categoryId === "estate");
  const universalTasks = tasks.filter((task: Task) => task.categoryId === "universal");

  return (
    <div className="min-h-screen gradient-soft-cool font-sans leading-relaxed w-full max-w-full overflow-x-hidden ambient-background">
      {/* Enhanced Header */}
      <header className="gradient-card backdrop-blur-lg shadow-xl border-b border-blue-100 sticky top-0 z-50 responsive-hint gentle-transition">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center min-h-16 py-2">
            {/* Logo Section */}
            <Link href="/" className="flex items-center space-x-2 lg:space-x-3 hover:scale-105 transition-all duration-200">
              <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-2xl shadow-xl ring-4 ring-blue-200/50 hover:ring-blue-300/60 transition-all overflow-hidden">
                <img 
                  src={afterlifeLogo} 
                  alt="Afterlife Logo" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl lg:text-2xl font-black text-gray-900 tracking-tight">Afterlife</h1>
                <p className="text-sm lg:text-base text-blue-600 font-semibold">Bereavement Guide</p>
              </div>
              <div className="sm:hidden">
                <h1 className="text-xl font-black text-gray-900">Afterlife</h1>
              </div>
            </Link>

            {/* Center - Compact Location Selector */}
            <div className="hidden md:flex items-center justify-center flex-1 max-w-md mx-6">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 border border-blue-200 shadow-md backdrop-blur-sm w-full">
                <div className="text-center mb-2">
                  <span className="text-sm font-semibold text-blue-800 block">Select location here</span>
                  <span className="text-xs text-blue-600">Choose your region for guidance</span>
                </div>
                <RegionSelector 
                  regions={regions}
                  currentRegion={user.region || ""}
                  onRegionChange={(regionId: string) => updateRegionMutation.mutate(regionId)}
                  isLoading={updateRegionMutation.isPending}
                />
              </div>
            </div>
              
            {/* Right Side - User Profile & Actions */}
            <div className="flex items-center space-x-2 lg:space-x-3">
              {/* Setup Guide Button */}
              <Button 
                onClick={() => setShowOnboarding(true)}
                variant="outline"
                size="sm"
                className="hidden sm:flex items-center space-x-2 bg-sage-50 hover:bg-sage-100 border-sage-200 text-sage-700 px-4 py-3 rounded-xl"
              >
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-medium">Setup Guide</span>
              </Button>
              
              {/* Mobile Setup Guide Button */}
              <Button 
                onClick={() => setShowOnboarding(true)}
                variant="outline"
                size="sm"
                className="sm:hidden bg-sage-50 hover:bg-sage-100 border-sage-200 text-sage-700 p-3 rounded-xl"
                title="Setup Guide"
              >
                <Sparkles className="w-4 h-4" />
              </Button>
              
              {/* Enhanced User Profile Section */}
              <div className="flex items-center space-x-3 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 gentle-transition border border-blue-200/50">
                <div className="w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center ring-2 ring-blue-200/50">
                  {user.profileImageUrl ? (
                    <img 
                      src={user.profileImageUrl} 
                      alt="Profile" 
                      className="w-10 h-10 lg:w-11 lg:h-11 rounded-full object-cover" 
                    />
                  ) : (
                    <User className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
                  )}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold text-gray-900">
                    {user.firstName || user.email?.split('@')[0] || 'User'}
                  </p>
                  <p className="text-xs text-blue-600 font-medium">
                    {user.email}
                  </p>
                </div>
              </div>
                
              {/* Enhanced Logout Button */}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button 
                    size="sm"
                    className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-4 py-3 lg:px-5 lg:py-4 rounded-xl touch-target transition-all shadow-lg hover:shadow-xl"
                    title="Logout"
                  >
                    Logout
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure you want to logout?</AlertDialogTitle>
                    <AlertDialogDescription>
                      You will be logged out of your account and will need to sign in again to access your dashboard.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={async () => {
                        toast({
                          title: "Logging out...",
                          description: "See you next time",
                        });
                        
                        // Clear React Query cache completely
                        queryClient.clear();
                        queryClient.removeQueries({ queryKey: ["/api/auth/user"] });
                        
                        // Redirect to logout endpoint which will clear session and redirect
                        window.location.href = '/api/logout';
                      }}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Yes, Logout
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
          
          {/* Mobile Region Selector - Enhanced */}
          <div className="md:hidden pb-8 border-t border-blue-200 mt-6 pt-6">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200 shadow-md">
              <div className="text-center mb-4">
                <span className="text-xl font-bold text-blue-800 block mb-1">Select location here</span>
                <span className="text-sm text-blue-600">Choose your region for personalized guidance</span>
              </div>
              <RegionSelector 
                regions={regions}
                currentRegion={user.region || ""}
                onRegionChange={(regionId: string) => updateRegionMutation.mutate(regionId)}
                isLoading={updateRegionMutation.isPending}
              />
            </div>
          </div>
        </div>
      </header>
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 pb-24 w-full bg-[#acac99]">
        {/* Welcome Section */}
        <div className="adaptive-container rounded-2xl p-6 lg:p-8 mb-6 border border-blue-200/50 shadow-xl backdrop-blur-sm ring-1 ring-blue-100/50 soft-glow responsive-hint bg-[#ffffff]">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-3 lg:mb-4">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Welcome back, {user.firstName || "there"}
              </h2>
              <SupportiveTooltip 
                content={tooltipContent.dashboardOverview}
                side="right"
              />
            </div>
            <p className="text-base sm:text-lg text-gray-700 mb-6 leading-relaxed">
              We're here to support you through this difficult time. Your current region is set to{" "}
              <strong className="text-blue-600 font-semibold">
                {currentRegion ? formatRegionName(currentRegion.displayName) : "Unknown"}
              </strong>. All legal requirements and guidance are tailored to your location.
            </p>
            
            {/* Region Info Card */}
            {currentRegion && (
              <div className="backdrop-blur-sm rounded-xl p-5 border border-blue-200/60 mt-6 shadow-lg bg-[#dfe6e2]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Current Region: {formatRegionName(currentRegion.displayName)}
                      </p>
                      <p className="text-xs text-gray-600">
                        Legal guidance customized for {currentRegion.country}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg font-medium">
                    Active
                  </div>
                </div>
              </div>
            )}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              <div className="flex flex-wrap items-center gap-4 lg:gap-6 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="text-gray-600">{Math.round((completedTasks / (completedTasks + pendingTasks) || 0) * 100)}% complete</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-softblue-400 rounded-full"></div>
                  <span className="text-gray-600">Last updated recently</span>
                </div>
              </div>
              
              

            </div>
          </div>
        </div>



        {/* Top Stats and Actions - Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-4">
          {/* Left Column: Quick Actions */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white/95 backdrop-blur-lg rounded-2xl p-6 border border-gray-100 shadow-lg">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
                <SupportiveTooltip 
                  content="Access key features quickly from here. Scan documents, view guides, or set up your account."
                  side="right"
                />
              </div>
              <div className="space-y-3">
                <div className="relative">
                  <Link href="/document-scanner" className="flex items-center space-x-3 p-3 rounded-lg bg-purple-50 hover:bg-purple-100 transition-colors w-full">
                    <Scan className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-medium text-purple-700">Upload and Scan Documents</span>
                  </Link>
                  <div className="absolute top-1 right-1">
                    <SupportiveTooltip 
                      content={tooltipContent.documentScanner}
                      side="left"
                      trigger="info"
                    />
                  </div>
                </div>
                
                <Link href="/user-guide" className="flex items-center space-x-3 p-3 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors w-full">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  <span className="text-sm font-medium text-blue-700">View Guide</span>
                </Link>
                
                <div className="relative">
                  <Link href="/legal-checklist" className="flex items-center space-x-3 p-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 transition-colors w-full">
                    <ScaleIcon className="w-5 h-5 text-indigo-600" />
                    <span className="text-sm font-medium text-indigo-700">Legal Checklist</span>
                  </Link>
                  <div className="absolute top-1 right-1">
                    <SupportiveTooltip 
                      content={tooltipContent.legalChecklist}
                      side="left"
                      trigger="info"
                    />
                  </div>
                </div>
                
                <Link href="/donations" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-coral-100 transition-colors w-full bg-[#fce5cd]">
                  <Heart className="w-5 h-5 text-coral-600" />
                  <span className="text-sm font-medium text-coral-700">Support our mission by leaving a donation</span>
                </Link>
                

              </div>
            </div>
          </div>

          {/* Right Column: Progress Overview */}
          <div className="space-y-6">
            {/* Interactive Progress Section */}
            <InteractiveProgress
              title="Your Journey Progress"
              steps={[
                {
                  id: "setup",
                  title: "Account Setup",
                  description: "Complete profile and region selection",
                  completed: !!user && !!currentRegion,
                  current: !user || !currentRegion
                },
                {
                  id: "essential-tasks",
                  title: "Essential Tasks",
                  description: "Add and complete priority tasks",
                  completed: completedTasks > 0,
                  current: completedTasks === 0 && pendingTasks > 0
                },
                {
                  id: "documentation",
                  title: "Document Management",
                  description: "Upload and organize important documents",
                  completed: false,
                  current: completedTasks > 0 && pendingTasks > 0
                },
                {
                  id: "completion",
                  title: "Process Complete",
                  description: "All essential tasks completed",
                  completed: pendingTasks === 0 && completedTasks > 5,
                  current: false
                }
              ]}
              onStepClick={(stepId) => {
                if (stepId === "documentation") {
                  window.location.href = "/your-documents";
                } else if (stepId === "essential-tasks") {
                  handleAddEssentialTasks();
                }
              }}
            />
          </div>
        </div>

        {/* Task Sections - 2x2 Grid Layout with Equal Distribution */}
        <div className="mb-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 w-full">
            {/* Top Row - Equal Width */}
            <div className="w-full">
              <LegalSection tasks={legalTasks} isLoading={tasksLoading} />
            </div>
            <div className="w-full">
              <FuneralSection tasks={funeralTasks} isLoading={tasksLoading} />
            </div>
            
            {/* Bottom Row - Equal Width */}
            <div className="w-full">
              <EstateSection tasks={estateTasks} isLoading={tasksLoading} />
            </div>
            <div className="w-full">
              <UniversalSection tasks={universalTasks} isLoading={tasksLoading} />
            </div>
          </div>
        </div>

        {/* Stats Overview - Horizontal Row Layout */}
        <div className="mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <ModernStatsCard
                title="Overall Progress"
                value={`${Math.round((completedTasks / (completedTasks + pendingTasks) || 0) * 100)}%`}
                subtitle="Journey completion"
                icon={Target}
                color="emerald"
                delay={0}
              />
              <div className="absolute top-2 right-2">
                <SupportiveTooltip 
                  content={tooltipContent.taskProgress}
                  side="left"
                />
              </div>
            </div>
            <div className="relative">
              <ModernStatsCard
                title="Active Region"
                value={currentRegion ? formatRegionName(currentRegion.displayName) : "None"}
                subtitle="Legal jurisdiction"
                icon={Heart}
                color="coral"
                delay={0.1}
              />
              <div className="absolute top-2 right-2">
                <SupportiveTooltip 
                  content={tooltipContent.regionSelector}
                  side="left"
                />
              </div>
            </div>
            <ModernStatsCard
              title="Task Categories"
              value="4"
              subtitle="Legal, Funeral, Estate, Universal"
              icon={CheckCircle}
              color="sage"
              delay={0.2}
            />
            <ModernStatsCard
              title="Support Network"
              value="Active"
              subtitle="Family & resources"
              icon={Clock}
              color="blue"
              delay={0.3}
            />
          </div>
        </div>

        {/* Support & Resources - Single Column Layout */}
        <div className="space-y-4 lg:space-y-6">
          {/* Enhanced Regional Resources */}
          <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl border border-blue-100 gentle-transition color-palette-softblue relative">
            <div className="absolute top-4 right-4 z-10">
              <SupportiveTooltip 
                content={tooltipContent.supportResources}
                side="left"
                trigger="help"
              />
            </div>
            <RegionalResources userRegion={user?.region || 'us-fl'} />
          </div>
          
          {/* Enhanced Family Collaboration */}
          <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl border border-emerald-100 gentle-transition color-palette-coral relative">
            <div className="absolute top-4 right-4 z-10">
              <SupportiveTooltip 
                content={tooltipContent.familyCollaboration}
                side="left"
                trigger="help"
              />
            </div>
            <FamilyManagement />
          </div>
          
          {/* Enhanced Recent Activity */}
          <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl border border-purple-100 gentle-transition color-palette-beige">
            <ActivityFeed />
          </div>
        </div>

        {/* Important Disclaimer Section - Moved to Bottom */}
        <div className="mb-6">
          <DisclaimerSection variant="compact" />
        </div>
      </main>
      {/* Enhanced Floating Action Buttons */}
      <div className="fixed bottom-4 right-4 lg:bottom-6 lg:right-6 flex flex-col space-y-3 z-40">
        {/* Add Task Button */}
        <Button 
          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-2xl hover:shadow-3xl gentle-transition flex items-center justify-center transform hover:scale-110 gentle-glow"
          onClick={() => {
            // Smooth scroll to top where task sections are
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <ArrowUp className="w-7 h-7" />
        </Button>
        
        
      </div>
      {/* Personalized Greeting Animation */}
      {showGreeting && user && (
        <PersonalizedGreeting 
          user={user} 
          onComplete={() => setShowGreeting(false)} 
        />
      )}
      {/* Onboarding Wizard */}
      <OnboardingWizard
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        onComplete={() => {
          setShowOnboarding(false);
          // Refresh onboarding data
          queryClient.invalidateQueries({ queryKey: ["/api/onboarding"] });
          toast({
            title: "Setup Complete!",
            description: "Your personalized journey has been configured. Welcome to Afterlife.",
          });
        }}
      />
    </div>
  );
}
