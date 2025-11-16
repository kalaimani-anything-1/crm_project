import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { MetricCard } from "@/components/MetricCard";
import { OrdersTable } from "@/components/OrdersTable";
import { ShoppingCart, CheckCircle, FileText, DollarSign, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { useUser } from "@/hooks/use-user";

interface Order {
  id: string;
  orderId: string;
  clientName: string;
  currentStage: string;
  status: string;
  valueEstimate: number;
  dueDate: string;
  salesOwnerId: string;
}

interface OrdersSearchResponse {
  orders: Order[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export default function DashboardPage() {
  const { user } = useUser();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);

  // Fetch individual stats
  const { data: activeOrdersData, isLoading: loadingActiveOrders, error: activeOrdersError } = useQuery<{ count: number }>({
    queryKey: ["/api/stats/active-orders"],
    enabled: !!user,
  });

  const { data: approvalsData, isLoading: loadingApprovals, error: approvalsError } = useQuery<{ count: number }>({
    queryKey: ["/api/stats/approvals-pending"],
    enabled: !!user,
  });

  const { data: docsData, isLoading: loadingDocs, error: docsError } = useQuery<{ count: number }>({
    queryKey: ["/api/stats/docs-in-progress"],
    enabled: !!user,
  });

  const { data: paymentsData, isLoading: loadingPayments, error: paymentsError } = useQuery<{ amount: number }>({
    queryKey: ["/api/stats/payments-due"],
    enabled: !!user,
  });

  // Fetch orders using search endpoint
  const { data: ordersResponse, isLoading: ordersLoading, error: ordersError } = useQuery<OrdersSearchResponse>({
    queryKey: ["/api/orders/search", stageFilter, statusFilter, searchQuery, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (stageFilter !== "all") params.append("stage", stageFilter);
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (searchQuery) params.append("client", searchQuery);
      params.append("page", page.toString());
      params.append("limit", "10");
      
      const response = await fetch(`/api/orders/search?${params.toString()}`, {
        credentials: "include",
      });
      
      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }
      
      return response.json();
    },
    enabled: !!user,
  });

  // Format orders for table
  const tableOrders = ordersResponse?.orders.map(order => ({
    orderId: order.orderId,
    client: order.clientName,
    currentStage: order.currentStage as "Sales" | "Procurement" | "ExportDocs" | "Finance",
    status: order.status,
    value: `$${order.valueEstimate.toLocaleString()}`,
    dueDate: new Date(order.dueDate).toLocaleDateString(),
    salesOwner: "Loading...",
  })) || [];

  const metricsLoading = loadingActiveOrders || loadingApprovals || loadingDocs || loadingPayments;
  const hasMetricsError = activeOrdersError || approvalsError || docsError || paymentsError;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your export trading operations</p>
      </div>

      {hasMetricsError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load some metrics. Please refresh the page.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {metricsLoading ? (
          <>
            <Skeleton className="h-32" data-testid="skeleton-active-orders" />
            <Skeleton className="h-32" data-testid="skeleton-approvals" />
            <Skeleton className="h-32" data-testid="skeleton-docs" />
            <Skeleton className="h-32" data-testid="skeleton-payments" />
          </>
        ) : (
          <>
            <MetricCard
              title="Active Orders"
              value={activeOrdersData?.count ?? 0}
              icon={ShoppingCart}
              color="primary"
              data-testid="metric-active-orders"
            />
            <MetricCard
              title="Approvals Pending"
              value={approvalsData?.count ?? 0}
              icon={CheckCircle}
              color="warning"
              data-testid="metric-approvals-pending"
            />
            <MetricCard
              title="Docs In Progress"
              value={docsData?.count ?? 0}
              icon={FileText}
              color="info"
              data-testid="metric-docs-in-progress"
            />
            <MetricCard
              title="Payments Due"
              value={paymentsData?.amount ? `$${(paymentsData.amount / 1000).toFixed(0)}K` : "$0"}
              icon={DollarSign}
              color="success"
              data-testid="metric-payments-due"
            />
          </>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by client name..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1); // Reset to first page on search
                }}
                data-testid="input-search-orders"
              />
            </div>
          </div>
          <Select value={stageFilter} onValueChange={(val) => {
            setStageFilter(val);
            setPage(1);
          }}>
            <SelectTrigger className="w-[180px]" data-testid="select-stage-filter">
              <SelectValue placeholder="All Stages" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stages</SelectItem>
              <SelectItem value="Sales">Sales</SelectItem>
              <SelectItem value="Procurement">Procurement</SelectItem>
              <SelectItem value="ExportDocs">Export Docs</SelectItem>
              <SelectItem value="Finance">Finance</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}>
            <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Enquiry">Enquiry</SelectItem>
              <SelectItem value="QuotationSent">Quotation Sent</SelectItem>
              <SelectItem value="POReceived">PO Received</SelectItem>
              <SelectItem value="DocsInProgress">Docs In Progress</SelectItem>
              <SelectItem value="PaymentPending">Payment Pending</SelectItem>
              <SelectItem value="Shipped">Shipped</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" data-testid="button-filter">
            <Filter className="h-4 w-4" />
          </Button>
        </div>

        {ordersError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Failed to load orders. Please try again.
            </AlertDescription>
          </Alert>
        )}

        {ordersLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-full" data-testid="skeleton-orders-header" />
            <Skeleton className="h-16 w-full" data-testid="skeleton-orders-row" />
            <Skeleton className="h-16 w-full" data-testid="skeleton-orders-row" />
            <Skeleton className="h-16 w-full" data-testid="skeleton-orders-row" />
          </div>
        ) : tableOrders.length === 0 ? (
          <div className="text-center py-12 border rounded-lg" data-testid="empty-state-orders">
            <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No orders found</h3>
            <p className="text-muted-foreground">
              {searchQuery || stageFilter !== "all" || statusFilter !== "all"
                ? "Try adjusting your filters"
                : "Create your first order to get started"}
            </p>
          </div>
        ) : (
          <>
            <OrdersTable 
              orders={tableOrders} 
              onOrderClick={(orderId) => {
                const order = ordersResponse?.orders.find(o => o.orderId === orderId);
                if (order) {
                  setLocation(`/orders/${order.id}`);
                }
              }}
            />
            
            {ordersResponse && ordersResponse.pagination.totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Showing {((ordersResponse.pagination.page - 1) * ordersResponse.pagination.limit) + 1} to{" "}
                  {Math.min(ordersResponse.pagination.page * ordersResponse.pagination.limit, ordersResponse.pagination.total)} of{" "}
                  {ordersResponse.pagination.total} orders
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    data-testid="button-prev-page"
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => p + 1)}
                    disabled={page >= ordersResponse.pagination.totalPages}
                    data-testid="button-next-page"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
