'use client';

import React, { useState, useEffect } from 'react';
import { 
  Languages, BookOpen, Send, Sparkles, Settings, 
  Download, Copy, Check, AlertCircle, Loader, 
  GraduationCap, Globe, FileText, Star
} from 'lucide-react';
import { terminologyManager } from '@/lib/terminology-manager';

interface GenerationSettings {
  targetLanguage: string;
  learnerLevel: 'beginner' | 'intermediate' | 'advanced';
  contentType: 'general' | 'technical' | 'educational';
  includeExamples: boolean;
  includeVisualAids: boolean;
  preserveTerms: string[];
  curriculum: {
    subject: string;
    gradeLevel: string;
    standards: string;
  } | null;
}

interface GeneratedContent {
  original: string;
  translated: string;
  explanation?: any;
  qualityMetrics?: any;
  timestamp: number;
}

const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', flag: '🇮🇳' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
];

const SUBJECTS = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Engineering',
  'General'
];

const GRADE_LEVELS = [
  'Elementary',
  'Middle School',
  'High School',
  'Undergraduate',
  'Graduate',
  'Professional'
];

export default function MultilingualContentView() {
  const [mode, setMode] = useState<'translate' | 'explain'>('translate');
  const [inputContent, setInputContent] = useState('');
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [settings, setSettings] = useState<GenerationSettings>({
    targetLanguage: 'es',
    learnerLevel: 'intermediate',
    contentType: 'educational',
    includeExamples: true,
    includeVisualAids: true,
    preserveTerms: [],
    curriculum: {
      subject: 'Computer Science',
      gradeLevel: 'High School',
      standards: 'NGSS'
    }
  });

  // Auto-detect and suggest terms to preserve
  useEffect(() => {
    if (inputContent) {
      const detectedTerms = terminologyManager.getPreservationListForContent(inputContent);
      setSettings(prev => ({ ...prev, preserveTerms: detectedTerms }));
    }
  }, [inputContent]);

  const handleGenerate = async () => {
    if (!inputContent.trim()) {
      setError('Please enter content to process');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      if (mode === 'translate') {
        // Translation mode
        const response = await fetch('/api/multilingual/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content: inputContent,
            targetLanguage: settings.targetLanguage,
            sourceLanguage: 'en',
            contentType: settings.contentType,
            preserveTerms: settings.preserveTerms,
            learnerLevel: settings.learnerLevel,
            curriculum: settings.curriculum
          })
        });

        const data = await response.json();

        if (data.success) {
          setGeneratedContent({
            original: inputContent,
            translated: data.translatedContent,
            qualityMetrics: data.qualityMetrics,
            timestamp: Date.now()
          });

          // Save to review queue
          saveToReviewQueue(data);
        } else {
          setError(data.error || 'Translation failed');
        }
      } else {
        // Explanation mode
        const response = await fetch('/api/multilingual/explain', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            concept: inputContent,
            language: settings.targetLanguage,
            learnerLevel: settings.learnerLevel,
            includeExamples: settings.includeExamples,
            includeVisualAids: settings.includeVisualAids,
            curriculum: settings.curriculum
          })
        });

        const data = await response.json();

        if (data.success) {
          setGeneratedContent({
            original: inputContent,
            translated: data.explanation.raw,
            explanation: data.explanation,
            timestamp: Date.now()
          });
        } else {
          setError(data.error || 'Explanation generation failed');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  const saveToReviewQueue = (translationData: any) => {
    try {
      const reviews = JSON.parse(localStorage.getItem('doubttree-translation-reviews') || '[]');
      
      const newReview = {
        id: `review-${Date.now()}`,
        concept: inputContent.substring(0, 50),
        sourceLanguage: 'en',
        targetLanguage: settings.targetLanguage,
        originalContent: inputContent,
        translatedContent: translationData.translatedContent,
        status: 'pending',
        qualityMetrics: translationData.qualityMetrics,
        submittedBy: 'AI System',
        submittedAt: Date.now(),
        learnerLevel: settings.learnerLevel,
        subject: settings.curriculum?.subject || 'General'
      };

      reviews.push(newReview);
      localStorage.setItem('doubttree-translation-reviews', JSON.stringify(reviews));
    } catch (error) {
      console.error('Failed to save to review queue:', error);
    }
  };

  const handleCopy = () => {
    if (generatedContent) {
      navigator.clipboard.writeText(generatedContent.translated);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!generatedContent) return;

    const content = `# Multilingual Educational Content\n\n` +
      `**Generated**: ${new Date(generatedContent.timestamp).toLocaleString()}\n` +
      `**Mode**: ${mode}\n` +
      `**Language**: ${settings.targetLanguage}\n` +
      `**Level**: ${settings.learnerLevel}\n\n` +
      `## Original Content\n\n${generatedContent.original}\n\n` +
      `## Generated Content\n\n${generatedContent.translated}\n\n` +
      (generatedContent.qualityMetrics ? 
        `## Quality Metrics\n\n` +
        `- Overall: ${(generatedContent.qualityMetrics.overall * 100).toFixed(0)}%\n` +
        `- Term Preservation: ${(generatedContent.qualityMetrics.termPreservation * 100).toFixed(0)}%\n` +
        `- Fluency: ${(generatedContent.qualityMetrics.fluency * 100).toFixed(0)}%\n` +
        `- Adequacy: ${(generatedContent.qualityMetrics.adequacy * 100).toFixed(0)}%\n` +
        `- Readability: ${(generatedContent.qualityMetrics.readability * 100).toFixed(0)}%\n`
        : '');

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `multilingual-content-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Sparkles className="w-8 h-8" />
              AI Multilingual Content Generator
            </h1>
            <p className="text-indigo-100 mt-2">
              Generate educational content in multiple languages with AI-powered translation and explanations
            </p>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-3 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg transition-colors"
          >
            <Settings className="w-6 h-6" />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => setMode('translate')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              mode === 'translate'
                ? 'bg-white text-indigo-600'
                : 'bg-white bg-opacity-20 hover:bg-opacity-30'
            }`}
          >
            <Languages className="w-4 h-4 inline mr-2" />
            Translation
          </button>
          <button
            onClick={() => setMode('explain')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              mode === 'explain'
                ? 'bg-white text-indigo-600'
                : 'bg-white bg-opacity-20 hover:bg-opacity-30'
            }`}
          >
            <BookOpen className="w-4 h-4 inline mr-2" />
            Explanation
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-white border-b shadow-sm p-6">
          <h3 className="font-semibold text-lg mb-4">Generation Settings</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Language Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Globe className="w-4 h-4 inline mr-1" />
                Target Language
              </label>
              <select
                value={settings.targetLanguage}
                onChange={(e) => setSettings({ ...settings, targetLanguage: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {SUPPORTED_LANGUAGES.map(lang => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Learner Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <GraduationCap className="w-4 h-4 inline mr-1" />
                Learner Level
              </label>
              <select
                value={settings.learnerLevel}
                onChange={(e) => setSettings({ ...settings, learnerLevel: e.target.value as any })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            {/* Content Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="w-4 h-4 inline mr-1" />
                Content Type
              </label>
              <select
                value={settings.contentType}
                onChange={(e) => setSettings({ ...settings, contentType: e.target.value as any })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="general">General</option>
                <option value="technical">Technical</option>
                <option value="educational">Educational</option>
              </select>
            </div>
          </div>

          {/* Curriculum Settings */}
          {settings.curriculum && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <select
                  value={settings.curriculum.subject}
                  onChange={(e) => setSettings({
                    ...settings,
                    curriculum: { ...settings.curriculum!, subject: e.target.value }
                  })}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {SUBJECTS.map(subject => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Grade Level</label>
                <select
                  value={settings.curriculum.gradeLevel}
                  onChange={(e) => setSettings({
                    ...settings,
                    curriculum: { ...settings.curriculum!, gradeLevel: e.target.value }
                  })}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {GRADE_LEVELS.map(grade => (
                    <option key={grade} value={grade}>{grade}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Standards</label>
                <input
                  type="text"
                  value={settings.curriculum.standards}
                  onChange={(e) => setSettings({
                    ...settings,
                    curriculum: { ...settings.curriculum!, standards: e.target.value }
                  })}
                  placeholder="e.g., NGSS, Common Core"
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          )}

          {/* Options */}
          <div className="mt-4 flex flex-wrap gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.includeExamples}
                onChange={(e) => setSettings({ ...settings, includeExamples: e.target.checked })}
                className="rounded"
              />
              <span className="text-sm">Include Examples</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.includeVisualAids}
                onChange={(e) => setSettings({ ...settings, includeVisualAids: e.target.checked })}
                className="rounded"
              />
              <span className="text-sm">Include Visual Aids</span>
            </label>
          </div>

          {/* Preserved Terms */}
          {settings.preserveTerms.length > 0 && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Star className="w-4 h-4 inline mr-1" />
                Technical Terms to Preserve ({settings.preserveTerms.length})
              </label>
              <div className="flex flex-wrap gap-2">
                {settings.preserveTerms.map(term => (
                  <span key={term} className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">
                    {term}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Panel */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-lg font-semibold mb-4">
                {mode === 'translate' ? 'Content to Translate' : 'Concept to Explain'}
              </h2>
              <textarea
                value={inputContent}
                onChange={(e) => setInputContent(e.target.value)}
                placeholder={mode === 'translate' 
                  ? 'Enter educational content to translate...'
                  : 'Enter a concept to explain (e.g., "Merge Sort", "Photosynthesis")...'
                }
                className="w-full h-64 border rounded-lg p-4 focus:ring-2 focus:ring-indigo-500 outline-none resize-none font-mono text-sm"
              />

              <button
                onClick={handleGenerate}
                disabled={isGenerating || !inputContent.trim()}
                className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                {isGenerating ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Generate {mode === 'translate' ? 'Translation' : 'Explanation'}
                  </>
                )}
              </button>

              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-red-700">{error}</span>
                </div>
              )}
            </div>

            {/* Output Panel */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Generated Content</h2>
                {generatedContent && (
                  <div className="flex gap-2">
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
                      title="Download as file"
                    >
                      <Download className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                )}
              </div>

              {generatedContent ? (
                <div className="space-y-4">
                  <div className="h-64 border rounded-lg p-4 overflow-auto bg-gray-50 font-mono text-sm whitespace-pre-wrap">
                    {generatedContent.translated}
                  </div>

                  {/* Quality Metrics */}
                  {generatedContent.qualityMetrics && (
                    <div>
                      <h3 className="text-sm font-semibold mb-2">Quality Metrics</h3>
                      <div className="grid grid-cols-5 gap-2">
                        {Object.entries(generatedContent.qualityMetrics).map(([key, value]: [string, any]) => (
                          <div key={key} className="text-center p-2 bg-gray-50 rounded">
                            <div className={`text-lg font-bold ${
                              value >= 0.8 ? 'text-green-600' : 
                              value >= 0.6 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {(value * 100).toFixed(0)}%
                            </div>
                            <div className="text-xs text-gray-600 capitalize">
                              {key.replace(/([A-Z])/g, ' $1').trim()}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="text-xs text-gray-500">
                    Generated {new Date(generatedContent.timestamp).toLocaleString()}
                  </div>
                </div>
              ) : (
                <div className="h-64 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                  <div className="text-center text-gray-400">
                    <Sparkles className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Generated content will appear here</p>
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
