import { Badge } from "@/components/ui/badge";

type DocStatus = "Draft" | "Submitted" | "UnderReview" | "ChangesRequested" | "Approved" | "Rejected";
type OrderStatus = "Enquiry" | "QuotationSent" | "CostingApproved" | "POReceived" | "DocsInProgress" | "PaymentPending" | "Shipped" | "Completed" | "OnHold";

interface StatusBadgeProps {
  status: DocStatus | OrderStatus;
  type?: "document" | "order";
}

export function StatusBadge({ status, type = "document" }: StatusBadgeProps) {
  const getStatusColor = () => {
    const normalized = status.toLowerCase().replace(/\s+/g, "");
    
    if (type === "document") {
      const colors: Record<string, string> = {
        draft: "bg-docstatus-draft text-white",
        submitted: "bg-docstatus-submitted text-white",
        underreview: "bg-docstatus-underreview text-white",
        changesrequested: "bg-docstatus-changesrequested text-white",
        approved: "bg-docstatus-approved text-white",
        rejected: "bg-docstatus-rejected text-white",
      };
      return colors[normalized] || "bg-muted text-muted-foreground";
    } else {
      const colors: Record<string, string> = {
        enquiry: "bg-orderstatus-enquiry text-white",
        quotationsent: "bg-orderstatus-quotationsent text-white",
        costingapproved: "bg-orderstatus-costingapproved text-white",
        poreceived: "bg-orderstatus-poreceived text-white",
        docsinprogress: "bg-orderstatus-docsinprogress text-white",
        paymentpending: "bg-orderstatus-paymentpending text-white",
        shipped: "bg-orderstatus-shipped text-white",
        completed: "bg-orderstatus-completed text-white",
        onhold: "bg-orderstatus-onhold text-white",
      };
      return colors[normalized] || "bg-muted text-muted-foreground";
    }
  };

  return (
    <Badge className={`${getStatusColor()} no-default-hover-elevate no-default-active-elevate`} data-testid={`badge-status-${status.toLowerCase()}`}>
      {status}
    </Badge>
  );
}
