import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Users, UserPlus, Mail, Trash2, Copy, Shield, Eye, Edit, UserCheck } from "lucide-react";
import type { FamilyMember } from "@shared/schema";

interface InviteFamilyMemberForm {
  inviteEmail: string;
  role: string;
  permissions: {
    canEditTasks: boolean;
    canDeleteTasks: boolean;
    canInviteMembers: boolean;
    canViewAllTasks: boolean;
  };
}

export function FamilyManagement() {
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState<InviteFamilyMemberForm>({
    inviteEmail: "",
    role: "member",
    permissions: {
      canEditTasks: false,
      canDeleteTasks: false,
      canInviteMembers: false,
      canViewAllTasks: true,
    },
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: members = [], isLoading } = useQuery<FamilyMember[]>({
    queryKey: ["/api/family-members"],
  });

  const inviteMutation = useMutation({
    mutationFn: async (data: InviteFamilyMemberForm) => {
      const response = await apiRequest("POST", "/api/family-members/invite", data);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/family-members"] });
      setIsInviteOpen(false);
      setInviteForm({
        inviteEmail: "",
        role: "member",
        permissions: {
          canEditTasks: false,
          canDeleteTasks: false,
          canInviteMembers: false,
          canViewAllTasks: true,
        },
      });
      
      // Copy invite link to clipboard
      navigator.clipboard.writeText(data.inviteLink);
      toast({
        title: "Invite Created",
        description: "Invite link has been copied to your clipboard. Share it with your family member.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create invite. Please try again.",
        variant: "destructive",
      });
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (memberId: string) => {
      await apiRequest("DELETE", `/api/family-members/${memberId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/family-members"] });
      toast({
        title: "Success",
        description: "Family member removed successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove family member.",
        variant: "destructive",
      });
    },
  });

  const handleInvite = () => {
    inviteMutation.mutate(inviteForm);
  };

  const handleRoleChange = (role: string) => {
    setInviteForm(prev => ({
      ...prev,
      role,
      permissions: {
        canEditTasks: role === "primary" || role === "admin",
        canDeleteTasks: role === "primary" || role === "admin",
        canInviteMembers: role === "primary",
        canViewAllTasks: true,
      },
    }));
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "accepted":
        return <Badge variant="default" className="bg-green-100 text-green-800"><UserCheck className="w-3 h-3 mr-1" />Active</Badge>;
      case "pending":
        return <Badge variant="secondary"><Mail className="w-3 h-3 mr-1" />Pending</Badge>;
      case "declined":
        return <Badge variant="destructive">Declined</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "primary":
        return <Badge variant="default" className="bg-blue-100 text-blue-800"><Shield className="w-3 h-3 mr-1" />Primary</Badge>;
      case "admin":
        return <Badge variant="default" className="bg-purple-100 text-purple-800"><Edit className="w-3 h-3 mr-1" />Admin</Badge>;
      case "member":
        return <Badge variant="secondary"><Eye className="w-3 h-3 mr-1" />Member</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Family Collaboration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5" />
          Family Collaboration
        </CardTitle>
        <CardDescription>
          Invite family members to help manage tasks and share the workload during this difficult time.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between items-center">
          <h4 className="text-sm font-medium">Family Members ({members.length})</h4>
          
          <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="flex items-center gap-2">
                <UserPlus className="w-4 h-4" />
                Invite Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite Family Member</DialogTitle>
                <DialogDescription>
                  Send an invitation to a family member to help manage tasks together.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="family.member@example.com"
                    value={inviteForm.inviteEmail}
                    onChange={(e) => setInviteForm(prev => ({ ...prev, inviteEmail: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="role">Role</Label>
                  <Select value={inviteForm.role} onValueChange={handleRoleChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="member">
                        <div className="flex items-center gap-2">
                          <Eye className="w-4 h-4" />
                          <div>
                            <div className="font-medium">Member</div>
                            <div className="text-xs text-gray-500">Can view all tasks</div>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem value="admin">
                        <div className="flex items-center gap-2">
                          <Edit className="w-4 h-4" />
                          <div>
                            <div className="font-medium">Admin</div>
                            <div className="text-xs text-gray-500">Can edit and manage tasks</div>
                          </div>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>Permissions</Label>
                  <div className="text-xs text-gray-600 space-y-1">
                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        checked={inviteForm.permissions.canViewAllTasks} 
                        readOnly 
                        className="w-3 h-3" 
                      />
                      View all tasks
                    </div>
                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        checked={inviteForm.permissions.canEditTasks} 
                        readOnly 
                        className="w-3 h-3" 
                      />
                      Edit tasks
                    </div>
                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        checked={inviteForm.permissions.canDeleteTasks} 
                        readOnly 
                        className="w-3 h-3" 
                      />
                      Delete tasks
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsInviteOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleInvite}
                    disabled={!inviteForm.inviteEmail || inviteMutation.isPending}
                  >
                    {inviteMutation.isPending ? "Sending..." : "Send Invite"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        
        {members.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-sm">No family members yet.</p>
            <p className="text-xs">Invite family members to collaborate on tasks.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {members.map((member: FamilyMember) => (
              <div 
                key={member.id} 
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">
                      {member.memberUserId ? "Registered Member" : member.inviteEmail}
                    </span>
                    {getRoleBadge(member.role)}
                    {getStatusBadge(member.status)}
                  </div>
                  <div className="text-xs text-gray-500">
                    Invited {member.createdAt ? new Date(member.createdAt).toLocaleDateString() : "Unknown date"}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {member.status === "pending" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const inviteLink = `${window.location.origin}/accept-invite/${member.inviteToken}`;
                        navigator.clipboard.writeText(inviteLink);
                        toast({
                          title: "Copied",
                          description: "Invite link copied to clipboard",
                        });
                      }}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  )}
                  
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => removeMutation.mutate(member.id)}
                    disabled={removeMutation.isPending}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}