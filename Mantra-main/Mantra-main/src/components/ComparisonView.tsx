import { ComparisonResult } from "@/lib/codeAnalyzer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PerformanceGauge } from "./PerformanceGauge";
import { MetricsCard } from "./MetricsCard";
import { ArrowRight, CheckCircle2, Clock, Database, TrendingUp } from "lucide-react";
import { CodeEditor } from "./CodeEditor";

interface ComparisonViewProps {
  result: ComparisonResult;
}

export function ComparisonView({ result }: ComparisonViewProps) {
  const { original, optimized, optimizedCode, improvements, scoreImprovement } = result;

  return (
    <div className="space-y-6">
      {/* Score Comparison */}
      <Card className="bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Performance Comparison
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center gap-8 md:gap-16">
            <div className="text-center">
              <PerformanceGauge score={original.performanceScore} size="md" />
              <p className="mt-2 text-sm text-muted-foreground">Original</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <ArrowRight className="h-8 w-8 text-primary" />
              {scoreImprovement > 0 && (
                <span className="text-sm font-medium text-emerald-400">
                  +{scoreImprovement} pts
                </span>
              )}
            </div>
            <div className="text-center">
              <PerformanceGauge score={optimized.performanceScore} size="md" />
              <p className="mt-2 text-sm text-muted-foreground">Optimized</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Complexity Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricsCard
          label="Original Time"
          value={original.timeComplexity}
          icon={<Clock className="h-4 w-4" />}
          variant={original.timeComplexity === 'O(n²)' || original.timeComplexity === 'O(2^n)' ? 'danger' : 'default'}
        />
        <MetricsCard
          label="Optimized Time"
          value={optimized.timeComplexity}
          icon={<Clock className="h-4 w-4" />}
          variant={optimized.timeComplexity === 'O(n)' || optimized.timeComplexity === 'O(1)' ? 'success' : 'default'}
        />
        <MetricsCard
          label="Original Space"
          value={original.spaceComplexity}
          icon={<Database className="h-4 w-4" />}
        />
        <MetricsCard
          label="Optimized Space"
          value={optimized.spaceComplexity}
          icon={<Database className="h-4 w-4" />}
          variant={optimized.spaceComplexity === 'O(1)' ? 'success' : 'default'}
        />
      </div>

      {/* Improvements List */}
      {improvements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              Improvements Applied
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {improvements.map((improvement, idx) => (
                <li key={idx} className="flex items-center gap-2 text-sm">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span className="text-foreground/90">{improvement}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Side-by-Side Code */}
      <div className="grid md:grid-cols-2 gap-4">
        <CodeEditor
          value={result.optimizedCode}
          onChange={() => {}}
          readOnly
          label="Optimized Code"
        />
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Issue Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 rounded-lg bg-muted/30">
                <p className="text-2xl font-bold text-foreground">{original.codeSmells.length}</p>
                <p className="text-xs text-muted-foreground">Original Issues</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-emerald-500/10">
                <p className="text-2xl font-bold text-emerald-400">{optimized.codeSmells.length}</p>
                <p className="text-xs text-muted-foreground">After Optimization</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 rounded-lg bg-muted/30">
                <p className="text-2xl font-bold text-foreground">{original.inefficiencies.length}</p>
                <p className="text-xs text-muted-foreground">Inefficiencies</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-emerald-500/10">
                <p className="text-2xl font-bold text-emerald-400">{optimized.inefficiencies.length}</p>
                <p className="text-xs text-muted-foreground">Remaining</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
