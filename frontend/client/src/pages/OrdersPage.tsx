import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Plus, Search, Filter, Download, Trash2, CheckSquare, MoreHorizontal } from "lucide-react";
import { Order } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { StageBadge } from "@/components/StageBadge";
import { StatusBadge } from "@/components/StatusBadge";
import { useToast } from "@/hooks/use-toast";

export default function OrdersPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Filters and search
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  
  // Build query params
  const queryParams = new URLSearchParams();
  if (stageFilter !== "all") queryParams.append("stage", stageFilter);
  if (statusFilter !== "all") queryParams.append("status", statusFilter);
  if (searchQuery) queryParams.append("client", searchQuery);
  queryParams.append("page", page.toString());
  queryParams.append("limit", "20");
  queryParams.append("sortBy", sortBy);
  queryParams.append("sortOrder", sortOrder);

  // Fetch orders
  const { data, isLoading } = useQuery({
    queryKey: ["/api/orders/search", queryParams.toString()],
    queryFn: async () => {
      const response = await fetch(`/api/orders/search?${queryParams}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch orders");
      return response.json();
    },
  });

  const orders = data?.orders || [];
  const pagination = data?.pagination || { total: 0, page: 1, totalPages: 1 };

  // Select all toggle
  const toggleSelectAll = () => {
    if (selectedOrders.length === orders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(orders.map((o: Order) => o.id));
    }
  };

  // Toggle individual order
  const toggleOrder = (id: string) => {
    setSelectedOrders((prev) =>
      prev.includes(id) ? prev.filter((oid) => oid !== id) : [...prev, id]
    );
  };

  // Export to CSV
  const exportToCSV = () => {
    const ordersToExport = selectedOrders.length > 0 
      ? orders.filter((o: Order) => selectedOrders.includes(o.id))
      : orders;
    
    const csvContent = [
      ["Order ID", "Client", "Stage", "Status", "Value", "Due Date", "Owner ID"].join(","),
      ...ordersToExport.map((o: Order) =>
        [
          o.orderId,
          o.clientName,
          o.currentStage,
          o.status,
          o.valueEstimate || 0,
          o.dueDate ? new Date(o.dueDate).toLocaleDateString() : "N/A",
          o.salesOwnerId || "N/A",
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `orders-export-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: `Exported ${ordersToExport.length} orders to CSV`,
    });
  };

  // Bulk delete (mock for now)
  const bulkDelete = () => {
    toast({
      title: "Bulk delete",
      description: `Would delete ${selectedOrders.length} orders (feature pending)`,
      variant: "destructive",
    });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
          <p className="text-muted-foreground">Manage all export orders and track progress</p>
        </div>
        <Button data-testid="button-create-order">
          <Plus className="h-4 w-4 mr-2" />
          Create Order
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-wrap gap-4">
            {/* Search */}
            <div className="flex-1 min-w-[240px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by client name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-orders"
                />
              </div>
            </div>

            {/* Stage Filter */}
            <Select value={stageFilter} onValueChange={setStageFilter}>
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

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="OnHold">On Hold</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            {/* Sort */}
            <Select value={`${sortBy}-${sortOrder}`} onValueChange={(val) => {
              const [field, order] = val.split("-");
              setSortBy(field);
              setSortOrder(order as "asc" | "desc");
            }}>
              <SelectTrigger className="w-[180px]" data-testid="select-sort">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt-desc">Newest First</SelectItem>
                <SelectItem value="createdAt-asc">Oldest First</SelectItem>
                <SelectItem value="dueDate-asc">Due Date (Earliest)</SelectItem>
                <SelectItem value="dueDate-desc">Due Date (Latest)</SelectItem>
                <SelectItem value="valueEstimate-desc">Value (Highest)</SelectItem>
                <SelectItem value="valueEstimate-asc">Value (Lowest)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedOrders.length > 0 && (
        <Card className="bg-muted/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                {selectedOrders.length} order{selectedOrders.length > 1 ? "s" : ""} selected
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={exportToCSV} data-testid="button-export-selected">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
                <Button variant="outline" size="sm" onClick={bulkDelete} data-testid="button-delete-selected">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
                <Button variant="outline" size="sm" onClick={() => setSelectedOrders([])} data-testid="button-clear-selection">
                  Clear
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Orders Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>
            {pagination.total} Order{pagination.total !== 1 ? "s" : ""}
          </CardTitle>
          <Button variant="outline" size="sm" onClick={exportToCSV} data-testid="button-export-all">
            <Download className="h-4 w-4 mr-2" />
            Export All
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              <p>No orders found</p>
              <p className="text-sm mt-2">Try adjusting your filters or create a new order</p>
            </div>
          ) : (
            <div className="border-t">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectedOrders.length === orders.length && orders.length > 0}
                        onCheckedChange={toggleSelectAll}
                        data-testid="checkbox-select-all"
                      />
                    </TableHead>
                    <TableHead className="w-[140px]">Order ID</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Value</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order: Order) => (
                    <TableRow
                      key={order.id}
                      className="hover-elevate cursor-pointer"
                      onClick={(e) => {
                        if ((e.target as HTMLElement).closest('[data-prevent-row-click]')) return;
                        setLocation(`/orders/${order.id}`);
                      }}
                      data-testid={`row-order-${order.orderId}`}
                    >
                      <TableCell data-prevent-row-click>
                        <Checkbox
                          checked={selectedOrders.includes(order.id)}
                          onCheckedChange={() => toggleOrder(order.id)}
                          data-testid={`checkbox-order-${order.orderId}`}
                        />
                      </TableCell>
                      <TableCell className="font-mono font-medium" data-testid={`text-orderid-${order.orderId}`}>
                        {order.orderId}
                      </TableCell>
                      <TableCell data-testid={`text-client-${order.orderId}`}>{order.clientName}</TableCell>
                      <TableCell>
                        <StageBadge stage={order.currentStage} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={order.status} type="order" />
                      </TableCell>
                      <TableCell className="text-right font-medium" data-testid={`text-value-${order.orderId}`}>
                        ${order.valueEstimate?.toLocaleString() || "N/A"}
                      </TableCell>
                      <TableCell className="text-muted-foreground" data-testid={`text-duedate-${order.orderId}`}>
                        {order.dueDate ? new Date(order.dueDate).toLocaleDateString() : "N/A"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{order.salesOwnerId || "N/A"}</TableCell>
                      <TableCell data-prevent-row-click>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-menu-${order.orderId}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setLocation(`/orders/${order.id}`)}>
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>Edit Order</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">
                              Delete Order
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              data-testid="button-prev-page"
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={page === pagination.totalPages}
              data-testid="button-next-page"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
