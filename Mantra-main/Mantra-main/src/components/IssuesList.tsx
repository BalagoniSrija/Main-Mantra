import { Issue } from "@/lib/codeAnalyzer";
import { AlertCircle, AlertTriangle, Info } from "lucide-react";

interface IssuesListProps {
  title: string;
  issues: Issue[];
  emptyMessage?: string;
}

export function IssuesList({ title, issues, emptyMessage = "No issues found" }: IssuesListProps) {
  const getIcon = (type: Issue['type']) => {
    switch (type) {
      case 'error':
        return <AlertCircle className="h-4 w-4 text-destructive" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'info':
        return <Info className="h-4 w-4 text-blue-400" />;
    }
  };

  const getBgColor = (type: Issue['type']) => {
    switch (type) {
      case 'error':
        return 'bg-destructive/10 border-destructive/20';
      case 'warning':
        return 'bg-yellow-500/10 border-yellow-500/20';
      case 'info':
        return 'bg-blue-500/10 border-blue-500/20';
    }
  };

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
        {title}
        <span className="px-2 py-0.5 rounded-full bg-muted text-xs text-muted-foreground">
          {issues.length}
        </span>
      </h4>
      {issues.length === 0 ? (
        <p className="text-sm text-muted-foreground/70 italic">{emptyMessage}</p>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {issues.map((issue, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 p-3 rounded-lg border ${getBgColor(issue.type)}`}
            >
              <div className="mt-0.5">{getIcon(issue.type)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
                    Line {issue.line}
                  </span>
                </div>
                <p className="text-sm text-foreground/90 mt-1">{issue.message}</p>
                {issue.code && (
                  <code className="text-xs text-muted-foreground mt-1 block font-mono truncate">
                    {issue.code}
                  </code>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
