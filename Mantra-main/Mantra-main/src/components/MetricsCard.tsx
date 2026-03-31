import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MetricsCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger';
  subtitle?: string;
}

export function MetricsCard({ label, value, icon, variant = 'default', subtitle }: MetricsCardProps) {
  const variantStyles = {
    default: 'bg-card border-border',
    success: 'bg-emerald-500/10 border-emerald-500/30',
    warning: 'bg-yellow-500/10 border-yellow-500/30',
    danger: 'bg-destructive/10 border-destructive/30',
  };

  const valueStyles = {
    default: 'text-foreground',
    success: 'text-emerald-400',
    warning: 'text-yellow-400',
    danger: 'text-destructive',
  };

  return (
    <Card className={cn("border", variantStyles[variant])}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
          {icon && <div className="text-muted-foreground">{icon}</div>}
        </div>
        <div className={cn("text-2xl font-bold mt-2", valueStyles[variant])}>
          {value}
        </div>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
}
