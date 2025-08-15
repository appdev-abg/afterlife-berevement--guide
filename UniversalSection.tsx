import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Globe, ChevronDown, ChevronUp } from "lucide-react";
import { SortableTaskList } from "./SortableTaskList";
import { SupportiveTooltip } from "./SupportiveTooltip";
import { tooltipContent } from "@/lib/tooltipContent";
import type { Task } from "@shared/schema";
import { cn } from "@/lib/utils";

interface UniversalSectionProps {
  tasks: Task[];
  isLoading: boolean;
}

export function UniversalSection({ tasks, isLoading }: UniversalSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const completedTasks = tasks.filter(task => task.status === "completed").length;
  const totalTasks = tasks.length;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  if (isLoading) {
    return (
      <Card className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <CardHeader 
          className="px-6 py-4 bg-blue-50 border-b border-blue-100 cursor-pointer"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-3">
              <div className="p-2 bg-blue-400 rounded-lg">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Universal Life Management</h3>
                <p className="text-sm text-gray-600">Standard tasks for everyone</p>
              </div>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <div className="animate-pulse bg-gray-200 h-6 w-16 rounded"></div>
              {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </div>
          </div>
        </CardHeader>
        {isExpanded && (
          <CardContent className="p-6">
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse bg-gray-100 h-32 rounded-lg"></div>
              ))}
            </div>
          </CardContent>
        )}
      </Card>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 w-full h-full flex flex-col">
      <div 
        className="px-4 py-3 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors flex-shrink-0"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Globe className="w-4 h-4 text-blue-600" />
            <h3 className="font-medium text-gray-900">Universal Life Management</h3>
            <SupportiveTooltip 
              content="Essential tasks that apply regardless of location, like updating online accounts and handling subscriptions."
              side="right"
              trigger="info"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-xs">
              {completedTasks}/{totalTasks}
            </Badge>
            {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </div>
        </div>
      </div>
      
      {isExpanded && (
        <div className="p-4 flex-grow">
          {tasks.length === 0 ? (
            <div className="text-center py-6">
              <Globe className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">No universal tasks available</p>
            </div>
          ) : (
            <SortableTaskList tasks={tasks} categoryId="universal" />
          )}
        </div>
      )}
    </div>
  );
}