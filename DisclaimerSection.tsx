import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Heart, Shield, Phone, Mail, RefreshCw, ExternalLink, Eye, Gavel } from "lucide-react";

interface DisclaimerSectionProps {
  variant?: "compact" | "full";
  className?: string;
}

export function DisclaimerSection({ variant = "full", className = "" }: DisclaimerSectionProps) {
  if (variant === "compact") {
    return (
      <Card className={`bg-amber-50 border-amber-200 ${className}`}>
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div className="space-y-2">
              <h4 className="font-semibold text-amber-800">Important Disclaimer</h4>
              <p className="text-sm text-amber-700">
                AfterLife provides general guidance and emotional support. It does not replace professional medical, legal, or mental health advice. 
                If you're experiencing intense grief or thoughts of self-harm, please contact emergency services or a licensed professional immediately.
              </p>
              <p className="text-xs text-amber-600">
                <Mail className="w-3 h-3 inline mr-1" />
                Questions? Email us at <a href="mailto:support@afterlife-guide.com" className="underline">support@afterlife-guide.com</a>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200 shadow-lg ${className}`}>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center space-x-3 text-amber-800">
          <div className="p-2 bg-amber-100 rounded-lg">
            <Heart className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold">Welcome to AfterLife</h3>
            <p className="text-sm font-normal text-amber-700">You're never alone on this journey</p>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-white/80 rounded-lg p-4 border border-amber-200">
          <p className="text-gray-700 leading-relaxed">
            AfterLife is here to guide you with compassion and clarity, giving you the support and information you need every step of the way.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Shield className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">What AfterLife Does</h4>
                <p className="text-sm text-gray-600">
                  Offers general guidance and emotional support as you navigate loss. Think of us as a caring companion, not a licensed expert.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Gavel className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">No Professional Relationship</h4>
                <p className="text-sm text-gray-600">
                  Using AfterLife does not create a doctor-patient or counselor-client bond. We provide friendly guidance, not professional services.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Eye className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">Information Accuracy</h4>
                <p className="text-sm text-gray-600">
                  We review and update our resources regularly, but cannot guarantee every detail is error-free. Always double-check critical information.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <Phone className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-red-800">When to Seek Immediate Help</h4>
                  <p className="text-sm text-red-700 mb-2">
                    Grief can feel overwhelming. Please reach out if you experience:
                  </p>
                  <ul className="text-sm text-red-700 space-y-1">
                    <li>• Intense grief lasting beyond what you can manage</li>
                    <li>• Persistent thoughts of self-harm or harming others</li>
                    <li>• Severe depression impacting your daily life</li>
                  </ul>
                  <Badge variant="destructive" className="mt-2">
                    Contact emergency services or a licensed professional immediately
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2 bg-cyan-100 rounded-lg">
                <ExternalLink className="w-4 h-4 text-cyan-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">External Links & Privacy</h4>
                <p className="text-sm text-gray-600">
                  We may connect you to third-party websites. We handle your data according to our Privacy Policy.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/80 rounded-lg p-4 border border-amber-200">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center space-x-2">
              <RefreshCw className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-700">We may enhance features at any time</span>
            </div>
            <div className="flex items-center space-x-2">
              <Mail className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-700">
                Questions? Email us at{" "}
                <a href="mailto:support@afterlife-guide.com" className="text-blue-600 hover:text-blue-800 underline">
                  support@afterlife-guide.com
                </a>
              </span>
            </div>
          </div>
        </div>

        <div className="text-center">
          <p className="text-sm text-amber-700 font-medium">
            Take things at your own pace—whenever you're ready, we'll be here.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}