import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, MessageCircle, Phone, BookOpen, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FloatingAction {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
  color: string;
}

interface FloatingActionButtonProps {
  actions: FloatingAction[];
}

export function FloatingActionButton({ actions }: FloatingActionButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Action items */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-16 right-0 space-y-3"
          >
            {actions.map((action, index) => {
              const IconComponent = action.icon;
              return (
                <motion.div
                  key={action.id}
                  initial={{ opacity: 0, scale: 0, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0, y: 20 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-end"
                >
                  {/* Label */}
                  <div className="bg-gray-900 text-white px-3 py-1 rounded-lg text-xs mr-3 whitespace-nowrap">
                    {action.label}
                  </div>
                  
                  {/* Action button */}
                  <Button
                    size="sm"
                    onClick={action.action}
                    className={`${action.color} rounded-full w-12 h-12 shadow-lg hover:shadow-xl transition-all duration-200`}
                  >
                    <IconComponent className="w-5 h-5" />
                  </Button>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main FAB */}
      <motion.div
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Button
          onClick={toggleMenu}
          className={`
            rounded-full w-14 h-14 shadow-lg hover:shadow-xl transition-all duration-300
            ${isOpen 
              ? 'bg-red-500 hover:bg-red-600 rotate-45' 
              : 'bg-sage-500 hover:bg-sage-600'
            }
          `}
        >
          {isOpen ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <Plus className="w-6 h-6 text-white" />
          )}
        </Button>
      </motion.div>
    </div>
  );
}

// Pre-configured floating action button for the bereavement app
export function SupportFloatingActionButton() {
  const supportActions: FloatingAction[] = [
    {
      id: 'chat',
      label: 'Live Chat Support',
      icon: MessageCircle,
      action: () => {
        // Open chat support
        console.log('Opening live chat support');
      },
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      id: 'crisis',
      label: 'Crisis Helpline',
      icon: Phone,
      action: () => {
        // Open crisis helpline
        window.open('tel:988', '_blank');
      },
      color: 'bg-red-500 hover:bg-red-600'
    },
    {
      id: 'resources',
      label: 'Support Resources',
      icon: BookOpen,
      action: () => {
        // Navigate to resources
        window.location.href = '/resources';
      },
      color: 'bg-purple-500 hover:bg-purple-600'
    },
    {
      id: 'grief',
      label: 'Grief Counseling',
      icon: Heart,
      action: () => {
        // Find grief counseling
        console.log('Finding grief counseling resources');
      },
      color: 'bg-coral-500 hover:bg-coral-600'
    }
  ];

  return <FloatingActionButton actions={supportActions} />;
}