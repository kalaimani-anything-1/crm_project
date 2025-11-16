import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  color?: string;
}

export function MetricCard({ title, value, icon: Icon, trend, color = "primary" }: MetricCardProps) {
  const borderColors: Record<string, string> = {
    primary: "border-l-primary",
    success: "border-l-chart-2",
    warning: "border-l-chart-4",
    info: "border-l-chart-5",
  };

  return (
    <Card className={`border-l-4 ${borderColors[color]}`} data-testid={`card-metric-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold" data-testid={`text-metric-value-${title.toLowerCase().replace(/\s+/g, '-')}`}>{value}</div>
        {trend && (
          <p className={`text-xs ${trend.isPositive ? 'text-chart-2' : 'text-destructive'} mt-1`}>
            {trend.value}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
