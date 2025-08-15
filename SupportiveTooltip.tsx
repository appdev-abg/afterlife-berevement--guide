import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HelpCircle, Info } from "lucide-react";

interface SupportiveTooltipProps {
  content: string;
  side?: "top" | "right" | "bottom" | "left";
  trigger?: "info" | "help" | "custom";
  children?: React.ReactNode;
  delayDuration?: number;
}

export function SupportiveTooltip({ 
  content, 
  side = "top", 
  trigger = "info",
  children,
  delayDuration = 300
}: SupportiveTooltipProps) {
  const renderTrigger = () => {
    if (children) return children;
    
    if (trigger === "help") {
      return (
        <HelpCircle className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors cursor-help" />
      );
    }
    
    return (
      <Info className="h-3 w-3 text-muted-foreground hover:text-foreground transition-colors cursor-help" />
    );
  };

  return (
    <TooltipProvider delayDuration={delayDuration}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="inline-flex items-center">
            {renderTrigger()}
          </div>
        </TooltipTrigger>
        <TooltipContent side={side} className="max-w-xs text-sm">
          <p className="leading-relaxed">{content}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}