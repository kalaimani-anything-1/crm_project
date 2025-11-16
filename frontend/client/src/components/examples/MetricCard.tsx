import { MetricCard } from '../MetricCard';
import { ShoppingCart } from 'lucide-react';

export default function MetricCardExample() {
  return (
    <div className="p-4 max-w-sm">
      <MetricCard
        title="Active Orders"
        value={42}
        icon={ShoppingCart}
        trend={{ value: "+12% from last month", isPositive: true }}
        color="primary"
      />
    </div>
  );
}
