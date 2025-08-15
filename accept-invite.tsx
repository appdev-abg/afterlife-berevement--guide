import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, CheckCircle, XCircle, Loader2 } from "lucide-react";

export default function AcceptInvite() {
  const [, params] = useRoute("/accept-invite/:token");
  const { user, isAuthenticated, isLoading } = useAuth();
  const [status, setStatus] = useState<"loading" | "success" | "error" | "unauthorized">("loading");
  const { toast } = useToast();

  const acceptMutation = useMutation({
    mutationFn: async (token: string) => {
      const response = await apiRequest("POST", `/api/family-members/accept/${token}`);
      return response.json();
    },
    onSuccess: () => {
      setStatus("success");
      toast({
        title: "Success!",
        description: "You've successfully joined the family collaboration.",
      });
    },
    onError: (error: any) => {
      setStatus("error");
      toast({
        title: "Error",
        description: error.message || "Failed to accept invite. The link may be invalid or expired.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setStatus("unauthorized");
      return;
    }

    if (isAuthenticated && params?.token) {
      acceptMutation.mutate(params.token);
    }
  }, [isAuthenticated, isLoading, params?.token]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sage-50 to-softblue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex items-center justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-sage-600" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (status === "unauthorized") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sage-50 to-softblue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-amber-600" />
            </div>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>
              You need to sign in to accept this family invitation.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button 
              onClick={() => window.location.href = "/api/login"}
              className="w-full"
            >
              Sign In to Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (status === "loading" || acceptMutation.isPending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sage-50 to-softblue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-sage-100 rounded-full flex items-center justify-center mb-4">
              <Loader2 className="w-6 h-6 animate-spin text-sage-600" />
            </div>
            <CardTitle>Processing Invitation</CardTitle>
            <CardDescription>
              Please wait while we process your family invitation...
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sage-50 to-softblue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <CardTitle>Welcome to the Family!</CardTitle>
            <CardDescription>
              You've successfully joined the family collaboration. You can now help manage tasks and provide support during this difficult time.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
              <p className="mb-2"><strong>What you can do:</strong></p>
              <ul className="text-left space-y-1">
                <li>• View all family tasks</li>
                <li>• Accept task assignments</li>
                <li>• Add comments and updates</li>
                <li>• Collaborate with other family members</li>
              </ul>
            </div>
            <Button 
              onClick={() => window.location.href = "/"}
              className="w-full"
            >
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sage-50 to-softblue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>
            <CardTitle>Invitation Error</CardTitle>
            <CardDescription>
              There was a problem accepting your invitation. The link may be invalid, expired, or already used.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
              <p><strong>What to try:</strong></p>
              <ul className="text-left space-y-1 mt-2">
                <li>• Ask for a new invitation link</li>
                <li>• Check if you're already a family member</li>
                <li>• Contact the person who invited you</li>
              </ul>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline"
                onClick={() => window.location.href = "/"}
                className="flex-1"
              >
                Go to Dashboard
              </Button>
              <Button 
                onClick={() => window.location.reload()}
                className="flex-1"
              >
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}