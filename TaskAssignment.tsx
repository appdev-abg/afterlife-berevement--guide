import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Users, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import type { FamilyMember, TaskAssignment } from "@shared/schema";

interface TaskAssignmentProps {
  taskId: string;
  currentAssignments?: TaskAssignment[];
}

export function TaskAssignment({ taskId }: TaskAssignmentProps) {
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState("");
  const [notes, setNotes] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: members = [] } = useQuery<FamilyMember[]>({
    queryKey: ["/api/family-members"],
  });

  const { data: assignments = [] } = useQuery<TaskAssignment[]>({
    queryKey: ["/api/tasks", taskId, "assignments"],
  });

  const assignMutation = useMutation({
    mutationFn: async (data: { assignedToUserId: string; notes?: string }) => {
      const response = await apiRequest("POST", `/api/tasks/${taskId}/assign`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", taskId, "assignments"] });
      setIsAssignOpen(false);
      setSelectedMember("");
      setNotes("");
      toast({
        title: "Task Assigned",
        description: "The task has been assigned successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to assign task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ assignmentId, status }: { assignmentId: string; status: string }) => {
      await apiRequest("PATCH", `/api/assignments/${assignmentId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", taskId, "assignments"] });
      toast({
        title: "Status Updated",
        description: "Assignment status has been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update status.",
        variant: "destructive",
      });
    },
  });

  const handleAssign = () => {
    if (!selectedMember) return;
    assignMutation.mutate({
      assignedToUserId: selectedMember,
      notes: notes.trim() || undefined,
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "accepted":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "declined":
        return <XCircle className="w-4 h-4 text-red-600" />;
      case "completed":
        return <CheckCircle className="w-4 h-4 text-blue-600" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "accepted":
        return <Badge variant="default" className="bg-green-100 text-green-800">Accepted</Badge>;
      case "declined":
        return <Badge variant="destructive">Declined</Badge>;
      case "completed":
        return <Badge variant="default" className="bg-blue-100 text-blue-800">Completed</Badge>;
      default:
        return <Badge variant="secondary">Assigned</Badge>;
    }
  };

  // Only show if there are family members
  if (members.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium flex items-center gap-2">
          <Users className="w-4 h-4" />
          Assignments ({assignments.length})
        </h4>
        
        <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="flex items-center gap-2">
              <UserPlus className="w-3 h-3" />
              Assign
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign Task</DialogTitle>
              <DialogDescription>
                Assign this task to a family member for completion.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="member">Assign to</Label>
                <Select value={selectedMember} onValueChange={setSelectedMember}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a family member" />
                  </SelectTrigger>
                  <SelectContent>
                    {members
                      .filter((member: FamilyMember) => member.status === "accepted")
                      .map((member: FamilyMember) => (
                        <SelectItem key={member.id} value={member.memberUserId || member.id}>
                          {member.inviteEmail || "Family Member"}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="notes">Notes (optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Add any specific instructions or context..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>
              
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsAssignOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleAssign}
                  disabled={!selectedMember || assignMutation.isPending}
                >
                  {assignMutation.isPending ? "Assigning..." : "Assign Task"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      
      {assignments.length > 0 && (
        <div className="space-y-2">
          {assignments.map((assignment: TaskAssignment) => (
            <div 
              key={assignment.id} 
              className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm"
            >
              <div className="flex items-center gap-2">
                {getStatusIcon(assignment.status)}
                <span>Assigned to Family Member</span>
                {getStatusBadge(assignment.status)}
              </div>
              
              {assignment.status === "assigned" && (
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateStatusMutation.mutate({
                      assignmentId: assignment.id,
                      status: "accepted"
                    })}
                  >
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateStatusMutation.mutate({
                      assignmentId: assignment.id,
                      status: "declined"
                    })}
                  >
                    Decline
                  </Button>
                </div>
              )}
              
              {assignment.status === "accepted" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => updateStatusMutation.mutate({
                    assignmentId: assignment.id,
                    status: "completed"
                  })}
                >
                  Mark Complete
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}