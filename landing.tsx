import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Scale, Building, Banknote, Users, Shield, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import afterlifeLogo from "@assets/an-app-logo-that-assists-loved-ones-with-admin-tas (3)_1754654982308.png";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { DisclaimerSection } from "@/components/DisclaimerSection";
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

export default function Landing() {
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();

  const handleLogoutConfirm = async () => {
    try {
      toast({
        title: "Logging out...",
        description: "You are being logged out.",
      });
      
      // Clear React Query cache to ensure fresh authentication state
      queryClient.removeQueries({ queryKey: ["/api/auth/user"] });
      queryClient.clear();
      
      // Wait a moment for toast to show, then redirect to logout endpoint
      setTimeout(() => {
        window.location.href = '/api/logout';
      }, 500);
    } catch (error) {
      console.error('Logout error:', error);
      toast({
        title: "Logout Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen gradient-soft-primary">
      {/* Header */}
      <header className="gradient-card shadow-sm border-b border-sage-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl shadow-lg overflow-hidden">
                <img 
                  src={afterlifeLogo} 
                  alt="Afterlife Logo" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Afterlife</h1>
                <p className="text-sm text-gray-600 font-medium">Bereavement Guide</p>
              </div>
            </div>
            
            {/* Show appropriate button based on authentication state */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                {user && (
                  <span className="text-sm text-gray-600">
                    Welcome back, {user.firstName || 'User'}
                  </span>
                )}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="outline"
                      className="border-red-300 text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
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
                          // Clear React Query cache first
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
            ) : (
              <Button 
                onClick={() => window.location.href = '/api/login'}
                className="bg-pastel-green-500 hover:bg-pastel-green-600 text-white"
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </header>
      {/* Enhanced Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 gradient-hero relative overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          {/* Static background elements */}
          <div className="absolute -top-4 -left-4 w-24 h-24 bg-sage-200 rounded-full opacity-20"></div>
          <div className="absolute top-1/2 -right-8 w-16 h-16 bg-coral-200 rounded-full opacity-20"></div>
          <div className="absolute -bottom-6 left-1/4 w-20 h-20 bg-softblue-200 rounded-full opacity-20"></div>
          
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6 leading-tight"
          >
            A Compassionate Guide Through Life's 
            <span className="text-sage-600"> Most Difficult Moments</span>
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-gray-700 mb-8 leading-relaxed max-w-3xl mx-auto"
          >
            We understand that dealing with loss is overwhelming. Our comprehensive platform provides 
            gentle guidance, practical support, and region-specific legal assistance to help you 
            navigate this challenging time with confidence and care.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            {!isAuthenticated && (
              <Button 
                onClick={() => window.location.href = '/api/login'}
                size="lg"
                className="hover:bg-sage-700 text-white px-8 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 bg-[#6d9a90]"
              >
                Begin Your Journey
              </Button>
            )}
          </motion.div>

          {/* Trust indicators */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-12 flex flex-wrap justify-center items-center gap-8 text-sm text-gray-500"
          >
            <div className="flex items-center">
              <span className="w-2 h-2 bg-purple-400 rounded-full mr-2"></span>
              24/7 Support Available
            </div>
          </motion.div>
        </div>
      </section>
      {/* Disclaimer Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 gradient-soft-warm">
        <div className="max-w-6xl mx-auto adaptive-container">
          <DisclaimerSection variant="full" />
        </div>
      </section>
      {/* Enhanced Features Section */}
      <section id="features" className="py-16 px-4 sm:px-6 lg:px-8 gradient-section bg-[#ffbac5]">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Everything You Need in One Place
            </h3>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our comprehensive platform brings together all the tools and guidance you need during this challenging time.
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="interactive-card border-sage-200 bg-white h-full">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 bg-sage-100 rounded-xl flex items-center justify-center mb-3">
                    <Scale className="w-6 h-6 text-sage-600" />
                  </div>
                  <CardTitle className="text-xl text-gray-900">Legal & Administrative</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-gray-600 leading-relaxed">
                    Region-specific legal requirements, death registration, and probate guidance tailored to your location.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <Card className="interactive-card border-softblue-200 bg-white h-full">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 bg-softblue-100 rounded-xl flex items-center justify-center mb-3">
                    <Building className="w-6 h-6 text-softblue-600" />
                  </div>
                  <CardTitle className="text-xl text-gray-900">Funeral Planning</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-gray-600 leading-relaxed">
                    Comprehensive funeral arrangement support, from choosing services to managing budgets.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              viewport={{ once: true }}
            >
              <Card className="interactive-card border-coral-200 bg-white h-full">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 bg-coral-100 rounded-xl flex items-center justify-center mb-3">
                    <Banknote className="w-6 h-6 text-coral-600" />
                  </div>
                  <CardTitle className="text-xl text-gray-900">Estate Management</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-gray-600 leading-relaxed">
                    Financial guidance for managing assets, closing accounts, and handling inheritance tax.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              viewport={{ once: true }}
            >
              <Card className="interactive-card border-purple-200 bg-white h-full">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-3">
                    <Heart className="w-6 h-6 text-purple-600" />
                  </div>
                  <CardTitle className="text-xl text-gray-900">Emotional Support</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-gray-600 leading-relaxed">
                    Access to grief counseling resources, support helplines, and community support networks.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              viewport={{ once: true }}
            >
              <Card className="interactive-card border-teal-200 bg-white h-full">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center mb-3">
                    <Users className="w-6 h-6 text-teal-600" />
                  </div>
                  <CardTitle className="text-xl text-gray-900">Task Management</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-gray-600 leading-relaxed">
                    Organized task lists with priority levels, progress tracking, and collaborative family planning.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              viewport={{ once: true }}
            >
              <Card className="interactive-card border-gray-200 bg-white h-full">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mb-3">
                    <Shield className="w-6 h-6 text-gray-600" />
                  </div>
                  <CardTitle className="text-xl text-gray-900">Secure & Private</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-gray-600 leading-relaxed">
                    Your sensitive information is protected with enterprise-grade security and family access controls.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>
      {/* Enhanced Call to Action */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 gradient-hero relative overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          {/* Background elements */}
          <div className="absolute -top-8 -left-8 w-32 h-32 bg-sage-200 rounded-full opacity-10"></div>
          <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-coral-200 rounded-full opacity-10"></div>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h3 className="text-4xl font-bold text-gray-900 mb-6">
              You Don't Have to Face This <span className="text-sage-600">Alone</span>
            </h3>
            <p className="text-xl text-gray-700 mb-8 leading-relaxed">
              Join thousands of families who have found comfort and guidance through our platform. 
              Start your journey with compassionate, step-by-step support.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
              <Button 
                size="lg"
                onClick={() => window.location.href = '/api/login'}
                className="btn-primary-enhanced text-white px-12 py-4 text-lg rounded-xl shadow-lg"
              >
                Begin Your Journey
                <motion.div
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="ml-2"
                >
                  →
                </motion.div>
              </Button>
            </div>

            {/* Features highlight */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-12">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl">✓</span>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Step-by-Step Guidance</h4>
                <p className="text-sm text-gray-600">Clear, actionable tasks organized by priority</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl">🔒</span>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Secure & Private</h4>
                <p className="text-sm text-gray-600">Your sensitive data is protected and encrypted</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl">🤝</span>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">24/7 Support</h4>
                <p className="text-sm text-gray-600">Get help whenever you need it most</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <span className="text-lg font-semibold text-gray-900">Bereavement Guide</span>
            </div>
            <p className="text-gray-600 mb-4">
              Supporting families through difficult times with compassion and care.
            </p>
            <div className="flex justify-center space-x-6 text-sm text-gray-500">
              <span>© 2024 Bereavement Guide. All rights reserved.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
