import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { TaskSectionSkeleton } from "./TaskSectionSkeleton";
import { Scale, ChevronDown, ChevronUp } from "lucide-react";
import { SortableTaskList } from "./SortableTaskList";
import { TaskForm } from "./TaskForm";
import { SupportiveTooltip } from "./SupportiveTooltip";
import { tooltipContent } from "@/lib/tooltipContent";
import type { Task } from "@shared/schema";

interface LegalSectionProps {
  tasks: Task[];
  isLoading: boolean;
}

export function LegalSection({ tasks, isLoading }: LegalSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const completedTasks = tasks.filter(task => task.status === "completed").length;
  const totalTasks = tasks.length;

  return (
    <div className="bg-white rounded-lg border border-gray-200 w-full h-full flex flex-col">
      <div 
        className="px-4 py-3 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors flex-shrink-0"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Scale className="w-4 h-4 text-sage-600" />
            <h3 className="font-medium text-gray-900">Legal & Administrative</h3>
            <SupportiveTooltip 
              content={tooltipContent.legalRequirements}
              side="right"
              trigger="info"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-xs">
              {completedTasks}/{totalTasks}
            </Badge>
            {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
          </div>
        </div>
      </div>
      
      {isExpanded && (
        <div className="p-4 flex-grow">
        {isLoading ? (
          <TaskSectionSkeleton />
        ) : tasks.length > 0 ? (
          <SortableTaskList tasks={tasks} categoryId="legal" />
        ) : (
          <div className="text-center py-6">
            <Scale className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600 mb-3">No legal tasks yet</p>
            <TaskForm categoryId="legal" />
          </div>
        )}
        </div>
      )}
    </div>
  );
}
