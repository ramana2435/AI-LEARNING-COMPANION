'use client';

import React, { useState } from 'react';
import { 
  Book, Languages, GraduationCap, FileText, Sparkles,
  Loader, Download, Copy, Check, AlertCircle, Info, CheckCircle2, XCircle, AlertTriangle
} from 'lucide-react';
import type { EvaluationResult } from '@/types/evaluation';

const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'te', name: 'Telugu', flag: '🇮🇳' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', flag: '🇮🇳' },
  { code: 'kn', name: 'Kannada', flag: '🇮🇳' },
  { code: 'ml', name: 'Malayalam', flag: '🇮🇳' },
];

const SUBJECTS = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'General'
];

export default function EducationalGeneratorView() {
  // Input state
  const [content, setContent] = useState('');
  const [subject, setSubject] = useState('Computer Science');
  const [topic, setTopic] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [learnerLevel, setLearnerLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [format, setFormat] = useState<'simple' | 'detailed' | 'example' | 'algorithm' | 'summary'>('detailed');
  
  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  // Evaluation state
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);
  const [showEvaluation, setShowEvaluation] = useState(false);

  const handleGenerate = async () => {
    if (!content.trim()) {
      setError('Please enter educational content');
      return;
    }

    if (!topic.trim()) {
      setError('Please enter a topic name');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedContent(null);
    setEvaluationResult(null); // Reset evaluation when regenerating
    setShowEvaluation(false);

    try {
      const response = await fetch('/api/educational/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          subject,
          topic,
          targetLanguage,
          learnerLevel,
          format,
          preserveTerms: extractTechnicalTerms(content),
          learningObjectives: []
        })
      });

      const data = await response.json();

      if (data.success) {
        setGeneratedContent(data);
      } else {
        setError(data.error || 'Generation failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsGenerating(false);
    }
  };

  const extractTechnicalTerms = (text: string): string[] => {
    // Simple extraction of capitalized terms and common technical keywords
    const terms: string[] = [];
    const keywords = ['Algorithm', 'Binary Search', 'Array', 'Loop', 'Function', 'Variable', 
                      'Recursion', 'O(n)', 'O(log n)', 'O(n²)', 'API', 'HTTP', 'JSON'];
    
    keywords.forEach(keyword => {
      if (text.includes(keyword)) {
        terms.push(keyword);
      }
    });

    return [...new Set(terms)];
  };

  const handleCopy = () => {
    if (generatedContent) {
      const text = JSON.stringify(generatedContent.content, null, 2);
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!generatedContent) return;

    const markdown = convertToMarkdown(generatedContent.content);
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${topic.replace(/\s+/g, '-')}-${targetLanguage}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const convertToMarkdown = (content: any): string => {
    let md = `# ${content.title || topic}\n\n`;
    
    if (content.simpleExplanation) {
      md += `## Quick Summary\n\n${content.simpleExplanation}\n\n`;
    }
    
    if (content.detailedExplanation) {
      md += `## Detailed Explanation\n\n${content.detailedExplanation}\n\n`;
    }
    
    if (content.keyPoints && content.keyPoints.length > 0) {
      md += `## Key Points\n\n`;
      content.keyPoints.forEach((point: string) => {
        md += `- ${point}\n`;
      });
      md += '\n';
    }
    
    if (content.technicalTerms && content.technicalTerms.length > 0) {
      md += `## Technical Terms\n\n`;
      content.technicalTerms.forEach((term: any) => {
        md += `**${term.term}**: ${term.explanation}\n\n`;
      });
    }
    
    if (content.examples && content.examples.length > 0) {
      md += `## Examples\n\n`;
      content.examples.forEach((example: string, i: number) => {
        md += `${i + 1}. ${example}\n\n`;
      });
    }
    
    if (content.codeSnippets && content.codeSnippets.length > 0) {
      md += `## Code Examples\n\n`;
      content.codeSnippets.forEach((snippet: any) => {
        md += `\`\`\`${snippet.language}\n${snippet.code}\n\`\`\`\n\n`;
        md += `*${snippet.explanation}*\n\n`;
      });
    }
    
    if (content.formulas && content.formulas.length > 0) {
      md += `## Formulas\n\n`;
      content.formulas.forEach((formula: any) => {
        md += `${formula.formula}\n\n${formula.explanation}\n\n`;
      });
    }
    
    if (content.keyTakeaways && content.keyTakeaways.length > 0) {
      md += `## Key Takeaways\n\n`;
      content.keyTakeaways.forEach((takeaway: string) => {
        md += `- ${takeaway}\n`;
      });
      md += '\n';
    }
    
    if (content.practiceQuestions && content.practiceQuestions.length > 0) {
      md += `## Practice Questions\n\n`;
      content.practiceQuestions.forEach((q: string, i: number) => {
        md += `${i + 1}. ${q}\n\n`;
      });
    }
    
    md += `---\n\n*Generated: ${new Date().toLocaleString()}*\n`;
    md += `*Language: ${targetLanguage} | Level: ${learnerLevel} | Format: ${format}*\n`;
    
    return md;
  };

  const handleEvaluate = async () => {
    if (!generatedContent || !content) return;

    setIsEvaluating(true);
    setError(null);

    try {
      const response = await fetch('/api/educational/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceContent: content,
          generatedContent: generatedContent.content,
          targetLanguage,
          learnerLevel,
          format,
          subject,
          topic,
          preserveTerms: extractTechnicalTerms(content),
          learningObjectives: [], // Could be populated from curriculum context
        })
      });

      const data = await response.json();

      if (data.success) {
        setEvaluationResult(data.evaluation);
        setShowEvaluation(true);
      } else {
        setError(data.error || 'Evaluation failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Evaluation error');
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 shadow-lg">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Sparkles className="w-8 h-8" />
          AI Educational Content Generator
        </h1>
        <p className="text-blue-100 mt-2">
          Generate multilingual educational explanations adapted to learner levels
        </p>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Input Panel */}
          <div className="bg-white rounded-lg shadow-lg p-6 space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <FileText className="w-6 h-6 text-blue-600" />
              Input Configuration
            </h2>

            {/* Subject and Topic */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  <Book className="w-4 h-4 inline mr-1" />
                  Subject
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {SUBJECTS.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Topic Name</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Binary Search"
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            {/* Educational Content */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Educational Content / Lecture Notes
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste lecture content, educational text, or explanation here..."
                className="w-full h-48 border rounded-lg p-3 focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm resize-none"
              />
              <p className="text-xs text-gray-500 mt-1">
                Tip: Include formulas, code, and technical terms - they'll be preserved
              </p>
            </div>

            {/* Settings Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  <Languages className="w-4 h-4 inline mr-1" />
                  Language
                </label>
                <select
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {LANGUAGES.map(lang => (
                    <option key={lang.code} value={lang.code}>
                      {lang.flag} {lang.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  <GraduationCap className="w-4 h-4 inline mr-1" />
                  Learner Level
                </label>
                <select
                  value={learnerLevel}
                  onChange={(e) => setLearnerLevel(e.target.value as any)}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Format</label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as any)}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="simple">Simple</option>
                  <option value="detailed">Detailed</option>
                  <option value="example">Example</option>
                  <option value="algorithm">Algorithm</option>
                  <option value="summary">Summary</option>
                </select>
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !content.trim() || !topic.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              {isGenerating ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Generating Educational Content...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Educational Content
                </>
              )}
            </button>

            {/* Error Display */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-red-900">Generation Failed</p>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            )}

            {/* Info Box */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900">
                <p className="font-semibold mb-1">How it works:</p>
                <ul className="list-disc list-inside space-y-1 text-blue-800">
                  <li>Generates explanations in your selected language</li>
                  <li>Adapts complexity to learner level</li>
                  <li>Preserves technical terms, code, and formulas</li>
                  <li>Creates structured educational content</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Output Panel */}
          <div className="bg-white rounded-lg shadow-lg p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Generated Content</h2>
              {generatedContent && (
                <div className="flex gap-2">
                  <button
                    onClick={handleEvaluate}
                    disabled={isEvaluating}
                    className="px-3 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white text-sm rounded flex items-center gap-2 transition-colors"
                    title="Evaluate content quality"
                  >
                    {isEvaluating ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Evaluating...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Evaluate Content
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleCopy}
                    className="p-2 hover:bg-gray-100 rounded transition-colors"
                    title="Copy to clipboard"
                  >
                    {copied ? (
                      <Check className="w-5 h-5 text-green-600" />
                    ) : (
                      <Copy className="w-5 h-5 text-gray-600" />
                    )}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="p-2 hover:bg-gray-100 rounded transition-colors"
                    title="Download as markdown"
                  >
                    <Download className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-auto">
              {generatedContent ? (
                <div className="space-y-6">
                  <RenderEducationalContent content={generatedContent.content} />
                  
                  {/* Evaluation Results */}
                  {showEvaluation && evaluationResult && (
                    <EvaluationResults evaluation={evaluationResult} />
                  )}
                  
                  {/* Metadata */}
                  <div className="pt-4 border-t">
                    <p className="text-xs text-gray-500">
                      Generated: {new Date(generatedContent.metadata.generatedAt).toLocaleString()} | 
                      Model: {generatedContent.metadata.model} | 
                      Level: {generatedContent.metadata.learnerLevel} | 
                      Language: {generatedContent.metadata.targetLanguage}
                    </p>
                    {generatedContent.metadata.preservedTerms.length > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        Preserved terms: {generatedContent.metadata.preservedTerms.join(', ')}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-full border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                  <div className="text-center text-gray-400">
                    <Sparkles className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">Generated content will appear here</p>
                    <p className="text-sm mt-2">Fill in the form and click "Generate Educational Content"</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RenderEducationalContent({ content }: { content: any }) {
  if (content.format === 'plain') {
    return (
      <div className="prose max-w-none">
        {content.warning && (
          <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4 text-sm text-yellow-800">
            {content.warning}
          </div>
        )}
        <pre className="whitespace-pre-wrap font-sans">{content.content}</pre>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      {content.title && (
        <h1 className="text-2xl font-bold text-gray-900">{content.title}</h1>
      )}

      {/* Simple Explanation */}
      {content.simpleExplanation && (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r">
          <h3 className="font-semibold text-blue-900 mb-2">📝 Quick Summary</h3>
          <p className="text-blue-900">{content.simpleExplanation}</p>
        </div>
      )}

      {/* Detailed Explanation */}
      {content.detailedExplanation && (
        <div>
          <h3 className="font-semibold text-lg mb-2">Detailed Explanation</h3>
          <div className="prose max-w-none text-gray-700">
            {content.detailedExplanation}
          </div>
        </div>
      )}

      {/* Key Points */}
      {content.keyPoints && content.keyPoints.length > 0 && (
        <div>
          <h3 className="font-semibold text-lg mb-2">🔑 Key Points</h3>
          <ul className="list-disc list-inside space-y-2">
            {content.keyPoints.map((point: string, i: number) => (
              <li key={i} className="text-gray-700">{point}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Technical Terms */}
      {content.technicalTerms && content.technicalTerms.length > 0 && (
        <div>
          <h3 className="font-semibold text-lg mb-2">📚 Technical Terms</h3>
          <div className="space-y-3">
            {content.technicalTerms.map((term: any, i: number) => (
              <div key={i} className="bg-gray-50 p-3 rounded border-l-4 border-purple-500">
                <span className="font-semibold text-purple-900">{term.term}:</span>
                <span className="text-gray-700 ml-2">{term.explanation}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Examples */}
      {content.examples && content.examples.length > 0 && (
        <div>
          <h3 className="font-semibold text-lg mb-2">💡 Examples</h3>
          <div className="space-y-3">
            {content.examples.map((example: string, i: number) => (
              <div key={i} className="bg-green-50 p-3 rounded border-l-4 border-green-500">
                <p className="text-gray-700">{example}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Code Snippets */}
      {content.codeSnippets && content.codeSnippets.length > 0 && (
        <div>
          <h3 className="font-semibold text-lg mb-2">💻 Code Examples</h3>
          {content.codeSnippets.map((snippet: any, i: number) => (
            <div key={i} className="mb-4">
              <pre className="bg-gray-900 text-gray-100 p-4 rounded overflow-x-auto">
                <code>{snippet.code}</code>
              </pre>
              <p className="text-sm text-gray-600 mt-2 italic">{snippet.explanation}</p>
            </div>
          ))}
        </div>
      )}

      {/* Formulas */}
      {content.formulas && content.formulas.length > 0 && (
        <div>
          <h3 className="font-semibold text-lg mb-2">📐 Formulas</h3>
          {content.formulas.map((formula: any, i: number) => (
            <div key={i} className="bg-yellow-50 p-4 rounded mb-3 border-l-4 border-yellow-500">
              <p className="font-mono text-lg text-gray-900 mb-2">{formula.formula}</p>
              <p className="text-gray-700">{formula.explanation}</p>
            </div>
          ))}
        </div>
      )}

      {/* Practice Questions */}
      {content.practiceQuestions && content.practiceQuestions.length > 0 && (
        <div>
          <h3 className="font-semibold text-lg mb-2">✏️ Practice Questions</h3>
          <ol className="list-decimal list-inside space-y-2">
            {content.practiceQuestions.map((q: string, i: number) => (
              <li key={i} className="text-gray-700">{q}</li>
            ))}
          </ol>
        </div>
      )}

      {/* Key Takeaways */}
      {content.keyTakeaways && content.keyTakeaways.length > 0 && (
        <div className="bg-indigo-50 border-2 border-indigo-200 rounded-lg p-4">
          <h3 className="font-semibold text-lg mb-2 text-indigo-900">🎯 Key Takeaways</h3>
          <ul className="list-disc list-inside space-y-1">
            {content.keyTakeaways.map((takeaway: string, i: number) => (
              <li key={i} className="text-indigo-900">{takeaway}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}


// Evaluation Results Component
function EvaluationResults({ evaluation }: { evaluation: EvaluationResult }) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pass': return 'text-green-600 bg-green-50 border-green-200';
      case 'needs_review': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'fail': return 'text-red-600 bg-red-50 border-red-200';
      case 'insufficient_evidence': return 'text-gray-600 bg-gray-50 border-gray-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass': return <CheckCircle2 className="w-5 h-5" />;
      case 'needs_review': return <AlertTriangle className="w-5 h-5" />;
      case 'fail': return <XCircle className="w-5 h-5" />;
      default: return <Info className="w-5 h-5" />;
    }
  };

  const getCheckStatusBadge = (status: string) => {
    switch (status) {
      case 'pass': return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">✓ Pass</span>;
      case 'warning': return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">⚠ Warning</span>;
      case 'fail': return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded">✗ Fail</span>;
      case 'unable_to_verify': return <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded">? Unable to Verify</span>;
      default: return null;
    }
  };

  return (
    <div className="mt-6 space-y-4 border-t pt-6">
      <h2 className="text-xl font-bold flex items-center gap-2">
        <CheckCircle2 className="w-6 h-6 text-purple-600" />
        Content Quality Evaluation
      </h2>

      {/* Overall Status */}
      <div className={`p-4 rounded-lg border-2 ${getStatusColor(evaluation.overallStatus)}`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {getStatusIcon(evaluation.overallStatus)}
            <div>
              <h3 className="font-bold text-lg capitalize">{evaluation.overallStatus.replace('_', ' ')}</h3>
              <p className="text-sm mt-1">{evaluation.summary}</p>
            </div>
          </div>
          {evaluation.overallScore !== null && (
            <div className="text-right">
              <div className="text-3xl font-bold">{evaluation.overallScore.toFixed(1)}</div>
              <div className="text-xs opacity-75">/ 100</div>
            </div>
          )}
        </div>
      </div>

      {/* Score Formula */}
      {evaluation.scoreFormula && (
        <details className="bg-gray-50 p-3 rounded border">
          <summary className="cursor-pointer font-medium text-sm text-gray-700">Score Calculation Details</summary>
          <p className="mt-2 text-xs font-mono text-gray-600">{evaluation.scoreFormula}</p>
        </details>
      )}

      {/* Individual Checks */}
      <div className="space-y-3">
        <h4 className="font-semibold text-sm text-gray-700">Individual Checks:</h4>

        {/* Objective Coverage */}
        <div className="bg-white border rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h5 className="font-medium">Learning Objective Coverage</h5>
            {getCheckStatusBadge(evaluation.checks.objectiveCoverage.status)}
          </div>
          <p className="text-sm text-gray-600 mb-2">
            {evaluation.checks.objectiveCoverage.coveredObjectives} of {evaluation.checks.objectiveCoverage.totalObjectives} objectives covered
            {evaluation.checks.objectiveCoverage.partialObjectives > 0 && ` (${evaluation.checks.objectiveCoverage.partialObjectives} partial)`}
          </p>
          {evaluation.checks.objectiveCoverage.details.length > 0 && (
            <details className="text-xs mt-2">
              <summary className="cursor-pointer text-gray-600">View Details</summary>
              <div className="mt-2 space-y-2">
                {evaluation.checks.objectiveCoverage.details.map((detail, i) => (
                  <div key={i} className="bg-gray-50 p-2 rounded">
                    <div className="font-medium">{detail.objectiveText}</div>
                    <div className="text-gray-600 mt-1">
                      Coverage: {detail.coverage} | Confidence: {detail.confidence}%
                    </div>
                    {detail.evidence && (
                      <div className="text-gray-500 italic mt-1">"{detail.evidence}"</div>
                    )}
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>

        {/* Technical Terminology */}
        <div className="bg-white border rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h5 className="font-medium">Technical Terminology</h5>
            {getCheckStatusBadge(evaluation.checks.technicalTerminology.status)}
          </div>
          <p className="text-sm text-gray-600">
            {evaluation.checks.technicalTerminology.correctTerms} of {evaluation.checks.technicalTerminology.totalTerms} terms found
          </p>
          {evaluation.checks.technicalTerminology.details.filter(d => !d.found).length > 0 && (
            <div className="mt-2 text-xs text-red-600">
              Missing: {evaluation.checks.technicalTerminology.details.filter(d => !d.found).map(d => d.term).join(', ')}
            </div>
          )}
        </div>

        {/* Code Preservation */}
        <div className="bg-white border rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h5 className="font-medium">Code Preservation</h5>
            {getCheckStatusBadge(evaluation.checks.codePreservation.status)}
          </div>
          <p className="text-sm text-gray-600">
            {evaluation.checks.codePreservation.preservedCodeBlocks} of {evaluation.checks.codePreservation.totalCodeBlocks} code blocks preserved
          </p>
        </div>

        {/* Formula Preservation */}
        <div className="bg-white border rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h5 className="font-medium">Formula Preservation</h5>
            {getCheckStatusBadge(evaluation.checks.formulaPreservation.status)}
          </div>
          <p className="text-sm text-gray-600">
            {evaluation.checks.formulaPreservation.preservedFormulas} of {evaluation.checks.formulaPreservation.totalFormulas} formulas preserved
          </p>
        </div>

        {/* Language Consistency */}
        <div className="bg-white border rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h5 className="font-medium">Language Consistency</h5>
            {getCheckStatusBadge(evaluation.checks.languageConsistency.status)}
          </div>
          <p className="text-sm text-gray-600">
            Target: {evaluation.checks.languageConsistency.targetLanguage} | 
            Detected: {evaluation.checks.languageConsistency.detectedLanguage || 'Unknown'} |
            Score: {evaluation.checks.languageConsistency.consistencyScore >= 0 ? `${evaluation.checks.languageConsistency.consistencyScore}%` : 'N/A'}
          </p>
          {evaluation.checks.languageConsistency.issues.length > 0 && (
            <div className="mt-2 text-xs text-yellow-600">
              {evaluation.checks.languageConsistency.issues.map((issue, i) => (
                <div key={i}>• {issue}</div>
              ))}
            </div>
          )}
        </div>

        {/* Structure Completeness */}
        <div className="bg-white border rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h5 className="font-medium">Structure Completeness</h5>
            {getCheckStatusBadge(evaluation.checks.structureCompleteness.status)}
          </div>
          <p className="text-sm text-gray-600">
            {evaluation.checks.structureCompleteness.presentSections.length} of {evaluation.checks.structureCompleteness.requiredSections.length} required sections present
          </p>
          {evaluation.checks.structureCompleteness.missingSections.length > 0 && (
            <div className="mt-2 text-xs text-red-600">
              Missing: {evaluation.checks.structureCompleteness.missingSections.join(', ')}
            </div>
          )}
          {evaluation.checks.structureCompleteness.emptySections.length > 0 && (
            <div className="mt-2 text-xs text-yellow-600">
              Empty: {evaluation.checks.structureCompleteness.emptySections.join(', ')}
            </div>
          )}
        </div>
      </div>

      {/* Recommendations */}
      {evaluation.recommendations.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold mb-2 flex items-center gap-2">
            <Info className="w-4 h-4" />
            Recommendations
          </h4>
          <ul className="space-y-1 text-sm">
            {evaluation.recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span className="text-gray-700">{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Warnings */}
      {evaluation.warnings.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="font-semibold mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Warnings
          </h4>
          <ul className="space-y-1 text-sm">
            {evaluation.warnings.map((warning, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-yellow-600 mt-0.5">⚠</span>
                <span className="text-gray-700">{warning}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Metadata */}
      <details className="text-xs text-gray-500">
        <summary className="cursor-pointer">Evaluation Metadata</summary>
        <div className="mt-2 bg-gray-50 p-2 rounded font-mono">
          <div>Evaluator Version: {evaluation.metadata.evaluatorVersion}</div>
          <div>Evaluation Duration: {evaluation.metadata.evaluationDuration}ms</div>
          <div>Deterministic Checks: {evaluation.metadata.deterministicChecksCompleted}</div>
          <div>Groq API Used: {evaluation.metadata.groqApiUsed ? 'Yes' : 'No'}</div>
          {evaluation.metadata.groqModel && <div>Model: {evaluation.metadata.groqModel}</div>}
        </div>
      </details>
    </div>
  );
}
