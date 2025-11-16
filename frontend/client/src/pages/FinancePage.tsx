import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DollarSign, Search, TrendingUp, ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { Link } from "wouter";
import { format } from "date-fns";

type Payment = {
  id: string;
  orderId: string;
  type: "ClientRemittance" | "VendorPayment";
  amount: number;
  currency: string;
  date: string;
  status: "Pending" | "Completed" | "Failed" | "OnHold" | "Cleared";
  notes: string | null;
  createdAt: string;
};

type PaymentStats = {
  totalRemittances: number;
  totalPayments: number;
  pendingAmount: number;
  clearedAmount: number;
};

export default function FinancePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Fetch all payments
  const { data: payments = [], isLoading, error } = useQuery<Payment[]>({
    queryKey: ["/api/payments"],
  });

  // Calculate payment statistics
  const stats: PaymentStats = {
    totalRemittances: payments
      .filter(p => p.type === "ClientRemittance" && (p.status === "Cleared" || p.status === "Completed"))
      .reduce((sum, p) => sum + p.amount, 0),
    totalPayments: payments
      .filter(p => p.type === "VendorPayment" && (p.status === "Cleared" || p.status === "Completed"))
      .reduce((sum, p) => sum + p.amount, 0),
    pendingAmount: payments
      .filter(p => p.status === "Pending")
      .reduce((sum, p) => sum + p.amount, 0),
    clearedAmount: payments
      .filter(p => p.status === "Cleared" || p.status === "Completed")
      .reduce((sum, p) => sum + p.amount, 0),
  };

  // Filter payments
  const filteredPayments = payments.filter((payment) => {
    const matchesSearch = 
      payment.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (payment.notes && payment.notes.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = 
      typeFilter === "all" ||
      (typeFilter === "remittance" && payment.type === "ClientRemittance") ||
      (typeFilter === "payment" && payment.type === "VendorPayment");

    const matchesStatus =
      statusFilter === "all" ||
      payment.status.toLowerCase() === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold">Finance Overview</h1>
          <p className="text-muted-foreground mt-1">Track client remittances and vendor payments</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load finance data. Please try again.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Finance Overview</h1>
        <p className="text-muted-foreground mt-1">Track client remittances and vendor payments</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Client Remittances</CardTitle>
            <ArrowDownCircle className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-2" data-testid="text-total-remittances">
              {formatCurrency(stats.totalRemittances)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Cleared remittances
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Vendor Payments</CardTitle>
            <ArrowUpCircle className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-1" data-testid="text-total-payments">
              {formatCurrency(stats.totalPayments)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Cleared payments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-pending-amount">
              {formatCurrency(stats.pendingAmount)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Awaiting clearance
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Net Cash Flow</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-net-cashflow">
              {formatCurrency(stats.totalRemittances - stats.totalPayments)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Remittances - Payments
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters & Table */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Transactions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by Order ID or Notes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-payments"
                />
              </div>
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[180px]" data-testid="select-type-filter">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="remittance">Client Remittance</SelectItem>
                <SelectItem value="payment">Vendor Payment</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="cleared">Cleared</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="onhold">On Hold</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Payments Table */}
          <div className="border rounded-md">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium text-sm">Date</th>
                  <th className="text-left p-3 font-medium text-sm">Order ID</th>
                  <th className="text-left p-3 font-medium text-sm">Type</th>
                  <th className="text-left p-3 font-medium text-sm">Status</th>
                  <th className="text-right p-3 font-medium text-sm">Amount</th>
                  <th className="text-left p-3 font-medium text-sm">Notes</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center p-8 text-muted-foreground">
                      No payments found
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((payment) => (
                    <tr 
                      key={payment.id} 
                      className="border-b last:border-0 hover-elevate"
                      data-testid={`row-payment-${payment.id}`}
                    >
                      <td className="p-3">
                        <span className="text-sm">
                          {format(new Date(payment.date), "PP")}
                        </span>
                      </td>
                      <td className="p-3">
                        <Link href={`/orders/${payment.orderId}`}>
                          <span className="font-mono text-sm font-medium text-primary cursor-pointer hover:underline">
                            {payment.orderId}
                          </span>
                        </Link>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          {payment.type === "ClientRemittance" ? (
                            <>
                              <ArrowDownCircle className="h-4 w-4 text-chart-2" />
                              <span className="text-sm text-chart-2">Remittance</span>
                            </>
                          ) : (
                            <>
                              <ArrowUpCircle className="h-4 w-4 text-chart-1" />
                              <span className="text-sm text-chart-1">Payment</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${
                          payment.status === "Cleared" || payment.status === "Completed"
                            ? "bg-chart-2/10 text-chart-2" 
                            : payment.status === "Pending"
                            ? "bg-chart-1/10 text-chart-1"
                            : payment.status === "Failed"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-muted"
                        }`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <span className={`font-medium ${
                          payment.type === "ClientRemittance" ? "text-chart-2" : "text-chart-1"
                        }`}>
                          {payment.type === "ClientRemittance" ? "+" : "-"}
                          {formatCurrency(payment.amount, payment.currency)}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="text-sm text-muted-foreground truncate max-w-[200px] block">
                          {payment.notes || "-"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
