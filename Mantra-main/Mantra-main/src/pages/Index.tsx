import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CodeEditor } from "@/components/CodeEditor";
import { IssuesList } from "@/components/IssuesList";
import { MetricsCard } from "@/components/MetricsCard";
import { PerformanceGauge } from "@/components/PerformanceGauge";
import { ComparisonView } from "@/components/ComparisonView";
import { analyzeCode, optimizeCode, compareCode, AnalysisResult, ComparisonResult } from "@/lib/codeAnalyzer";
import { Play, Sparkles, GitCompare, Clock, Database, AlertTriangle, Zap, RotateCcw, Code2 } from "lucide-react";

const EXAMPLE_CODE = `// Example: Find duplicates in array (inefficient)
function findDuplicates(arr) {
  var duplicates = [];
  for (var i = 0; i < arr.length; i++) {
    for (var j = i + 1; j < arr.length; j++) {
      if (arr[i] == arr[j]) {
        if (duplicates.indexOf(arr[i]) == -1) {
          console.log("Found duplicate: " + arr[i]);
          duplicates.push(arr[i]);
        }
      }
    }
  }
  return duplicates;
}`;

export default function Index() {
  const [code, setCode] = useState(EXAMPLE_CODE);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [activeTab, setActiveTab] = useState("input");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const result = analyzeCode(code);
      setAnalysis(result);
      setComparison(null);
      setActiveTab("analysis");
      setIsAnalyzing(false);
    }, 500);
  };

  const handleOptimize = () => {
    if (!analysis) return;
    setIsAnalyzing(true);
    setTimeout(() => {
      const optimizedCode = optimizeCode(code);
      const comparisonResult = compareCode(code, optimizedCode);
      setComparison(comparisonResult);
      setActiveTab("comparison");
      setIsAnalyzing(false);
    }, 800);
  };

  const handleReset = () => {
    setCode(EXAMPLE_CODE);
    setAnalysis(null);
    setComparison(null);
    setActiveTab("input");
  };

  const totalIssues = analysis
    ? analysis.syntaxErrors.length + analysis.logicalIssues.length + analysis.codeSmells.length + analysis.inefficiencies.length
    : 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center">
                <Code2 className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground tracking-tight">MANTRA</h1>
                <p className="text-xs text-muted-foreground">Multi-Agent Code Analysis & Optimization</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <TabsList className="bg-muted/50">
              <TabsTrigger value="input" className="gap-2">
                <Code2 className="h-4 w-4" />
                Input
              </TabsTrigger>
              <TabsTrigger value="analysis" disabled={!analysis} className="gap-2">
                <Zap className="h-4 w-4" />
                Analysis
              </TabsTrigger>
              <TabsTrigger value="comparison" disabled={!comparison} className="gap-2">
                <GitCompare className="h-4 w-4" />
                Comparison
              </TabsTrigger>
            </TabsList>

            <div className="flex gap-2">
              <Button onClick={handleAnalyze} disabled={!code.trim() || isAnalyzing}>
                <Play className="h-4 w-4 mr-2" />
                {isAnalyzing ? "Analyzing..." : "Analyze"}
              </Button>
              {analysis && (
                <Button variant="secondary" onClick={handleOptimize} disabled={isAnalyzing}>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Optimize
                </Button>
              )}
            </div>
          </div>

          <TabsContent value="input" className="space-y-4">
            <CodeEditor
              value={code}
              onChange={setCode}
              placeholder="Paste your JavaScript/TypeScript code here..."
              label="Source Code"
            />
            <Card className="bg-muted/30 border-dashed">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">
                  <strong>Tip:</strong> Paste any JavaScript or TypeScript code to analyze for syntax errors, code smells, 
                  inefficiencies, and complexity. The analyzer will estimate time and space complexity and provide optimization suggestions.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analysis" className="space-y-6">
            {analysis && (
              <>
                {/* Metrics Overview */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  <Card className="col-span-2 lg:col-span-1 flex items-center justify-center p-6">
                    <PerformanceGauge score={analysis.performanceScore} size="lg" label="Score" />
                  </Card>
                  <MetricsCard
                    label="Time Complexity"
                    value={analysis.timeComplexity}
                    icon={<Clock className="h-4 w-4" />}
                    variant={analysis.timeComplexity.includes('²') || analysis.timeComplexity.includes('³') ? 'warning' : 'default'}
                    subtitle="Estimated runtime growth"
                  />
                  <MetricsCard
                    label="Space Complexity"
                    value={analysis.spaceComplexity}
                    icon={<Database className="h-4 w-4" />}
                    subtitle="Memory usage growth"
                  />
                  <MetricsCard
                    label="Total Issues"
                    value={totalIssues}
                    icon={<AlertTriangle className="h-4 w-4" />}
                    variant={totalIssues > 5 ? 'danger' : totalIssues > 0 ? 'warning' : 'success'}
                    subtitle="Errors, warnings & hints"
                  />
                  <MetricsCard
                    label="Suggestions"
                    value={analysis.suggestions.length}
                    icon={<Sparkles className="h-4 w-4" />}
                    subtitle="Optimization ideas"
                  />
                </div>

                {/* Issues Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Static Analysis</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <IssuesList title="Syntax Errors" issues={analysis.syntaxErrors} emptyMessage="No syntax errors" />
                      <IssuesList title="Logical Issues" issues={analysis.logicalIssues} emptyMessage="No logical issues detected" />
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Code Quality</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <IssuesList title="Code Smells" issues={analysis.codeSmells} emptyMessage="Clean code detected" />
                      <IssuesList title="Inefficiencies" issues={analysis.inefficiencies} emptyMessage="No inefficiencies found" />
                    </CardContent>
                  </Card>
                </div>

                {/* Suggestions */}
                {analysis.suggestions.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-primary" />
                        Optimization Suggestions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="grid md:grid-cols-2 gap-3">
                        {analysis.suggestions.map((suggestion, idx) => (
                          <li key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                              <span className="text-xs font-medium text-primary">{idx + 1}</span>
                            </div>
                            <span className="text-sm text-foreground/90">{suggestion}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="comparison">
            {comparison && <ComparisonView result={comparison} />}
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12">
        <div className="container mx-auto px-4 py-4">
          <p className="text-center text-sm text-muted-foreground">
            MANTRA uses pattern-based static analysis • No data sent to external servers
          </p>
        </div>
      </footer>
    </div>
  );
}
