import { Textarea } from "@/components/ui/textarea";

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  label: string;
}

export function CodeEditor({ value, onChange, placeholder, readOnly, label }: CodeEditorProps) {
  const lineCount = value.split('\n').length;
  const lines = Array.from({ length: Math.max(lineCount, 20) }, (_, i) => i + 1);
  
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-2 bg-muted/50 border-b border-border rounded-t-lg">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
      </div>
      <div className="flex flex-1 bg-card rounded-b-lg border border-t-0 border-border overflow-hidden">
        <div className="w-12 bg-muted/30 border-r border-border py-3 text-right pr-3 select-none flex-shrink-0">
          {lines.map(num => (
            <div key={num} className="text-xs text-muted-foreground/50 leading-6 font-mono">
              {num}
            </div>
          ))}
        </div>
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          readOnly={readOnly}
          className="flex-1 font-mono text-sm leading-6 bg-transparent border-0 rounded-none resize-none focus-visible:ring-0 focus-visible:ring-offset-0 py-3 px-4 min-h-[400px]"
          style={{ tabSize: 2 }}
        />
      </div>
    </div>
  );
}
