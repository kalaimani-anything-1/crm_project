import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StageBadge } from "@/components/StageBadge";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Upload, FileText } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";

type Order = {
  id: string;
  orderId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  billingAddress: string;
  shippingAddress: string;
  currentStage: string;
  status: string;
  salesOwnerId: string;
  procurementOwnerId: string;
  docsOwnerId: string;
  financeOwnerId: string;
  valueEstimate: number;
  dueDate: string;
  notes: string;
};

type Document = {
  id: string;
  documentId: string;
  orderId: string;
  stage: string;
  docType: string;
  status: string;
  ownerId: string;
  version: number;
  logicalFilename: string;
  files: any[];
};

type ActivityLog = {
  id: string;
  orderId: string;
  documentId: string;
  action: string;
  byUserId: string;
  byUserName: string;
  notes: string;
  createdAt: string;
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("summary");

  // Fetch order
  const { data: order, isLoading: isLoadingOrder, error: orderError } = useQuery<Order>({
    queryKey: ["/api/orders", id],
    enabled: !!id,
  });

  // Fetch documents for this order
  const { data: documents = [], isLoading: isLoadingDocs } = useQuery<Document[]>({
    queryKey: ["/api/documents", id],
    queryFn: async () => {
      const response = await fetch(`/api/documents?orderId=${id}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch documents");
      return response.json();
    },
    enabled: !!id,
  });

  // Fetch activity logs for this order
  const { data: activities = [], isLoading: isLoadingActivities } = useQuery<ActivityLog[]>({
    queryKey: ["/api/activity-logs", id],
    queryFn: async () => {
      const response = await fetch(`/api/activity-logs?orderId=${id}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch activity logs");
      return response.json();
    },
    enabled: !!id,
  });

  // Loading state
  if (isLoadingOrder) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  // Error state
  if (orderError || !order) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load order details. Please try again.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/dashboard")} data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold font-mono" data-testid="text-order-id">{order.orderId}</h1>
            <p className="text-muted-foreground">{order.clientName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StageBadge stage={order.currentStage as any} />
          <StatusBadge status={order.status as any} type="order" />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="summary" data-testid="tab-summary">Summary</TabsTrigger>
          <TabsTrigger value="sales" data-testid="tab-sales">Sales</TabsTrigger>
          <TabsTrigger value="procurement" data-testid="tab-procurement">Procurement</TabsTrigger>
          <TabsTrigger value="exportdocs" data-testid="tab-exportdocs">Export Docs</TabsTrigger>
          <TabsTrigger value="finance" data-testid="tab-finance">Finance</TabsTrigger>
          <TabsTrigger value="documents" data-testid="tab-documents">Documents</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="space-y-4 mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Client Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-muted-foreground">Company</Label>
                  <p className="font-medium">{order.clientName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="font-medium">{order.clientEmail}</p>
                </div>
                {order.clientPhone && (
                  <div>
                    <Label className="text-muted-foreground">Phone</Label>
                    <p className="font-medium">{order.clientPhone}</p>
                  </div>
                )}
                {order.billingAddress && (
                  <div>
                    <Label className="text-muted-foreground">Billing Address</Label>
                    <p className="text-sm">{order.billingAddress}</p>
                  </div>
                )}
                {order.shippingAddress && (
                  <div>
                    <Label className="text-muted-foreground">Shipping Address</Label>
                    <p className="text-sm">{order.shippingAddress}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Order Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {order.valueEstimate && (
                  <div>
                    <Label className="text-muted-foreground">Estimated Value</Label>
                    <p className="text-2xl font-bold">{formatCurrency(order.valueEstimate)}</p>
                  </div>
                )}
                {order.dueDate && (
                  <div>
                    <Label className="text-muted-foreground">Due Date</Label>
                    <p className="font-medium">{format(new Date(order.dueDate), "PPP")}</p>
                  </div>
                )}
                <div>
                  <Label className="text-muted-foreground">Current Stage</Label>
                  <p className="font-medium">{order.currentStage}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <p className="font-medium">{order.status}</p>
                </div>
                {order.notes && (
                  <div>
                    <Label className="text-muted-foreground">Notes</Label>
                    <p className="text-sm">{order.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingActivities ? (
                <div className="space-y-3">
                  <Skeleton className="h-16" />
                  <Skeleton className="h-16" />
                  <Skeleton className="h-16" />
                </div>
              ) : activities.length === 0 ? (
                <p className="text-sm text-muted-foreground">No activity logs yet</p>
              ) : (
                <div className="space-y-4">
                  {activities.map((activity) => (
                    <div key={activity.id} className="flex gap-4 pb-4 border-b last:border-0 last:pb-0">
                      <div className="flex-1">
                        <p className="font-medium">{activity.action}</p>
                        {activity.notes && (
                          <p className="text-sm text-muted-foreground">{activity.notes}</p>
                        )}
                      </div>
                      <div className="text-right text-sm text-muted-foreground">
                        <p>{activity.byUserName}</p>
                        <p>{format(new Date(activity.createdAt), "PPp")}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sales" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Sales Stage</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Owner ID</Label>
                <Input value={order.salesOwnerId || "Not assigned"} readOnly />
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea placeholder="Add sales notes..." rows={4} />
              </div>
              <Button data-testid="button-update-sales">Update Sales Info</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="procurement" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Procurement Stage</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Owner ID</Label>
                <Input value={order.procurementOwnerId || "Not assigned"} readOnly />
              </div>
              <div className="space-y-2">
                <Label>Vendor Information</Label>
                <Textarea placeholder="Add vendor details..." rows={4} />
              </div>
              <Button data-testid="button-update-procurement">Update Procurement Info</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="exportdocs" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Export Documentation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Owner ID</Label>
                <Input value={order.docsOwnerId || "Not assigned"} readOnly />
              </div>
              <div className="space-y-2">
                <Label>Required Documents</Label>
                <div className="space-y-2">
                  {["BL Draft", "Commercial Invoice", "Packing List", "Certificate of Origin"].map((doc) => (
                    <div key={doc} className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm">{doc}</span>
                      <Button size="sm" variant="outline" data-testid={`button-upload-${doc.toLowerCase().replace(/\s+/g, '-')}`}>
                        <Upload className="h-3 w-3 mr-1" />
                        Upload
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="finance" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Finance & Payments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Owner ID</Label>
                <Input value={order.financeOwnerId || "Not assigned"} readOnly />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Payment Status</Label>
                  <Input value="Pending" readOnly />
                </div>
                <div className="space-y-2">
                  <Label>Amount Due</Label>
                  <Input value={order.valueEstimate ? formatCurrency(order.valueEstimate) : "N/A"} readOnly />
                </div>
              </div>
              <Button data-testid="button-record-payment">Record Payment</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4 mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle>Documents ({documents.length})</CardTitle>
              <Button size="sm" data-testid="button-add-document">
                <Upload className="h-4 w-4 mr-2" />
                Add Document
              </Button>
            </CardHeader>
            <CardContent>
              {isLoadingDocs ? (
                <div className="space-y-3">
                  <Skeleton className="h-16" />
                  <Skeleton className="h-16" />
                </div>
              ) : documents.length === 0 ? (
                <p className="text-sm text-muted-foreground">No documents yet</p>
              ) : (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 border rounded hover-elevate">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{doc.logicalFilename || doc.documentId}</p>
                          <p className="text-xs text-muted-foreground">
                            {doc.docType} • Version {doc.version} • {doc.stage}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={doc.status as any} type="document" />
                        <Button size="sm" variant="ghost" data-testid={`button-download-${doc.documentId}`}>
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
