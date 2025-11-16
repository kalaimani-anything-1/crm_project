import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { StageBadge } from "./StageBadge";
import { StatusBadge } from "./StatusBadge";
import { ChevronRight } from "lucide-react";

interface Order {
  orderId: string;
  client: string;
  currentStage: "Sales" | "Procurement" | "ExportDocs" | "Finance";
  status: string;
  value: string;
  dueDate: string;
  salesOwner: string;
}

interface OrdersTableProps {
  orders: Order[];
  onOrderClick?: (orderId: string) => void;
}

export function OrdersTable({ orders, onOrderClick }: OrdersTableProps) {
  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[140px]">Order ID</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Stage</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Value</TableHead>
            <TableHead>Due Date</TableHead>
            <TableHead>Owner</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow 
              key={order.orderId} 
              className="hover-elevate cursor-pointer" 
              onClick={() => onOrderClick?.(order.orderId)}
              data-testid={`row-order-${order.orderId}`}
            >
              <TableCell className="font-mono font-medium" data-testid={`text-orderid-${order.orderId}`}>
                {order.orderId}
              </TableCell>
              <TableCell data-testid={`text-client-${order.orderId}`}>{order.client}</TableCell>
              <TableCell>
                <StageBadge stage={order.currentStage} />
              </TableCell>
              <TableCell>
                <StatusBadge status={order.status as any} type="order" />
              </TableCell>
              <TableCell className="text-right font-medium" data-testid={`text-value-${order.orderId}`}>
                {order.value}
              </TableCell>
              <TableCell className="text-muted-foreground" data-testid={`text-duedate-${order.orderId}`}>
                {order.dueDate}
              </TableCell>
              <TableCell className="text-muted-foreground">{order.salesOwner}</TableCell>
              <TableCell>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
