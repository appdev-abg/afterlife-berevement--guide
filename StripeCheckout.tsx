import { useState } from "react";
import { useStripe, useElements, PaymentElement, Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

// Initialize Stripe
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface StripeCheckoutFormProps {
  onSuccess: () => void;
  onError: (error: string) => void;
  amount: number;
  currency: string;
  paymentMethod?: string;
}

function StripeCheckoutForm({ onSuccess, onError, amount, currency, paymentMethod = 'stripe' }: StripeCheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/donations?success=true`,
      },
    });

    if (error) {
      onError(error.message || "Payment failed");
    } else {
      onSuccess();
    }

    setIsProcessing(false);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-center">
          Complete Your {currency.toUpperCase()} {amount} Donation
        </CardTitle>
        <p className="text-sm text-gray-600 text-center">
          {paymentMethod === 'apple-pay' ? 'Complete with Apple Pay • Touch ID or Face ID' :
           paymentMethod === 'google-pay' ? 'Complete with Google Pay • Quick and secure' :
           'Pay with Apple Pay, Google Pay, or credit card • Powered by Stripe'}
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <PaymentElement 
            options={{
              layout: "tabs",
              wallets: {
                applePay: "auto",
                googlePay: "auto"
              },
              fields: {
                billingDetails: "auto"
              }
            }}
          />
          <Button 
            type="submit" 
            disabled={!stripe || isProcessing}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            size="lg"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              `Donate ${currency.toUpperCase()} ${amount}`
            )}
          </Button>
        </form>
        
      </CardContent>
    </Card>
  );
}

interface StripeCheckoutProps {
  amount: number;
  currency: string;
  onSuccess: () => void;
  onError: (error: string) => void;
  clientSecret: string;
  paymentMethod?: string;
}

export default function StripeCheckout({ 
  amount, 
  currency, 
  onSuccess, 
  onError, 
  clientSecret,
  paymentMethod = 'stripe'
}: StripeCheckoutProps) {
  const options = {
    clientSecret,
    appearance: {
      theme: 'stripe' as const,
      variables: {
        colorPrimary: '#3b82f6',
        colorBackground: '#ffffff',
        colorText: '#1f2937',
      },
    }
  };

  return (
    <Elements stripe={stripePromise} options={options}>
      <StripeCheckoutForm 
        amount={amount} 
        currency={currency} 
        onSuccess={onSuccess} 
        onError={onError}
        paymentMethod={paymentMethod}
      />
    </Elements>
  );
}