import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { ArrowLeft, Heart, User, LogOut, CreditCard, Users, Zap, Gift } from "lucide-react";
import { Link } from "wouter";

import StripeCheckout from "@/components/StripeCheckout";
import { getRegionCurrency } from "@/lib/regionUtils";
import { SupportiveTooltip } from "@/components/SupportiveTooltip";
import { tooltipContent } from "@/lib/tooltipContent";

export default function Donations() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  
  // URL params for pre-filled donation
  const urlParams = new URLSearchParams(window.location.search);
  const prefilledAmount = urlParams.get('amount');
  const prefilledMessage = urlParams.get('message');
  const prefilledAnonymous = urlParams.get('anonymous') === 'true';
  
  // State management
  const [selectedOffering, setSelectedOffering] = useState<string | null>(null);
  const [amount, setAmount] = useState<number>(prefilledAmount ? parseInt(prefilledAmount) : 25);
  const [customAmount, setCustomAmount] = useState<string>(prefilledAmount || "");
  const [message, setMessage] = useState<string>(prefilledMessage || "");
  const [isAnonymous, setIsAnonymous] = useState<boolean>(prefilledAnonymous);
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'apple-pay' | 'google-pay' | null>(null);
  const [stripeClientSecret, setStripeClientSecret] = useState<string>("");
  
  // Get user's region to determine currency
  const userRegion = (user as any)?.region || 'us-ca';
  const currency = getRegionCurrency(userRegion);
  
  // Define clear donation offerings
  const donationOfferings = [
    {
      id: "supporter",
      name: "Supporter",
      amount: 15,
      icon: Heart,
      description: "Help cover hosting & maintenance costs",
      impact: "Keeps the platform running for 50+ families",
      color: "coral"
    },
    {
      id: "advocate", 
      name: "Advocate",
      amount: 35,
      icon: Users,
      description: "Support new feature development",
      impact: "Funds 1 hour of development work",
      color: "blue"
    },
    {
      id: "champion",
      name: "Champion", 
      amount: 75,
      icon: Zap,
      description: "Expand to new regions & languages",
      impact: "Supports regional expansion planning",
      color: "emerald"
    },
    {
      id: "patron",
      name: "Patron",
      amount: 150,
      icon: Gift,
      description: "Major platform improvements",
      impact: "Funds significant feature development",
      color: "purple"
    }
  ];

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
                  onClick={() => {
                    toast({
                      title: "Logging out...",
                      description: "See you next time",
                    });
                    setTimeout(() => {
                      window.location.href = '/api/logout';
                    }, 1000);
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
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 mobile-bottom-padding w-full bg-[#89a295]">
        {/* Page Header */}
        <div className="bg-gradient-to-r from-coral-50 to-rose-50 rounded-lg sm:rounded-xl p-3 sm:p-6 lg:p-8 mb-4 sm:mb-6 lg:mb-8 border border-coral-100">
          <div className="max-w-3xl">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-coral-100 rounded-lg flex items-center justify-center">
                <Heart className="w-6 h-6 text-coral-600" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">
                    Support Our Mission
                  </h2>
                  <SupportiveTooltip 
                    content={tooltipContent.platformSupport}
                    side="right"
                  />
                </div>
                <p className="text-sm sm:text-base text-gray-700">
                  Help us continue providing compassionate bereavement support to families worldwide
                </p>
              </div>
            </div>
            
            <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-coral-200/50">
              <p className="text-sm text-gray-700 leading-relaxed">
                Your generous donations help us maintain and improve our platform, ensuring that families facing loss 
                have access to comprehensive guidance, legal support, and emotional resources during their most difficult times.
              </p>
            </div>
          </div>
        </div>

        {/* Donation Section */}
        <div className="max-w-4xl mx-auto">
          <DonationForm 
            donationOfferings={donationOfferings}
            currency={currency}
            amount={amount}
            setAmount={setAmount}
            customAmount={customAmount}
            setCustomAmount={setCustomAmount}
            message={message}
            setMessage={setMessage}
            isAnonymous={isAnonymous}
            setIsAnonymous={setIsAnonymous}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            stripeClientSecret={stripeClientSecret}
            setStripeClientSecret={setStripeClientSecret}
            selectedOffering={selectedOffering}
            setSelectedOffering={setSelectedOffering}
            toast={toast}
          />
        </div>
      </main>
    </div>
  );
}

// DonationForm Component
interface DonationFormProps {
  donationOfferings: any[];
  currency: { symbol: string; code: string };
  amount: number;
  setAmount: (amount: number) => void;
  customAmount: string;
  setCustomAmount: (amount: string) => void;
  message: string;
  setMessage: (message: string) => void;
  isAnonymous: boolean;
  setIsAnonymous: (anonymous: boolean) => void;
  paymentMethod: 'stripe' | 'apple-pay' | 'google-pay' | null;
  setPaymentMethod: (method: 'stripe' | 'apple-pay' | 'google-pay' | null) => void;
  stripeClientSecret: string;
  setStripeClientSecret: (secret: string) => void;
  selectedOffering: string | null;
  setSelectedOffering: (offering: string | null) => void;
  toast: any;
}

function DonationForm({
  donationOfferings,
  currency,
  amount,
  setAmount,
  customAmount,
  setCustomAmount,
  message,
  setMessage,
  isAnonymous,
  setIsAnonymous,
  paymentMethod,
  setPaymentMethod,
  stripeClientSecret,
  setStripeClientSecret,
  selectedOffering,
  setSelectedOffering,
  toast
}: DonationFormProps) {
  
  // Stripe payment intent creation
  const createStripePaymentMutation = useMutation({
    mutationFn: async (donationData: any) => {
      const response = await apiRequest("POST", "/api/create-payment-intent", donationData);
      return response.json();
    },
    onSuccess: (data) => {
      setStripeClientSecret(data.clientSecret);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: "Failed to initialize payment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const finalAmount = customAmount ? parseFloat(customAmount) : amount;

  const handleOfferingSelect = (offering: any) => {
    setSelectedOffering(offering.id);
    setAmount(offering.amount);
    setCustomAmount("");
  };

  const handlePaymentMethodSelect = (method: 'stripe' | 'apple-pay' | 'google-pay') => {
    if (finalAmount < 1 || finalAmount > 10000) {
      toast({
        title: "Invalid Amount",
        description: "Please enter an amount between 1 and 10,000.",
        variant: "destructive",
      });
      return;
    }

    setPaymentMethod(method);

    if (method === 'stripe' || method === 'apple-pay' || method === 'google-pay') {
      createStripePaymentMutation.mutate({
        amount: finalAmount,
        message: message.trim(),
        isAnonymous,
      });
    }
  };

  const handleStripeSuccess = () => {
    toast({
      title: "Payment Successful",
      description: "Thank you for your generous donation!",
    });
    resetForm();
  };

  const handleStripeError = (error: string) => {
    toast({
      title: "Payment Failed",
      description: error,
      variant: "destructive",
    });
    setPaymentMethod(null);
  };



  const resetForm = () => {
    setPaymentMethod(null);
    setStripeClientSecret("");
    setAmount(25);
    setCustomAmount("");
    setMessage("");
    setIsAnonymous(false);
    setSelectedOffering(null);
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Left Column: Information & Offerings */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-gray-900">
              Your Donation Makes a Difference
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 leading-relaxed mb-6">
              Every donation helps us continue providing free bereavement support to families worldwide. 
              Choose from our impact-driven offerings or set a custom amount.
            </p>

            {/* Donation Offerings */}
            <div className="space-y-3">
              <h3 className="font-medium text-gray-900 mb-3">Suggested Donations</h3>
              {donationOfferings.map((offering) => {
                const IconComponent = offering.icon;
                const isSelected = selectedOffering === offering.id;
                return (
                  <div
                    key={offering.id}
                    onClick={() => handleOfferingSelect(offering)}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      isSelected ? 'border-blue-400 bg-blue-50' :
                      offering.color === 'coral' ? 'border-coral-200 hover:border-coral-300 hover:bg-coral-50' :
                      offering.color === 'blue' ? 'border-blue-200 hover:border-blue-300 hover:bg-blue-50' :
                      offering.color === 'emerald' ? 'border-emerald-200 hover:border-emerald-300 hover:bg-emerald-50' :
                      'border-purple-200 hover:border-purple-300 hover:bg-purple-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${
                          isSelected ? 'bg-blue-100' :
                          offering.color === 'coral' ? 'bg-coral-100' :
                          offering.color === 'blue' ? 'bg-blue-100' :
                          offering.color === 'emerald' ? 'bg-emerald-100' :
                          'bg-purple-100'
                        }`}>
                          <IconComponent className={`w-5 h-5 ${
                            isSelected ? 'text-blue-600' :
                            offering.color === 'coral' ? 'text-coral-600' :
                            offering.color === 'blue' ? 'text-blue-600' :
                            offering.color === 'emerald' ? 'text-emerald-600' :
                            'text-purple-600'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium text-gray-900">{offering.name}</h4>
                            <Badge variant="secondary" className="text-xs">
                              {currency.symbol}{offering.amount}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">{offering.description}</p>
                          <p className="text-xs text-gray-500 mt-1">{offering.impact}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right Column: Donation Form */}
      <div>
        <Card>
          <CardHeader>
            <CardTitle className="text-xl text-gray-900">
              Complete Your Donation
            </CardTitle>
            <p className="text-gray-600">
              Support continued development
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Amount Selection */}
            <div>
              <label className="text-sm font-medium text-gray-900 mb-3 block">
                Donation Amount ({currency.symbol})
              </label>
              
              {/* Sliding Scale */}
              <div className="mb-4">
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Use slider: {currency.symbol}{finalAmount}
                </label>
                <Slider
                  value={[customAmount ? parseFloat(customAmount) || 1 : amount]}
                  onValueChange={(value) => {
                    setAmount(value[0]);
                    setCustomAmount("");
                    setSelectedOffering(null);
                  }}
                  max={200}
                  min={1}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>{currency.symbol}1</span>
                  <span>{currency.symbol}100</span>
                  <span>{currency.symbol}200</span>
                </div>
              </div>
              
              {/* Custom Amount Input */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Or enter exact amount
                </label>
                <Input
                  type="number"
                  min="1"
                  max="10000"
                  step="0.01"
                  placeholder={`Enter amount in ${currency.code}`}
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    setSelectedOffering(null);
                    if (e.target.value) {
                      setAmount(parseFloat(e.target.value) || 1);
                    }
                  }}
                  className="border-coral-200 focus:border-coral-400"
                />
              </div>
            </div>

            {/* Message */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Optional Message
              </label>
              <Textarea
                placeholder="Share why you're donating (optional)"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="border-coral-200 focus:border-coral-400"
              />
            </div>

            {/* Anonymous option */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="anonymous"
                checked={isAnonymous}
                onCheckedChange={(checked) => setIsAnonymous(checked as boolean)}
              />
              <label htmlFor="anonymous" className="text-sm text-gray-700">
                Make this donation anonymous
              </label>
            </div>

            {/* Payment Methods Section */}
            {!paymentMethod && (
              <div className="border border-gray-200 rounded-lg p-6">
                <p className="text-sm font-medium text-gray-900 mb-4">
                  Choose payment method for {currency.symbol}{finalAmount}
                </p>
                
                <div className="grid grid-cols-1 gap-4">
                  {/* Stripe Payment */}
                  <button
                    onClick={() => handlePaymentMethodSelect('stripe')}
                    disabled={createStripePaymentMutation.isPending}
                    className="flex items-center justify-between p-4 border-2 border-blue-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all disabled:opacity-50"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <CreditCard className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Card Payment</p>
                        <p className="text-sm text-gray-600">Visa, Mastercard, Apple Pay, Google Pay</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="secondary">Recommended</Badge>
                    </div>
                  </button>
                  
                  {/* Apple Pay */}
                  <button
                    onClick={() => handlePaymentMethodSelect('apple-pay')}
                    disabled={createStripePaymentMutation.isPending}
                    className="flex items-center justify-between p-4 border-2 border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all disabled:opacity-50"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center">
                        <span className="text-white text-lg font-bold">🍎</span>
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Apple Pay</p>
                        <p className="text-sm text-gray-600">Processed via Stripe</p>
                      </div>
                    </div>
                  </button>
                  
                  {/* Google Pay */}
                  <button
                    onClick={() => handlePaymentMethodSelect('google-pay')}
                    disabled={createStripePaymentMutation.isPending}
                    className="flex items-center justify-between p-4 border-2 border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all disabled:opacity-50"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                        <span className="text-white text-sm font-bold">G</span>
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Google Pay</p>
                        <p className="text-sm text-gray-600">Processed via Stripe</p>
                      </div>
                    </div>
                  </button>
                  

                </div>
              </div>
            )}

            {/* Stripe Payment Processing */}
            {(paymentMethod === 'stripe' || paymentMethod === 'apple-pay' || paymentMethod === 'google-pay') && stripeClientSecret && (
              <div className="border-t pt-6">
                <StripeCheckout
                  amount={finalAmount}
                  currency={currency.code}
                  clientSecret={stripeClientSecret}
                  onSuccess={handleStripeSuccess}
                  onError={handleStripeError}
                  paymentMethod={paymentMethod}
                />
                <div className="text-center mt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setPaymentMethod(null);
                      setStripeClientSecret("");
                    }}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ← Choose different payment method
                  </Button>
                </div>
              </div>
            )}



            {!paymentMethod && (
              <div className="text-center">
                <p className="text-xs text-gray-600 mb-2">
                  🔒 All payments are secure and encrypted
                </p>
                <p className="text-xs text-gray-500">
                  SSL protected • PCI compliant • Multiple currencies supported
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}