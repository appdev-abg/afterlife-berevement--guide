import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Phone, MessageCircle, ExternalLink } from "lucide-react";

export function SupportSection() {
  const [selectedMood, setSelectedMood] = useState<string>("");

  const moodOptions = [
    { emoji: "😔", label: "Struggling", value: "struggling" },
    { emoji: "😐", label: "Coping", value: "coping" },
    { emoji: "🙂", label: "Managing", value: "managing" },
    { emoji: "😊", label: "Better", value: "better" },
  ];

  const supportResources = [
    {
      name: "Cruse Bereavement Care",
      phone: "0808 808 1677",
      description: "Free support, advice and information",
      icon: Phone,
      url: "https://www.cruse.org.uk",
    },
    {
      name: "Samaritans",
      phone: "116 123",
      description: "24/7 emotional support",
      icon: MessageCircle,
      url: "https://www.samaritans.org",
    },
  ];

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <CardHeader className="px-6 py-4 bg-purple-50 border-b border-purple-100">
        <CardTitle className="flex items-center space-x-3">
          <div className="p-2 bg-purple-400 rounded-lg">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Emotional Support</h3>
            <p className="text-sm text-gray-600">Resources for your wellbeing</p>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-6">
          {/* Daily Check-in */}
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
            <h4 className="font-medium text-gray-900 mb-2">Daily Check-in</h4>
            <p className="text-sm text-gray-600 mb-3">How are you feeling today?</p>
            <div className="flex space-x-2">
              {moodOptions.map((mood) => (
                <button
                  key={mood.value}
                  onClick={() => setSelectedMood(mood.value)}
                  className={`w-10 h-10 text-lg rounded-full transition-colors ${
                    selectedMood === mood.value
                      ? "bg-purple-200"
                      : "hover:bg-purple-100"
                  }`}
                  title={mood.label}
                >
                  {mood.emoji}
                </button>
              ))}
            </div>
            {selectedMood && (
              <p className="text-sm text-purple-700 mt-2">
                Thank you for sharing. Remember, it's okay to have difficult days.
              </p>
            )}
          </div>
          
          {/* Support Resources */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Support Resources</h4>
            <div className="space-y-3">
              {supportResources.map((resource, index) => (
                <a
                  key={index}
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors group"
                >
                  <div className="p-2 bg-sage-100 rounded-lg group-hover:bg-sage-200 transition-colors">
                    <resource.icon className="w-4 h-4 text-sage-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <p className="font-medium text-gray-900">{resource.name}</p>
                      <ExternalLink className="w-3 h-3 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-600">{resource.phone}</p>
                    <p className="text-xs text-gray-500">{resource.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
          
          {/* Grief Resources */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900">Understanding Grief</h4>
            <div className="text-sm text-gray-700 space-y-2">
              <p>
                Grief is a natural response to loss. There's no "right" way to grieve, 
                and everyone's journey is different.
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-600">
                <li>Allow yourself to feel your emotions</li>
                <li>Take care of your physical health</li>
                <li>Accept help from others</li>
                <li>Be patient with yourself</li>
              </ul>
            </div>
          </div>
          
          {/* Action Button */}
          <div className="pt-4 border-t border-gray-200">
            <Button className="w-full bg-beige-100 hover:bg-beige-200 text-beige-800 font-medium">
              View Complete Grief Guide
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
