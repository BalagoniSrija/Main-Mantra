export interface AnalysisResult {
  syntaxErrors: Issue[];
  logicalIssues: Issue[];
  codeSmells: Issue[];
  inefficiencies: Issue[];
  timeComplexity: string;
  spaceComplexity: string;
  performanceScore: number;
  suggestions: string[];
}

export interface Issue {
  line: number;
  type: 'error' | 'warning' | 'info';
  message: string;
  code?: string;
}

export interface ComparisonResult {
  original: AnalysisResult;
  optimized: AnalysisResult;
  optimizedCode: string;
  improvements: string[];
  scoreImprovement: number;
}

// Pattern-based complexity detection
const complexityPatterns = {
  O_N_SQUARED: [
    /for\s*\([^)]*\)[^{]*\{[^}]*for\s*\([^)]*\)/g,
    /while\s*\([^)]*\)[^{]*\{[^}]*while\s*\([^)]*\)/g,
    /\.forEach\([^)]*\)[^}]*\.forEach/g,
  ],
  O_N_CUBED: [
    /for\s*\([^)]*\)[^{]*\{[^}]*for\s*\([^)]*\)[^{]*\{[^}]*for\s*\([^)]*\)/g,
  ],
  O_LOG_N: [
    /while\s*\([^)]*\/\s*=?\s*2/g,
    /Math\.log/g,
    /binary[Ss]earch/g,
  ],
  O_N_LOG_N: [
    /\.sort\s*\(/g,
    /mergeSort|quickSort|heapSort/gi,
  ],
  O_2_N: [
    /function\s+\w+\s*\([^)]*\)[^{]*\{[^}]*\1\s*\([^)]*\)[^}]*\1\s*\(/g,
    /fibonacci|fib\s*\(/gi,
  ],
};

// Code smell patterns
const codeSmellPatterns = [
  { pattern: /var\s+\w+/g, message: 'Use "let" or "const" instead of "var"', type: 'warning' as const },
  { pattern: /==(?!=)/g, message: 'Use strict equality "===" instead of "=="', type: 'warning' as const },
  { pattern: /!=(?!=)/g, message: 'Use strict inequality "!==" instead of "!="', type: 'warning' as const },
  { pattern: /console\.(log|warn|error)/g, message: 'Remove console statements in production', type: 'info' as const },
  { pattern: /\/\/\s*TODO/gi, message: 'Unresolved TODO comment', type: 'info' as const },
  { pattern: /function\s+\w+\s*\([^)]{100,}\)/g, message: 'Too many function parameters', type: 'warning' as const },
  { pattern: /if\s*\([^)]*\)\s*\{[^}]{500,}\}/g, message: 'Function too long, consider refactoring', type: 'warning' as const },
  { pattern: /\b(eval|with)\s*\(/g, message: 'Avoid using eval() or with() - security risk', type: 'error' as const },
];

