import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Sun, Moon, Coffee, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { User } from "@shared/schema";

interface PersonalizedGreetingProps {
  user: User;
  onComplete?: () => void;
}

export function PersonalizedGreeting({ user, onComplete }: PersonalizedGreetingProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);

  // Get time-appropriate greeting
  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: "Good morning", icon: Sun, color: "text-amber-500" };
    if (hour < 17) return { text: "Good afternoon", icon: Coffee, color: "text-orange-500" };
    return { text: "Good evening", icon: Moon, color: "text-indigo-500" };
  };

  // Get personalized messages
  const getPersonalizedMessages = () => {
    const firstName = user.firstName || "there";
    const timeGreeting = getTimeBasedGreeting();
    
    return [
      {
        text: `${timeGreeting.text}, ${firstName}`,
        icon: timeGreeting.icon,
        color: timeGreeting.color,
        subtitle: "Welcome back to your bereavement guide"
      },
      {
        text: "We're here to support you",
        icon: Heart,
        color: "text-coral-500",
        subtitle: "Every step of your journey matters"
      },
      {
        text: "Your dashboard is ready",
        icon: Star,
        color: "text-sage-500",
        subtitle: "Let's continue where you left off"
      }
    ];
  };

  const messages = getPersonalizedMessages();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentStep < messages.length - 1) {
        setCurrentStep(prev => prev + 1);
      } else {
        // Start fade out after showing all messages
        setTimeout(() => {
          setIsVisible(false);
          setTimeout(() => {
            onComplete?.();
          }, 500);
        }, 2000);
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [currentStep, messages.length, onComplete]);

  if (!isVisible) return null;

  const currentMessage = messages[currentStep];
  const IconComponent = currentMessage.icon;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ 
            type: "spring",
            stiffness: 300,
            damping: 30
          }}
          className="max-w-md w-full"
        >
          <Card className="bg-white/95 backdrop-blur border-0 shadow-2xl">
            <CardContent className="p-8 text-center">
              {/* Icon Animation */}
              <motion.div
                key={currentStep}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ 
                  type: "spring",
                  stiffness: 260,
                  damping: 20,
                  delay: 0.2
                }}
                className="mb-6 flex justify-center"
              >
                <div className={`w-16 h-16 rounded-full bg-gradient-to-br from-sage-100 to-softblue-100 flex items-center justify-center`}>
                  <IconComponent className={`w-8 h-8 ${currentMessage.color}`} />
                </div>
              </motion.div>

              {/* Main Message */}
              <motion.h2
                key={`title-${currentStep}`}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-2xl font-semibold text-gray-900 mb-3"
              >
                {currentMessage.text}
              </motion.h2>

              {/* Subtitle */}
              <motion.p
                key={`subtitle-${currentStep}`}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="text-gray-600 mb-6"
              >
                {currentMessage.subtitle}
              </motion.p>

              {/* Progress Indicators */}
              <div className="flex justify-center space-x-2">
                {messages.map((_, index) => (
                  <motion.div
                    key={index}
                    initial={{ scale: 0.5 }}
                    animate={{ 
                      scale: index === currentStep ? 1.2 : 1,
                      backgroundColor: index <= currentStep ? "rgb(156, 170, 139)" : "rgb(229, 231, 235)"
                    }}
                    transition={{ duration: 0.3 }}
                    className="w-2 h-2 rounded-full"
                  />
                ))}
              </div>

              {/* Static decorative hearts - no animation */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg opacity-20">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute"
                    style={{
                      top: `${20 + i * 20}%`,
                      left: `${20 + i * 30}%`,
                    }}
                  >
                    <Heart className="w-4 h-4 text-coral-300 fill-current" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}