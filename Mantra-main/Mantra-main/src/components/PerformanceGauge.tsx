import { cn } from "@/lib/utils";

interface PerformanceGaugeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export function PerformanceGauge({ score, size = 'md', label }: PerformanceGaugeProps) {
  const sizes = {
    sm: { width: 80, stroke: 6, fontSize: 'text-lg' },
    md: { width: 120, stroke: 8, fontSize: 'text-2xl' },
    lg: { width: 160, stroke: 10, fontSize: 'text-4xl' },
  };
  
  const { width, stroke, fontSize } = sizes[size];
  const radius = (width - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  
  const getColor = () => {
    if (score >= 80) return { stroke: 'stroke-emerald-500', text: 'text-emerald-400', bg: 'from-emerald-500/20' };
    if (score >= 60) return { stroke: 'stroke-yellow-500', text: 'text-yellow-400', bg: 'from-yellow-500/20' };
    if (score >= 40) return { stroke: 'stroke-orange-500', text: 'text-orange-400', bg: 'from-orange-500/20' };
    return { stroke: 'stroke-destructive', text: 'text-destructive', bg: 'from-destructive/20' };
  };
  
  const colors = getColor();

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width, height: width }}>
        <svg className="transform -rotate-90" width={width} height={width}>
          <circle
            cx={width / 2}
            cy={width / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-muted/30"
          />
          <circle
            cx={width / 2}
            cy={width / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            className={cn(colors.stroke, "transition-all duration-1000 ease-out")}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn("font-bold", fontSize, colors.text)}>
            {score}
          </span>
        </div>
      </div>
      {label && (
        <span className="text-sm text-muted-foreground">{label}</span>
      )}
    </div>
  );
}
