import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Heart, CreditCard, Gift, Users, Zap } from "lucide-react";
import { getRegionCurrency } from "@/lib/regionUtils";

export function DonationCard() {
  const [selectedOffering, setSelectedOffering] = useState<string | null>(null);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [showForm, setShowForm] = useState<boolean>(false);

  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  
  // Get user's region to determine currency
  const { data: user } = useQuery({ queryKey: ["/api/auth/user"] });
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

  const createDonationMutation = useMutation({
    mutationFn: async (donationData: any) => {
      const response = await apiRequest("POST", "/api/create-payment-intent", donationData);
      return response.json();
    },
    onSuccess: (data) => {
      // In a real implementation, this would redirect to Stripe Checkout
      // For now, we'll redirect to the dedicated donate page
      window.location.href = "/donate";
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Please sign in to make a donation.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 1000);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to process donation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDonate = (amount?: number) => {
    if (!isAuthenticated) {
      toast({
        title: "Sign In Required",
        description: "Please sign in to make a donation.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
      return;
    }

    const finalAmount = amount || (customAmount ? parseFloat(customAmount) : 0);
    
    if (finalAmount < 1) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid donation amount.",
        variant: "destructive",
      });
      return;
    }

    // Redirect to dedicated donation page with amount
    const params = new URLSearchParams({
      amount: finalAmount.toString(),
      ...(message && { message: message.trim() }),
      ...(isAnonymous && { anonymous: 'true' })
    });
    window.location.href = `/donations?${params.toString()}`;
  };

  const handleOfferingSelect = (offering: any) => {
    setSelectedOffering(offering.id);
    setCustomAmount("");
    handleDonate(offering.amount);
  };

  return (
    <Card className="bg-gradient-to-br from-coral-50 to-coral-100 rounded-xl shadow-sm border border-coral-200 overflow-hidden">
      <CardHeader className="px-6 py-4 border-b border-coral-200">
        <CardTitle className="flex items-center space-x-3">
          <div className="p-2 bg-coral-400 rounded-lg">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Support Our Mission</h3>
            <p className="text-sm text-gray-700">Help families worldwide access bereavement support</p>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          <p className="text-sm text-gray-700">
            Your donation helps us maintain the platform and develop new features for families worldwide.
          </p>
          
          {!showForm ? (
            <>
              {/* Donation Offerings */}
              <div className="space-y-3">
                {donationOfferings.map((offering) => {
                  const IconComponent = offering.icon;
                  return (
                    <div
                      key={offering.id}
                      onClick={() => handleOfferingSelect(offering)}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:shadow-md ${
                        offering.color === 'coral' ? 'border-coral-200 hover:border-coral-300 hover:bg-coral-50' :
                        offering.color === 'blue' ? 'border-blue-200 hover:border-blue-300 hover:bg-blue-50' :
                        offering.color === 'emerald' ? 'border-emerald-200 hover:border-emerald-300 hover:bg-emerald-50' :
                        'border-purple-200 hover:border-purple-300 hover:bg-purple-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-lg ${
                            offering.color === 'coral' ? 'bg-coral-100' :
                            offering.color === 'blue' ? 'bg-blue-100' :
                            offering.color === 'emerald' ? 'bg-emerald-100' :
                            'bg-purple-100'
                          }`}>
                            <IconComponent className={`w-5 h-5 ${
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
              
              <div className="flex space-x-2">
                <Button
                  onClick={() => setShowForm(true)}
                  variant="outline"
                  className="flex-1 border-coral-300 text-coral-700 hover:bg-coral-50"
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Custom Amount
                </Button>
                <Button
                  onClick={() => window.location.href = "/donations"}
                  className="flex-1 bg-coral-400 hover:bg-coral-500 text-white"
                >
                  View All Options
                </Button>
              </div>
            </>
          ) : (
            <>
              {/* Custom Donation Form */}
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Custom Amount ({currency.symbol})
                  </label>
                  <Input
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder={`Enter amount in ${currency.code}`}
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className="border-coral-200 focus:border-coral-400"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Optional Message
                  </label>
                  <Textarea
                    placeholder="Share why you're donating (optional)"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={2}
                    className="border-coral-200 focus:border-coral-400"
                  />
                </div>
                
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
                
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowForm(false)}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={() => handleDonate()}
                    className="flex-1 bg-coral-400 hover:bg-coral-500 text-white"
                  >
                    Continue to Payment
                  </Button>
                </div>
              </div>
            </>
          )}
          
          <p className="text-xs text-gray-600 text-center">
            🔒 Secure payments via Stripe & PayPal • All currencies supported
          </p>

        </div>
      </CardContent>
    </Card>
  );
}
