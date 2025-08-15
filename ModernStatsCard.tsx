import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface ModernStatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
    label: string;
  };
  color?: 'sage' | 'blue' | 'coral' | 'purple' | 'emerald';
  delay?: number;
}

export function ModernStatsCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  trend, 
  color = 'sage',
  delay = 0 
}: ModernStatsCardProps) {
  const colorClasses = {
    sage: {
      bg: 'bg-light-sage-lightest',
      icon: 'bg-light-sage-lighter text-medium-sage-dark',
      text: 'text-medium-sage-dark',
      accent: 'text-medium-sage'
    },
    blue: {
      bg: 'bg-blue-50',
      icon: 'bg-blue-100 text-blue-600',
      text: 'text-blue-600',
      accent: 'text-blue-500'
    },
    coral: {
      bg: 'bg-orange-50',
      icon: 'bg-orange-100 text-orange-600',
      text: 'text-orange-600',
      accent: 'text-orange-500'
    },
    purple: {
      bg: 'bg-purple-50',
      icon: 'bg-purple-100 text-purple-600',
      text: 'text-purple-600',
      accent: 'text-purple-500'
    },
    emerald: {
      bg: 'bg-emerald-50',
      icon: 'bg-emerald-100 text-emerald-600',
      text: 'text-emerald-600',
      accent: 'text-emerald-500'
    }
  };

  const colors = colorClasses[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={`rounded-md p-3 border border-gray-100 interactive-card relative overflow-hidden gentle-transition ${colors.bg}`}
    >
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-12 h-12 opacity-5">
        <Icon className="w-full h-full" />
      </div>
      {/* Content */}
      <div className="relative z-10">
        {/* Icon and trend */}
        <div className="flex items-start justify-between mb-2">
          <div className={`${colors.icon} p-1.5 rounded-md`}>
            <Icon className="w-4 h-4" />
          </div>
          
          {trend && (
            <div className={`text-xs px-2 py-1 rounded-full ${
              trend.isPositive 
                ? 'bg-green-100 text-green-700' 
                : 'bg-red-100 text-red-700'
            }`}>
              {trend.isPositive ? '+' : ''}{trend.value}%
            </div>
          )}
        </div>

        {/* Value */}
        <div className="mb-1">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: delay + 0.2 }}
            className="text-lg font-bold text-gray-900"
          >
            {value}
          </motion.div>
        </div>

        {/* Title */}
        <h3 className={`text-xs font-medium ${colors.text} mb-1`}>
          {title}
        </h3>

        {/* Subtitle */}
        {subtitle && (
          <p className="text-xs text-gray-500">
            {subtitle}
          </p>
        )}

        {/* Trend label */}
        {trend && (
          <p className="text-xs text-gray-400 mt-2">
            {trend.label}
          </p>
        )}
      </div>
      {/* Hover effect overlay */}
      <div className="absolute inset-0 opacity-0 hover:opacity-5 transition-opacity duration-300 bg-white" />
    </motion.div>
  );
}