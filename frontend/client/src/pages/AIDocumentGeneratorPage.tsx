import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Order } from "@shared/schema";
import { Sparkles, FileText, CheckCircle, AlertCircle, Loader2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function AIDocumentGeneratorPage() {
  const { toast } = useToast();
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [additionalContext, setAdditionalContext] = useState("");
  const [generatedDocs, setGeneratedDocs] = useState<any[]>([]);
  const [progress, setProgress] = useState(0);

  // Fetch all orders
  const { data: ordersData } = useQuery({
    queryKey: ["/api/orders/search", "page=1&limit=100"],
    queryFn: async () => {
      const response = await fetch("/api/orders/search?page=1&limit=100", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch orders");
      return response.json();
    },
  });

  const orders = ordersData?.orders || [];

  // Bulk document generation mutation
  const generateDocsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai/generate-bulk-documents", {
        orderId: selectedOrderId,
        saveToDatabase: true, // Save to database and trigger approval workflow
      });
      return response as any;
    },
    onSuccess: (data: any) => {
      setGeneratedDocs(data.documents || []);
      setProgress(100);
      toast({
        title: "Documents generated successfully!",
        description: `Generated ${data.documentsGenerated} documents and submitted for approval`,
      });
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      queryClient.invalidateQueries({ queryKey: ["/api/approvals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Generation failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Single document generation mutation
  const generateSingleMutation = useMutation({
    mutationFn: async ({ templateId }: { templateId: string }) => {
      const response = await apiRequest("POST", "/api/ai/generate-document", {
        orderId: selectedOrderId,
        templateId,
        additionalContext,
        saveToDatabase: true, // Save to database and trigger approval workflow
      });
      return response as any;
    },
    onSuccess: (data: any) => {
      toast({
        title: "Document generated!",
        description: `Generated ${data.docType} and submitted for approval`,
      });
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      queryClient.invalidateQueries({ queryKey: ["/api/approvals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
    },
  });

  const selectedOrder = orders.find((o: Order) => o.id === selectedOrderId);

  const handleBulkGenerate = () => {
    if (!selectedOrderId) {
      toast({
        title: "No order selected",
        description: "Please select an order first",
        variant: "destructive",
      });
      return;
    }

    setProgress(0);
    setGeneratedDocs([]);
    
    // Simulate progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 500);

    generateDocsMutation.mutate();
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-primary/10">
          <Sparkles className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Document Generator</h1>
          <p className="text-muted-foreground">
            Auto-generate all export documents with AI - from quotations to invoices
          </p>
        </div>
      </div>

      {/* Order Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Step 1: Select Order</CardTitle>
          <CardDescription>Choose an order to generate documents for</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Order</Label>
            <Select value={selectedOrderId} onValueChange={setSelectedOrderId}>
              <SelectTrigger data-testid="select-order">
                <SelectValue placeholder="Select an order..." />
              </SelectTrigger>
              <SelectContent>
                {orders.map((order: Order) => (
                  <SelectItem key={order.id} value={order.id}>
                    {order.orderId} - {order.clientName} (${order.valueEstimate?.toLocaleString() || "TBD"})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedOrder && (
            <div className="p-4 border rounded-lg bg-muted/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Order Details</span>
                <Badge variant="secondary">{selectedOrder.currentStage}</Badge>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Client:</span>{" "}
                  <span className="font-medium">{selectedOrder.clientName}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Value:</span>{" "}
                  <span className="font-medium">${selectedOrder.valueEstimate?.toLocaleString() || "TBD"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Status:</span>{" "}
                  <Badge variant="outline">{selectedOrder.status}</Badge>
                </div>
                <div>
                  <span className="text-muted-foreground">Due Date:</span>{" "}
                  <span className="font-medium">
                    {selectedOrder.dueDate ? new Date(selectedOrder.dueDate).toLocaleDateString() : "TBD"}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="context">Additional Context (Optional)</Label>
            <Textarea
              id="context"
              placeholder="Add any special instructions or context for document generation..."
              value={additionalContext}
              onChange={(e) => setAdditionalContext(e.target.value)}
              rows={3}
              data-testid="textarea-context"
            />
          </div>
        </CardContent>
      </Card>

      {/* Generation Action */}
      <Card>
        <CardHeader>
          <CardTitle>Step 2: Generate Documents</CardTitle>
          <CardDescription>
            AI will auto-generate all required documents based on the order data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button
              onClick={handleBulkGenerate}
              disabled={!selectedOrderId || generateDocsMutation.isPending}
              className="flex-1"
              data-testid="button-generate-all"
            >
              {generateDocsMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate All Documents
                </>
              )}
            </Button>
          </div>

          {generateDocsMutation.isPending && progress > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">AI is generating documents...</span>
                <span className="font-medium">{progress}%</span>
              </div>
              <Progress value={progress} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Generated Documents */}
      {generatedDocs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Generated Documents ({generatedDocs.length})
            </CardTitle>
            <CardDescription>Review AI-generated documents before creating them</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {generatedDocs.map((doc, index) => (
              <div
                key={index}
                className="p-4 border rounded-lg space-y-3 hover-elevate"
                data-testid={`generated-doc-${index}`}
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{doc.docType}</span>
                      <Badge variant={doc.confidence > 0.8 ? "default" : "secondary"}>
                        {Math.round(doc.confidence * 100)}% confidence
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {Object.keys(doc.extractedFields).length} fields auto-filled
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" data-testid={`button-preview-${index}`}>
                      Preview
                    </Button>
                    <Button size="sm" data-testid={`button-create-${index}`}>
                      Create Document
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <span className="text-sm font-medium">Auto-filled Fields:</span>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {Object.entries(doc.extractedFields).slice(0, 6).map(([key, value]) => (
                      <div key={key} className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        <span className="text-muted-foreground">{key}:</span>
                        <span className="font-medium truncate">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <details className="text-sm">
                  <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                    View document content...
                  </summary>
                  <pre className="mt-2 p-3 bg-muted rounded-md overflow-auto max-h-48 text-xs">
                    {doc.content}
                  </pre>
                </details>
              </div>
            ))}

            <Separator />

            <div className="flex gap-4">
              <Button className="flex-1" data-testid="button-create-all-docs">
                <CheckCircle className="h-4 w-4 mr-2" />
                Create All {generatedDocs.length} Documents
              </Button>
              <Button variant="outline" data-testid="button-export-all">
                <Download className="h-4 w-4 mr-2" />
                Export All
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Features Info */}
      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="text-lg">How AI Automation Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <p className="font-medium">Intelligent Document Generation</p>
              <p className="text-muted-foreground">
                AI reads order data and generates complete, professional documents automatically
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <p className="font-medium">Smart Auto-Fill</p>
              <p className="text-muted-foreground">
                Automatically populates all fields - client names, amounts, dates, product details
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <p className="font-medium">Auto-Routing & Validation</p>
              <p className="text-muted-foreground">
                AI determines correct approvers and validates document completeness
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