// Inefficiency patterns
const inefficiencyPatterns = [
  { pattern: /\.indexOf\s*\([^)]*\)\s*(!==?|===?)\s*-1/g, message: 'Use .includes() instead of indexOf comparison', suggestion: 'array.includes(element)' },
  { pattern: /for\s*\(\s*\w+\s*=\s*0\s*;\s*\w+\s*<\s*\w+\.length/g, message: 'Cache array length in loop', suggestion: 'for (let i = 0, len = arr.length; i < len; i++)' },
  { pattern: /new Array\(\d+\)\.fill/g, message: 'Consider using Array.from() for better performance', suggestion: 'Array.from({ length: n }, () => value)' },
  { pattern: /JSON\.parse\(JSON\.stringify/g, message: 'Inefficient deep clone, use structuredClone()', suggestion: 'structuredClone(object)' },
  { pattern: /\.filter\([^)]*\)\s*\.map\(/g, message: 'Chain can be optimized with .reduce()', suggestion: 'Use single .reduce() instead' },
  { pattern: /\.map\([^)]*\)\s*\.filter\(/g, message: 'Filter before map for better performance', suggestion: 'array.filter().map()' },
  { pattern: /\+\s*['"]['"]\s*\+/g, message: 'Use template literals instead of string concatenation', suggestion: '`${var1}${var2}`' },
];

function detectSyntaxErrors(code: string): Issue[] {
  const errors: Issue[] = [];
  const lines = code.split('\n');
  
  let braceCount = 0;
  let parenCount = 0;
  let bracketCount = 0;
  
  lines.forEach((line, index) => {
    braceCount += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
    parenCount += (line.match(/\(/g) || []).length - (line.match(/\)/g) || []).length;
    bracketCount += (line.match(/\[/g) || []).length - (line.match(/\]/g) || []).length;
    
    // Check for common syntax issues
    if (/;\s*;/.test(line)) {
      errors.push({ line: index + 1, type: 'error', message: 'Double semicolon detected' });
    }
    if (/,\s*\)/.test(line)) {
      errors.push({ line: index + 1, type: 'error', message: 'Trailing comma before closing parenthesis' });
    }
    if (/\(\s*\)/.test(line) && /if|while|for/.test(line)) {
      errors.push({ line: index + 1, type: 'warning', message: 'Empty condition in control structure' });
    }
  });
  
  if (braceCount !== 0) {
    errors.push({ line: lines.length, type: 'error', message: `Unbalanced braces: ${braceCount > 0 ? 'missing }' : 'extra }'}` });
  }
  if (parenCount !== 0) {
    errors.push({ line: lines.length, type: 'error', message: `Unbalanced parentheses: ${parenCount > 0 ? 'missing )' : 'extra )'}` });
  }
  if (bracketCount !== 0) {
    errors.push({ line: lines.length, type: 'error', message: `Unbalanced brackets: ${bracketCount > 0 ? 'missing ]' : 'extra ]'}` });
  }
  
  return errors;
}

function detectCodeSmells(code: string): Issue[] {
  const issues: Issue[] = [];
  const lines = code.split('\n');
  
  codeSmellPatterns.forEach(({ pattern, message, type }) => {
    let match;
    const regex = new RegExp(pattern.source, pattern.flags);
    while ((match = regex.exec(code)) !== null) {
      const lineNumber = code.substring(0, match.index).split('\n').length;
      issues.push({ line: lineNumber, type, message, code: match[0] });
    }
  });
  
  // Check for magic numbers
  lines.forEach((line, index) => {
    const magicNumbers = line.match(/[^a-zA-Z_](\d{2,})[^a-zA-Z_]/g);
    if (magicNumbers && !/const|let|var|\/\/|index|length/.test(line)) {
      issues.push({ line: index + 1, type: 'info', message: 'Consider extracting magic numbers to named constants' });
    }
  });
  
  return issues;
}

function detectInefficiencies(code: string): Issue[] {
  const issues: Issue[] = [];
  
  inefficiencyPatterns.forEach(({ pattern, message }) => {
    let match;
    const regex = new RegExp(pattern.source, pattern.flags);
    while ((match = regex.exec(code)) !== null) {
      const lineNumber = code.substring(0, match.index).split('\n').length;
      issues.push({ line: lineNumber, type: 'warning', message, code: match[0] });
    }
  });
  
  return issues;
}

function detectLogicalIssues(code: string): Issue[] {
  const issues: Issue[] = [];
  const lines = code.split('\n');
  
  lines.forEach((line, index) => {
    // Infinite loop detection
    if (/while\s*\(\s*true\s*\)/.test(line) && !code.includes('break')) {
      issues.push({ line: index + 1, type: 'error', message: 'Potential infinite loop without break statement' });
    }
    
    // Assignment in condition
    if (/if\s*\(\s*\w+\s*=\s*[^=]/.test(line)) {
      issues.push({ line: index + 1, type: 'warning', message: 'Assignment in condition - did you mean "=="?' });
    }
    
    // Unreachable code after return
    if (/return\s+[^;]+;/.test(line) && index < lines.length - 1) {
      const nextLine = lines[index + 1].trim();
      if (nextLine && !nextLine.startsWith('}') && !nextLine.startsWith('//')) {
        issues.push({ line: index + 2, type: 'warning', message: 'Potentially unreachable code after return' });
      }
    }
    
    // Division by zero risk
    if (/\/\s*\w+/.test(line) && !/\/\s*[1-9]/.test(line)) {
      issues.push({ line: index + 1, type: 'info', message: 'Potential division by zero - consider adding a check' });
    }
  });
  
  return issues;
}

function estimateComplexity(code: string): { time: string; space: string } {
  // Check for exponential complexity first
  for (const pattern of complexityPatterns.O_2_N) {
    if (pattern.test(code)) {
      return { time: 'O(2^n)', space: 'O(n)' };
    }
  }
  
  // Check for cubic complexity
  for (const pattern of complexityPatterns.O_N_CUBED) {
    if (pattern.test(code)) {
      return { time: 'O(n³)', space: 'O(1)' };
    }
  }
  
  // Check for quadratic complexity
  for (const pattern of complexityPatterns.O_N_SQUARED) {
    if (pattern.test(code)) {
      return { time: 'O(n²)', space: 'O(1)' };
    }
  }
  
  // Check for O(n log n)
  for (const pattern of complexityPatterns.O_N_LOG_N) {
    if (pattern.test(code)) {
      return { time: 'O(n log n)', space: 'O(n)' };
    }
  }
  
  // Check for O(log n)
  for (const pattern of complexityPatterns.O_LOG_N) {
    if (pattern.test(code)) {
      return { time: 'O(log n)', space: 'O(1)' };
    }
  }
  
  // Check for linear complexity
  if (/for\s*\(|while\s*\(|\.forEach|\.map|\.filter|\.reduce/.test(code)) {
    const hasArray = /\[\s*\]|new\s+Array|Array\.from/.test(code);
    return { time: 'O(n)', space: hasArray ? 'O(n)' : 'O(1)' };
  }
  
  return { time: 'O(1)', space: 'O(1)' };
}

function calculatePerformanceScore(analysis: Omit<AnalysisResult, 'performanceScore'>): number {
  let score = 100;
  
  // Deduct for issues
  score -= analysis.syntaxErrors.length * 15;
  score -= analysis.logicalIssues.filter(i => i.type === 'error').length * 10;
  score -= analysis.logicalIssues.filter(i => i.type === 'warning').length * 5;
  score -= analysis.codeSmells.filter(i => i.type === 'error').length * 8;
  score -= analysis.codeSmells.filter(i => i.type === 'warning').length * 3;
  score -= analysis.inefficiencies.length * 5;
  
  // Deduct for complexity
  const complexityPenalty: Record<string, number> = {
    'O(1)': 0,
    'O(log n)': 2,
    'O(n)': 5,
    'O(n log n)': 10,
    'O(n²)': 20,
    'O(n³)': 35,
    'O(2^n)': 50,
  };
  
  score -= complexityPenalty[analysis.timeComplexity] || 10;
  score -= (complexityPenalty[analysis.spaceComplexity] || 5) / 2;
  
  return Math.max(0, Math.min(100, Math.round(score)));
}

function generateSuggestions(analysis: Omit<AnalysisResult, 'performanceScore' | 'suggestions'>): string[] {
  const suggestions: string[] = [];
  
  if (analysis.timeComplexity === 'O(n²)') {
    suggestions.push('Consider using a hash map to reduce O(n²) to O(n)');
    suggestions.push('Look for opportunities to use binary search if data is sorted');
  }
  
  if (analysis.timeComplexity === 'O(2^n)') {
    suggestions.push('Consider using dynamic programming with memoization');
    suggestions.push('Look for overlapping subproblems to optimize');
  }
  
  if (analysis.inefficiencies.length > 0) {
    suggestions.push('Apply the suggested optimizations for detected inefficiencies');
  }
  
  if (analysis.codeSmells.some(s => s.message.includes('var'))) {
    suggestions.push('Migrate from var to let/const for better scoping');
  }
  
  if (analysis.spaceComplexity !== 'O(1)') {
    suggestions.push('Consider in-place algorithms to reduce space complexity');
  }
  
  return suggestions;
}

export function analyzeCode(code: string): AnalysisResult {
  const syntaxErrors = detectSyntaxErrors(code);
  const logicalIssues = detectLogicalIssues(code);
  const codeSmells = detectCodeSmells(code);
  const inefficiencies = detectInefficiencies(code);
  const { time: timeComplexity, space: spaceComplexity } = estimateComplexity(code);
  
  const baseResult = {
    syntaxErrors,
    logicalIssues,
    codeSmells,
    inefficiencies,
    timeComplexity,
    spaceComplexity,
  };
  
  const suggestions = generateSuggestions(baseResult);
  
  const partialResult = {
    ...baseResult,
    suggestions,
  };
  const performanceScore = calculatePerformanceScore(partialResult);
  
  return {
    ...partialResult,
    performanceScore,
    suggestions,
  };
}

export function optimizeCode(code: string): string {
  let optimized = code;
  
  // Replace var with const/let
  optimized = optimized.replace(/\bvar\s+(\w+)\s*=/g, 'const $1 =');
  
  // Replace == with ===
  optimized = optimized.replace(/([^=!])={2}(?!=)/g, '$1===');
  optimized = optimized.replace(/!={1}(?!=)/g, '!==');
  
  // Replace indexOf !== -1 with includes
  optimized = optimized.replace(/\.indexOf\s*\(([^)]+)\)\s*!==?\s*-1/g, '.includes($1)');
  optimized = optimized.replace(/\.indexOf\s*\(([^)]+)\)\s*>=?\s*0/g, '.includes($1)');
  
  // Replace string concatenation with template literals (simple cases)
  optimized = optimized.replace(/"([^"]*?)"\s*\+\s*(\w+)\s*\+\s*"([^"]*?)"/g, '`$1${$2}$3`');
  optimized = optimized.replace(/'([^']*?)'\s*\+\s*(\w+)\s*\+\s*'([^']*?)'/g, '`$1${$2}$3`');
  
  // Remove console.log statements
  optimized = optimized.replace(/^\s*console\.(log|warn|error)\([^)]*\);\s*$/gm, '');
  
  // Add early return for simple conditionals
  optimized = optimized.replace(
    /if\s*\(([^)]+)\)\s*\{\s*return\s+([^;]+);\s*\}\s*else\s*\{\s*return\s+([^;]+);\s*\}/g,
    'return $1 ? $2 : $3;'
  );
  
  // Clean up empty lines
  optimized = optimized.replace(/\n\s*\n\s*\n/g, '\n\n');
  
  return optimized;
}

export function compareCode(originalCode: string, optimizedCode: string): ComparisonResult {
  const original = analyzeCode(originalCode);
  const optimized = analyzeCode(optimizedCode);
  
  const improvements: string[] = [];
  
  if (original.syntaxErrors.length > optimized.syntaxErrors.length) {
    improvements.push(`Fixed ${original.syntaxErrors.length - optimized.syntaxErrors.length} syntax error(s)`);
  }
  
  if (original.codeSmells.length > optimized.codeSmells.length) {
    improvements.push(`Resolved ${original.codeSmells.length - optimized.codeSmells.length} code smell(s)`);
  }
  
  if (original.inefficiencies.length > optimized.inefficiencies.length) {
    improvements.push(`Eliminated ${original.inefficiencies.length - optimized.inefficiencies.length} inefficiency(ies)`);
  }
  
  if (original.timeComplexity !== optimized.timeComplexity) {
    improvements.push(`Improved time complexity from ${original.timeComplexity} to ${optimized.timeComplexity}`);
  }
  
  if (original.spaceComplexity !== optimized.spaceComplexity) {
    improvements.push(`Improved space complexity from ${original.spaceComplexity} to ${optimized.spaceComplexity}`);
  }
  
  const scoreImprovement = optimized.performanceScore - original.performanceScore;
  if (scoreImprovement > 0) {
    improvements.push(`Performance score improved by ${scoreImprovement} points`);
  }
  
  return {
    original,
    optimized,
    optimizedCode,
    improvements,
    scoreImprovement,
  };
}
