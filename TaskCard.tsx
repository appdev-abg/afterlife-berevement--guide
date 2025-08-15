import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Clock, Circle, Edit3, Save, X, User, Calendar } from "lucide-react";
import type { Task, TaskCategory, User as UserType } from "@shared/schema";
import { cn } from "@/lib/utils";

import { TaskAssignment } from "./TaskAssignment";
import { TaskComments } from "./TaskComments";

interface TaskCardProps {
  task: Task & { completedBy?: string | null };
}

export function TaskCard({ task }: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: task.title,
    description: task.description || "",
    priority: task.priority,
    dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : "",
    notes: task.notes || ""
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get categories for the priority/category dropdown
  const { data: categories = [] } = useQuery<TaskCategory[]>({
    queryKey: ["/api/categories"],
  });

  // Get user who completed the task (if any)
  const { data: completedByUser } = useQuery<UserType>({
    queryKey: ["/api/users", task.completedBy],
    enabled: !!task.completedBy,
  });

  const updateTaskMutation = useMutation({
    mutationFn: async (updates: Partial<Task>) => {
      await apiRequest("PUT", `/api/tasks/${task.id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setIsEditing(false);
      toast({
        title: "Task Updated",
        description: "Your task has been successfully updated.",
      });
    },
    onError: (error: any) => {
      console.error('Task update error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleStatusChange = (newStatus: string) => {
    const updates: Partial<Task> = { status: newStatus };
    
    if (newStatus === "started" && !task.startedAt) {
      updates.startedAt = new Date() as any;
    } else if (newStatus === "completed" && !task.completedAt) {
      updates.completedAt = new Date() as any;
    }


    updateTaskMutation.mutate(updates);
  };

  const handleSave = () => {
    const updates: Partial<Task> = {
      title: editData.title.trim(),
      description: editData.description.trim(),
      priority: editData.priority,
      notes: editData.notes.trim(),
      dueDate: editData.dueDate ? new Date(editData.dueDate) : undefined,
    };


    updateTaskMutation.mutate(updates);
  };

  const handleCancel = () => {
    setEditData({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : "",
      notes: task.notes || ""
    });
    setIsEditing(false);
  };

  const getStatusIcon = () => {
    switch (task.status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "started":
        return <Clock className="w-5 h-5 text-amber-500" />;
      default:
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = () => {
    switch (task.status) {
      case "completed":
        return "border-l-green-400 bg-green-50";
      case "started":
        return "border-l-amber-400 bg-amber-50";
      default:
        return "border-l-gray-300 bg-gray-50";
    }
  };

  const getPriorityBadge = (priority: string) => {
    const variants = {
      high: "bg-red-100 text-red-800 border-red-200",
      medium: "bg-amber-100 text-amber-800 border-amber-200",
      low: "bg-blue-100 text-blue-800 border-blue-200",
    };

    return (
      <Badge variant="outline" className={cn("text-xs", variants[priority as keyof typeof variants])}>
        {priority}
      </Badge>
    );
  };

  const getStatusBadge = () => {
    const variants = {
      completed: "bg-green-100 text-green-800",
      started: "bg-amber-100 text-amber-800",
      not_started: "bg-gray-100 text-gray-800",
    };

    const labels = {
      completed: "Completed",
      started: "In Progress",
      not_started: "Not Started",
    };

    return (
      <Badge className={cn("text-xs", variants[task.status as keyof typeof variants])}>
        {labels[task.status as keyof typeof labels]}
      </Badge>
    );
  };

  if (isEditing) {
    return (
      <div className="border border-gray-200 rounded-lg p-4 bg-white space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-gray-900">Edit Task</h4>
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="outline" onClick={handleCancel}>
              <X className="w-4 h-4 mr-1" />
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave} disabled={updateTaskMutation.isPending}>
              <Save className="w-4 h-4 mr-1" />
              {updateTaskMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Title</label>
            <Input
              value={editData.title}
              onChange={(e) => setEditData({ ...editData, title: e.target.value })}
              placeholder="Task title"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Description</label>
            <Textarea
              value={editData.description}
              onChange={(e) => setEditData({ ...editData, description: e.target.value })}
              placeholder="Task description"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Status</label>
              <Select value={task.status || "not_started"} onValueChange={(value) => handleStatusChange(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="not_started">Not Started</SelectItem>
                  <SelectItem value="started">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Priority</label>
              <Select value={editData.priority || "medium"} onValueChange={(value) => setEditData({ ...editData, priority: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Due Date</label>
              <Input
                type="date"
                value={editData.dueDate}
                onChange={(e) => setEditData({ ...editData, dueDate: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Notes</label>
            <Textarea
              value={editData.notes}
              onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
              placeholder="Add notes..."
              rows={2}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-gray-200 rounded-lg p-3 bg-white hover:bg-gray-50 transition-colors">
      <div className="flex items-center space-x-3">
        <button
          onClick={() => setIsEditing(true)}
          className="flex-shrink-0 hover:bg-gray-100 rounded-full p-1 transition-colors"
          title="Click to open task details"
        >
          {getStatusIcon()}
        </button>
        
        <div 
          className="flex-1 min-w-0 cursor-pointer hover:bg-gray-100 rounded p-1 transition-colors"
          onClick={() => setIsEditing(true)}
        >
          <h4 className={cn("font-medium text-sm", task.status === "completed" ? "line-through text-gray-500" : "text-gray-900")}>
            {task.title}
          </h4>
          {task.description && (
            <p className="text-xs text-gray-600 mt-1">{task.description}</p>
          )}
        </div>
        
        <div className="flex items-center space-x-2 flex-shrink-0">
          {getPriorityBadge(task.priority || "medium")}
          {task.dueDate && (
            <div className="flex items-center text-xs text-gray-500">
              <Calendar className="w-3 h-3 mr-1" />
              {new Date(task.dueDate).toLocaleDateString()}
            </div>
          )}
          <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
            <Edit3 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Completion Information */}
      {task.status === "completed" && (task.completedAt || completedByUser) && (
        <div className="mt-2 pt-2 border-t border-gray-200">
          <div className="flex items-center text-xs text-gray-600">
            <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
            <span>
              Completed {task.completedAt && new Date(task.completedAt).toLocaleDateString()}
              {completedByUser && task.completedBy && (
                <>
                  {" by "}
                  <span className="font-medium text-gray-700">
                    {completedByUser.firstName || ''} {completedByUser.lastName || ''}
                  </span>
                </>
              )}
            </span>
          </div>
        </div>
      )}

      {/* Notes Display */}
      {task.notes && !isEditing && (
        <div className="mt-2 pt-2 border-t border-gray-200">
          <p className="text-xs text-gray-600">
            <strong>Notes:</strong> {task.notes}
          </p>
        </div>
      )}

      {/* Task Assignment and Comments (keeping existing functionality) */}
      <TaskAssignment taskId={task.id} />
      <TaskComments taskId={task.id} />
    </div>
  );
}