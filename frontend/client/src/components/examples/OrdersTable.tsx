import { OrdersTable } from '../OrdersTable';

export default function OrdersTableExample() {
  const mockOrders = [
    { orderId: "ORD-2501-0001", client: "ABC Importers Ltd", currentStage: "Sales" as const, status: "QuotationSent", value: "$45,000", dueDate: "2025-02-15", salesOwner: "John Doe" },
    { orderId: "ORD-2501-0002", client: "Global Trade Co", currentStage: "Procurement" as const, status: "POReceived", value: "$78,500", dueDate: "2025-02-20", salesOwner: "Jane Smith" },
  ];

  return (
    <div className="p-4">
      <OrdersTable orders={mockOrders} onOrderClick={(id) => console.log("Clicked:", id)} />
    </div>
  );
}
