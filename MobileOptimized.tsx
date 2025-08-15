import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface MobileOptimizedProps {
  children: ReactNode;
  className?: string;
}

/**
 * Mobile-optimized wrapper component for Android devices
 * Provides touch-friendly interactions and responsive layout
 */
export function MobileOptimized({ children, className }: MobileOptimizedProps) {
  return (
    <div className={cn(
      "mobile-optimized",
      // Touch-friendly spacing and sizing
      "touch-target",
      // Prevent text zoom on form inputs
      "text-base",
      // Smooth interactions
      "transition-all duration-200 ease-in-out",
      // Safe area padding for modern Android devices
      "pb-safe-bottom",
      className
    )}>
      {children}
    </div>
  );
}

interface TouchButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Touch-optimized button component for mobile devices
 */
function TouchButton({ 
  children, 
  onClick, 
  disabled = false, 
  variant = 'primary',
  size = 'md',
  className 
}: TouchButtonProps) {
  const baseClasses = "touch-target mobile-button-spacing rounded-lg font-medium transition-all duration-200 ease-in-out active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2";
  
  const variantClasses = {
    primary: "bg-sage-500 text-white hover:bg-sage-600 focus:ring-sage-500 disabled:bg-gray-300",
    secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200 focus:ring-gray-500 disabled:bg-gray-100",
    outline: "border-2 border-sage-500 text-sage-600 hover:bg-sage-50 focus:ring-sage-500 disabled:border-gray-300 disabled:text-gray-400",
    ghost: "text-sage-600 hover:bg-sage-50 focus:ring-sage-500 disabled:text-gray-400"
  };
  
  const sizeClasses = {
    sm: "px-3 py-2 text-sm",
    md: "px-4 py-3 text-base",
    lg: "px-6 py-4 text-lg"
  };
  
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      {children}
    </button>
  );
}

interface SwipeCardProps {
  children: ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  className?: string;
}

/**
 * Card component with swipe gesture support for mobile
 */
function SwipeCard({ children, onSwipeLeft, onSwipeRight, className }: SwipeCardProps) {
  return (
    <div 
      className={cn(
        "swipe-hint bg-white rounded-lg shadow-sm border border-gray-200 mobile-card-spacing",
        "transform transition-transform duration-200 ease-in-out",
        "hover:shadow-md active:scale-98",
        className
      )}
    >
      {children}
    </div>
  );
}

interface MobileModalProps {
  children: ReactNode;
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  className?: string;
}

/**
 * Mobile-optimized modal that slides up from bottom on small screens
 */
function MobileModal({ children, isOpen, onClose, title, className }: MobileModalProps) {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black bg-opacity-50 md:items-center">
      <div 
        className={cn(
          "mobile-modal w-full max-w-lg bg-white shadow-xl",
          "md:rounded-lg md:max-h-96 md:relative md:bottom-auto",
          "animate-in slide-in-from-bottom-full duration-300 ease-out",
          "md:animate-in md:fade-in md:zoom-in-95",
          className
        )}
      >
        {title && (
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mobile-text-base">{title}</h3>
            <TouchButton 
              variant="ghost" 
              size="sm" 
              onClick={onClose}
              className="p-2"
            >
              ✕
            </TouchButton>
          </div>
        )}
        <div className="p-4 max-h-80 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}

interface MobileGridProps {
  children: ReactNode;
  columns?: 1 | 2 | 3;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Responsive grid optimized for mobile devices
 */
function MobileGrid({ children, columns = 1, gap = 'md', className }: MobileGridProps) {
  const gridClasses = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
  };
  
  const gapClasses = {
    sm: "gap-3",
    md: "gap-4 sm:gap-6",
    lg: "gap-6 sm:gap-8"
  };
  
  return (
    <div className={cn(
      "grid",
      gridClasses[columns],
      gapClasses[gap],
      className
    )}>
      {children}
    </div>
  );
}

export default MobileOptimized;
export { TouchButton, SwipeCard, MobileModal, MobileGrid };