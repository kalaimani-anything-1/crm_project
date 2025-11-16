import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/StatusBadge";
import { CheckCircle, XCircle, AlertCircle, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

type Approval = {
  id: string;
  documentId: string;
  requestedById: string;
  approverId: string;
  status: string;
  comment: string | null;
  createdAt: string;
  document?: {
    documentId: string;
    orderId: string;
    docType: string;
    logicalFilename: string;
    version: number;
  };
  requestedBy?: {
    name: string;
  };
};

export default function ApprovalsPage() {
  const { toast } = useToast();
  const [selectedApproval, setSelectedApproval] = useState<string | null>(null);
  const [comment, setComment] = useState("");

  // Fetch approvals
  const { data: approvals = [], isLoading, error } = useQuery<Approval[]>({
    queryKey: ["/api/approvals"],
  });

  // Mutation for approval actions
  const approvalMutation = useMutation({
    mutationFn: async ({ documentId, action, comment }: { documentId: string; action: string; comment: string }) => {
      const res = await apiRequest("POST", `/api/documents/${documentId}/approve`, { action, comment });
      return res.json();
    },
    onSuccess: (_, variables) => {
      const actionText = variables.action === "Approved" ? "approved" : 
                        variables.action === "Rejected" ? "rejected" : 
                        "changes requested for";
      toast({
        title: `Document ${actionText}`,
        description: `The document has been ${actionText}`,
      });
      
      // Invalidate approvals query to refetch
      queryClient.invalidateQueries({ queryKey: ["/api/approvals"] });
      setComment("");
      setSelectedApproval(null);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Action Failed",
        description: error.message || "Failed to process approval",
      });
    },
  });

  const handleAction = (action: "Approved" | "Rejected" | "ChangesRequested") => {
    const approval = approvals.find(a => a.id === selectedApproval);
    if (!approval) return;

    approvalMutation.mutate({
      documentId: approval.documentId,
      action,
      comment,
    });
  };

  const selectedApprovalData = approvals.find(a => a.id === selectedApproval);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold">Approvals Inbox</h1>
          <p className="text-muted-foreground mt-1">Review and approve pending documents</p>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load approvals. Please try again.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Approvals Inbox</h1>
        <p className="text-muted-foreground mt-1">Review and approve pending documents</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Pending Approvals ({approvals.length})</h2>
          {approvals.length === 0 ? (
            <Card className="p-12">
              <div className="text-center text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No pending approvals</p>
              </div>
            </Card>
          ) : (
            approvals.map((approval) => (
              <Card 
                key={approval.id} 
                className={`cursor-pointer transition-colors ${selectedApproval === approval.id ? 'ring-2 ring-primary' : ''}`}
                onClick={() => setSelectedApproval(approval.id)}
                data-testid={`card-approval-${approval.id}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between flex-wrap gap-2">
                    <div className="flex items-start gap-3">
                      <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <CardTitle className="text-base">
                          {approval.document?.logicalFilename || approval.document?.documentId || 'Document'}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          {approval.document?.docType} • Version {approval.document?.version || 1}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={approval.status as any} type="document" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Order ID:</span>
                    <span className="font-mono font-medium">{approval.document?.orderId || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Requested by:</span>
                    <span className="font-medium">{approval.requestedBy?.name || 'Unknown'}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Requested at:</span>
                    <span className="text-muted-foreground">
                      {format(new Date(approval.createdAt), "PPp")}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <div>
          {selectedApprovalData ? (
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle>Review Document</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="aspect-video bg-muted rounded-md flex items-center justify-center">
                  <div className="text-center">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">Document Preview</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {selectedApprovalData.document?.documentId}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Comments</label>
                  <Textarea
                    placeholder="Add your review comments..."
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    data-testid="input-approval-comment"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button 
                    className="flex-1 bg-chart-2 hover:bg-chart-2/90 text-white"
                    onClick={() => handleAction("Approved")}
                    disabled={approvalMutation.isPending}
                    data-testid="button-approve"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {approvalMutation.isPending ? "Processing..." : "Approve"}
                  </Button>
                  <Button 
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleAction("ChangesRequested")}
                    disabled={approvalMutation.isPending}
                    data-testid="button-request-changes"
                  >
                    <AlertCircle className="h-4 w-4 mr-2" />
                    Request Changes
                  </Button>
                  <Button 
                    variant="destructive"
                    className="flex-1"
                    onClick={() => handleAction("Rejected")}
                    disabled={approvalMutation.isPending}
                    data-testid="button-reject"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="h-full flex items-center justify-center p-12">
              <div className="text-center text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Select an approval to review</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
