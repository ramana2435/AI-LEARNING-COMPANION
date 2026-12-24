'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAppStore } from '@/store/app-store';
import { 
  Brain, 
  CheckCircle, 
  XCircle, 
  RotateCcw, 
  Award, 
  Target,
  Play,
  Sparkles,
  Clock,
  TrendingUp,
  BookOpen,
  Lightbulb,
  AlertCircle,
  Eye,
  EyeOff,
  Maximize,
  Trophy,
  Timer,
  Shield,
  Send
} from 'lucide-react';
import type { Quiz, QuizQuestion } from '@/types';

interface QuizAttempt {
  id: string;
  quizId: string;
  topicId: string;
  topicName: string;
  startTime: number;
  endTime: number;
  score: number;
  totalQuestions: number;
  percentage: number;
  timeSpent: number; // in seconds
  answers: Record<number, string>;
  violations: number; // tab switches, fullscreen exits
}

export function EnhancedQuizView() {
  const { currentTopic, updateTopic, addQuizAttempt, getQuizRankings } = useAppStore();
  
  // Quiz generation states
  const [customTopic, setCustomTopic] = useState('');
  const [customContent, setCustomContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [questionCount, setQuestionCount] = useState(10); // New: number of questions
  
  // Local quiz state (for custom quizzes without a topic)
  const [localQuiz, setLocalQuiz] = useState<Quiz | null>(null);
  
  // Quiz states
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showResult, setShowResult] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  
  // Timer states
  const [timeRemaining, setTimeRemaining] = useState(0); // in seconds
  const [quizStartTime, setQuizStartTime] = useState<number | null>(null);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Anti-cheat states
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [violations, setViolations] = useState(0);
  const [showViolationWarning, setShowViolationWarning] = useState(false);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  
  // Ranking states
  const [showRankings, setShowRankings] = useState(false);

  // Timer configuration (1 minute per question)
  const QUIZ_TIME_LIMIT = questionCount * 60; // 1 minute per question in seconds
  const MAX_VIOLATIONS = 3;

  useEffect(() => {
    // Reset quiz state when topic changes OR when localQuiz changes
    if (currentTopic?.id) {
      resetQuiz();
    }
  }, [currentTopic?.id]);

  // Timer effect
  useEffect(() => {
    if (isTimerActive && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isTimerActive, timeRemaining]);

  // Anti-cheat: Tab visibility detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isTimerActive && !quizCompleted) {
        handleViolation('tab-switch');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isTimerActive, quizCompleted]);

  // Anti-cheat: Fullscreen detection
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isNowFullscreen = !!document.fullscreenElement;
      setIsFullscreen(isNowFullscreen);
      
      if (!isNowFullscreen && isTimerActive && !quizCompleted) {
        handleViolation('fullscreen-exit');
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [isTimerActive, quizCompleted]);

  // Handle cheating violations
  const handleViolation = (type: 'tab-switch' | 'fullscreen-exit') => {
    const newViolations = violations + 1;
    setViolations(newViolations);
    
    if (type === 'tab-switch') {
      setTabSwitchCount(prev => prev + 1);
    }
    
    setShowViolationWarning(true);
    setTimeout(() => setShowViolationWarning(false), 3000);
    
    if (newViolations >= MAX_VIOLATIONS) {
      handleTimeUp(); // Auto-submit quiz
    }
  };

  // Handle time up
  const handleTimeUp = () => {
    setIsTimerActive(false);
    setQuizCompleted(true);
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    // Auto-submit current answer if any
    if (selectedAnswer && !showResult) {
      handleSubmitAnswer();
    }
    
    saveQuizAttempt();
  };

  // Format time display
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Generate quiz from custom input
  const generateCustomQuiz = async () => {
    if (!customTopic.trim() && !customContent.trim()) {
      setGenerationError('Please enter a topic name or paste some content');
      return;
    }

    setIsGenerating(true);
    setGenerationError(null);

    try {
      const questions = await generateQuestionsFromInput(
        customTopic || 'Custom Topic',
        customContent,
        questionCount
      );
      
      const newQuiz: Quiz = {
        id: `quiz_${Date.now()}`,
        topicId: currentTopic?.id || 'custom',
        title: `${customTopic || 'Custom'} Quiz`,
        questions,
        createdAt: Date.now(),
      };

      // Store in local state
      setLocalQuiz(newQuiz);

      // If we have a current topic, also update it in the store
      if (currentTopic) {
        updateTopic(currentTopic.id, { quiz: newQuiz });
      }
      
      // Start the quiz
      startQuiz(newQuiz);
      
    } catch (error) {
      console.error('Quiz generation failed:', error);
      setGenerationError(error instanceof Error ? error.message : 'Failed to generate quiz');
    } finally {
      setIsGenerating(false);
    }
  };

  // Start quiz with fullscreen and timer
  const startQuiz = async (quiz: Quiz) => {
    // Don't reset customTopic/customContent, just reset quiz progress
    setCurrentQuestionIndex(0);
    setSelectedAnswer('');
    setShowResult(false);
    setQuizCompleted(false);
    setScore(0);
    setAnswers({});
    setViolations(0);
    setTabSwitchCount(0);
    
    // Request fullscreen
    try {
      await document.documentElement.requestFullscreen();
    } catch (err) {
      console.warn('Fullscreen request failed:', err);
      // Continue anyway even if fullscreen fails
    }
    
    // Start timer
    setTimeRemaining(QUIZ_TIME_LIMIT);
    setIsTimerActive(true);
    setQuizStartTime(Date.now());
  };

  // Generate questions using AI with Groq
  const generateQuestionsFromInput = async (
    topic: string,
    content: string,
    numQuestions: number
  ): Promise<QuizQuestion[]> => {
    const prompt = `You are a quiz generator. Create exactly ${numQuestions} multiple-choice questions about "${topic}".

${content ? `Base the questions on this content:\n${content}\n\n` : ''}

Requirements:
- Generate ${numQuestions} multiple-choice questions
- Each question must have exactly 4 options
- Include a mix of difficulty: ${Math.ceil(numQuestions * 0.3)} easy, ${Math.ceil(numQuestions * 0.4)} medium, ${Math.floor(numQuestions * 0.3)} hard
- Provide clear explanations for correct answers
- Cover different aspects of the topic

IMPORTANT: Return ONLY a valid JSON array, no other text. Format:
[
  {
    "id": "q1",
    "type": "multiple-choice",
    "question": "Your question here?",
    "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
    "correctAnswer": "Option 1",
    "explanation": "Explanation why this is correct",
    "difficulty": "easy"
  }
]`;

    try {
      console.log('🎯 Generating quiz for topic:', topic);
      console.log('📊 Number of questions:', numQuestions);
      console.log('🔑 Making request to /api/chat...');
      
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: prompt }],
          model: 'llama-3.1-70b-versatile', // Use more capable model for quiz generation
          temperature: 0.7,
        }),
      });

      console.log('📡 API Response Status:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API response not OK:', response.status, errorText);
        throw new Error(`AI service unavailable: ${response.status}`);
      }

      const data = await response.json();
      console.log('📦 API Response Data:', data);
      
      const aiContent = data.choices?.[0]?.message?.content;

      if (!aiContent) {
        console.error('❌ No content in AI response:', data);
        throw new Error('No response from AI');
      }

      console.log('✅ AI Response received, length:', aiContent.length);
      console.log('📝 First 200 chars:', aiContent.substring(0, 200));

      // Try to extract JSON array from response
      let questions: QuizQuestion[];
      
      // First, try direct JSON parse
      try {
        questions = JSON.parse(aiContent);
        console.log('✅ Direct JSON parse succeeded');
      } catch (parseError) {
        console.warn('⚠️ Direct JSON parse failed, trying to extract...', parseError);
        // If that fails, try to extract JSON array from markdown or text
        const jsonMatch = aiContent.match(/\[[\s\S]*\]/);
        if (!jsonMatch) {
          console.error('❌ No JSON array found in response');
          console.error('📄 Full AI response:', aiContent);
          throw new Error('Invalid AI response format - no JSON array found');
        }
        questions = JSON.parse(jsonMatch[0]);
        console.log('✅ JSON extracted from text');
      }

      // Validate the questions
      if (!Array.isArray(questions) || questions.length === 0) {
        console.error('Questions not in array format or empty');
        throw new Error('Invalid question format');
      }

      // Ensure each question has required fields
      const validatedQuestions = questions.map((q, index) => ({
        id: q.id || `q${index + 1}`,
        type: 'multiple-choice' as const,
        question: q.question || 'Question missing',
        options: Array.isArray(q.options) && q.options.length === 4 
          ? q.options 
          : ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswer: q.correctAnswer || q.options?.[0] || 'Option A',
        explanation: q.explanation || 'Explanation not provided',
        difficulty: (q.difficulty as 'easy' | 'medium' | 'hard') || 'medium',
      }));

      console.log(`✅ Successfully generated ${validatedQuestions.length} questions`);
      return validatedQuestions;

    } catch (error) {
      console.error('❌ Quiz generation error:', error);
      console.error('📋 Error details:', {
        name: error instanceof Error ? error.name : 'Unknown',
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      
      // Show error to user
      setGenerationError(`Failed to generate AI quiz: ${error instanceof Error ? error.message : 'Unknown error'}. Using fallback questions.`);
      
      // Return meaningful fallback questions instead of generic ones
      return generateRealisticFallbackQuestions(topic, numQuestions);
    }
  };

  const generateRealisticFallbackQuestions = (topic: string, count: number = 10): QuizQuestion[] => {
    // Generate more realistic fallback questions based on topic
    const topicLower = topic.toLowerCase();
    
    let baseQuestions: QuizQuestion[] = [];
    
    if (topicLower.includes('javascript') || topicLower.includes('js')) {
      baseQuestions = [
        {
          id: 'q1',
          type: 'multiple-choice',
          question: 'What is the correct way to declare a variable in JavaScript?',
          options: ['let x = 5;', 'variable x = 5;', 'var: x = 5;', 'int x = 5;'],
          correctAnswer: 'let x = 5;',
          explanation: 'In modern JavaScript, we use let, const, or var to declare variables.',
          difficulty: 'easy'
        },
        {
          id: 'q2',
          type: 'multiple-choice',
          question: 'Which method is used to add an element to the end of an array?',
          options: ['push()', 'pop()', 'shift()', 'unshift()'],
          correctAnswer: 'push()',
          explanation: 'The push() method adds one or more elements to the end of an array.',
          difficulty: 'easy'
        },
        {
          id: 'q3',
          type: 'multiple-choice',
          question: 'What does === mean in JavaScript?',
          options: ['Strict equality', 'Loose equality', 'Assignment', 'Not equal'],
          correctAnswer: 'Strict equality',
          explanation: 'The === operator checks for strict equality (value and type must match).',
          difficulty: 'medium'
        },
        {
          id: 'q4',
          type: 'multiple-choice',
          question: 'What is a closure in JavaScript?',
          options: [
            'A function with access to its outer scope',
            'A way to close a program',
            'A data structure',
            'An error handling mechanism'
          ],
          correctAnswer: 'A function with access to its outer scope',
          explanation: 'A closure gives you access to an outer function\'s scope from an inner function.',
          difficulty: 'medium'
        },
        {
          id: 'q5',
          type: 'multiple-choice',
          question: 'What is the purpose of async/await?',
          options: [
            'Handle asynchronous operations',
            'Create animations',
            'Define classes',
            'Import modules'
          ],
          correctAnswer: 'Handle asynchronous operations',
          explanation: 'async/await provides a cleaner way to work with promises and asynchronous code.',
          difficulty: 'hard'
        }
      ];
    } else {
      // Generic programming questions for other topics
      baseQuestions = [
        {
          id: 'q1',
          type: 'multiple-choice',
          question: `What is a key concept in ${topic}?`,
          options: [
            'Understanding fundamentals',
            'Memorizing syntax',
            'Copying code',
            'Avoiding practice'
          ],
          correctAnswer: 'Understanding fundamentals',
          explanation: 'Understanding core concepts is crucial for mastering any topic.',
          difficulty: 'easy'
        },
        {
          id: 'q2',
          type: 'multiple-choice',
          question: `What is the best way to learn ${topic}?`,
          options: [
            'Practice regularly with projects',
            'Read without practicing',
            'Watch videos only',
            'Memorize definitions'
          ],
          correctAnswer: 'Practice regularly with projects',
          explanation: 'Hands-on practice is the most effective way to learn programming concepts.',
          difficulty: 'easy'
        },
        {
          id: 'q3',
          type: 'multiple-choice',
          question: `In ${topic}, what helps improve code quality?`,
          options: [
            'Following best practices',
            'Writing longer code',
            'Avoiding comments',
            'Using complex syntax'
          ],
          correctAnswer: 'Following best practices',
          explanation: 'Best practices lead to maintainable, readable, and efficient code.',
          difficulty: 'medium'
        },
        {
          id: 'q4',
          type: 'multiple-choice',
          question: `Why is ${topic} important to learn?`,
          options: [
            'Essential for modern development',
            'It\'s not important',
            'Only for experts',
            'Outdated concept'
          ],
          correctAnswer: 'Essential for modern development',
          explanation: 'This topic is fundamental to understanding modern software development.',
          difficulty: 'medium'
        },
        {
          id: 'q5',
          type: 'multiple-choice',
          question: `What advanced concept should you learn after mastering ${topic} basics?`,
          options: [
            'Advanced patterns and optimization',
            'Unrelated technologies',
            'Nothing further',
            'Easier topics'
          ],
          correctAnswer: 'Advanced patterns and optimization',
          explanation: 'After basics, focus on advanced patterns and performance optimization.',
          difficulty: 'hard'
        }
      ];
    }

    // If we need more questions than we have, repeat and modify them
    const result: QuizQuestion[] = [];
    for (let i = 0; i < count; i++) {
      const baseIndex = i % baseQuestions.length;
      const baseQuestion = baseQuestions[baseIndex];
      result.push({
        ...baseQuestion,
        id: `q${i + 1}`,
      });
    }

    return result.slice(0, count);
  };

  // Quiz interaction handlers
  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleSubmitAnswer = () => {
    const activeQuiz = localQuiz || currentTopic?.quiz;
    if (!activeQuiz) return;

    setAnswers(prev => ({ ...prev, [currentQuestionIndex]: selectedAnswer }));
    setShowResult(true);
    
    if (selectedAnswer === activeQuiz.questions[currentQuestionIndex].correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    const activeQuiz = localQuiz || currentTopic?.quiz;
    if (!activeQuiz) return;

    if (currentQuestionIndex === activeQuiz.questions.length - 1) {
      handleQuizComplete();
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer('');
      setShowResult(false);
    }
  };

  const handleQuizComplete = () => {
    setQuizCompleted(true);
    setIsTimerActive(false);
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    saveQuizAttempt();
  };

  const saveQuizAttempt = () => {
    const quiz = localQuiz || currentTopic?.quiz;
    if (!quiz || !quizStartTime) return;

    const endTime = Date.now();
    const timeSpent = Math.floor((endTime - quizStartTime) / 1000);
    const percentage = Math.round((score / quiz.questions.length) * 100);

    const attempt = {
      quizId: quiz.id,
      topicId: currentTopic?.id || 'custom',
      topicName: currentTopic?.name || customTopic || 'Custom Quiz',
      startTime: quizStartTime,
      endTime,
      score,
      totalQuestions: quiz.questions.length,
      percentage,
      timeSpent,
      answers,
      violations: violations + tabSwitchCount,
    };

    if (addQuizAttempt) {
      addQuizAttempt(attempt);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer('');
    setShowResult(false);
    setQuizCompleted(false);
    setScore(0);
    setAnswers({});
    setTimeRemaining(QUIZ_TIME_LIMIT);
    setIsTimerActive(false);
    setQuizStartTime(null);
    setViolations(0);
    setTabSwitchCount(0);
    setCustomTopic('');
    setCustomContent('');
    setGenerationError(null);
    setLocalQuiz(null);
  };

  // Get the active quiz (from local state or current topic)
  const quiz = localQuiz || currentTopic?.quiz;

  // No quiz - Show generation interface
  if (!quiz || quiz.questions.length === 0) {
    return (
      <div className="space-y-8 max-w-4xl mx-auto p-6 overflow-y-auto h-full">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-500/20 rounded-full mb-4">
            <Brain className="h-8 w-8 text-purple-400" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">
            AI Quiz Generator
          </h2>
          <p className="text-gray-400 text-lg">
            Test your knowledge with AI-generated questions
          </p>
        </div>

        {/* Custom Input Section */}
        <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 rounded-xl p-8 backdrop-blur-sm border border-gray-700">
          <div className="space-y-6">
            {/* Question Count Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Number of Questions
              </label>
              
              {/* Quick Select Buttons */}
              <div className="grid grid-cols-4 gap-3 mb-3">
                {[5, 10, 15, 20].map((count) => (
                  <button
                    key={count}
                    onClick={() => setQuestionCount(count)}
                    className={`py-3 px-4 rounded-lg font-semibold transition-all ${
                      questionCount === count
                        ? 'bg-purple-600 text-white ring-2 ring-purple-400'
                        : 'bg-gray-700/50 text-gray-300 hover:bg-gray-700 border border-gray-600'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>

              {/* Custom Number Input */}
              <div className="flex items-center space-x-3 bg-gray-700/30 rounded-lg p-3 border border-gray-600">
                <span className="text-sm text-gray-400 font-medium">Or enter custom:</span>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={questionCount}
                  onChange={(e) => {
                    const value = parseInt(e.target.value) || 10;
                    setQuestionCount(Math.min(Math.max(value, 1), 50));
                  }}
                  className="w-20 px-3 py-2 bg-gray-800 border border-purple-500/50 rounded-lg text-white text-center font-bold text-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all"
                />
                <span className="text-xs text-gray-400">
                  (1-50 questions)
                </span>
                <div className="ml-auto flex items-center space-x-2 text-sm">
                  <Clock className="h-4 w-4 text-blue-400" />
                  <span className="text-blue-400 font-semibold">
                    {questionCount} min timer
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Enter Topic Name
              </label>
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="e.g., Machine Learning, Quantum Physics, React Hooks..."
                className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Or Paste Content (Optional)
              </label>
              <textarea
                value={customContent}
                onChange={(e) => setCustomContent(e.target.value)}
                placeholder="Paste notes, article, or any content you want to generate quiz from..."
                className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all resize-none"
                rows={4}
              />
            </div>

            {generationError && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-start">
                <AlertCircle className="h-5 w-5 text-red-400 mr-3 flex-shrink-0 mt-0.5" />
                <p className="text-red-400 text-sm">{generationError}</p>
              </div>
            )}

            <button
              onClick={generateCustomQuiz}
              disabled={isGenerating || (!customTopic.trim() && !customContent.trim())}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-lg transition-all duration-200 flex items-center justify-center space-x-3 transform hover:scale-[1.02] disabled:transform-none shadow-lg"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                  <span>Generating Quiz...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  <span>Generate AI Quiz</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const timePercentage = (timeRemaining / QUIZ_TIME_LIMIT) * 100;
  const isTimeRunningOut = timeRemaining < 60;

  // Quiz completed - Show results
  if (quizCompleted) {
    const percentage = Math.round((score / quiz.questions.length) * 100);
    const passed = percentage >= 60;
    const timeSpent = quizStartTime ? Math.floor((Date.now() - quizStartTime) / 1000) : 0;

    return (
      <div className="space-y-6 max-w-4xl mx-auto p-6">
        {/* Results Header */}
        <div className="text-center space-y-4">
          <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mx-auto ${
            passed ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'
          }`}>
            {passed ? <Trophy className="h-12 w-12" /> : <Target className="h-12 w-12" />}
          </div>
          
          <h2 className="text-4xl font-bold text-white">
            {passed ? 'Great Job!' : 'Keep Practicing!'}
          </h2>
          <p className="text-xl text-gray-400">
            You scored {score} out of {quiz.questions.length}
          </p>
        </div>

        {/* Score Cards */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-green-500/20 to-green-600/10 rounded-xl p-6 text-center border border-green-500/30">
            <div className="text-4xl font-bold text-green-400">{percentage}%</div>
            <div className="text-sm text-gray-300 mt-1">Score</div>
          </div>
          <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 rounded-xl p-6 text-center border border-blue-500/30">
            <div className="text-4xl font-bold text-blue-400">
              {Math.floor(timeSpent / 60)}:{(timeSpent % 60).toString().padStart(2, '0')}
            </div>
            <div className="text-sm text-gray-300 mt-1">Time Spent</div>
          </div>
          <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/10 rounded-xl p-6 text-center border border-purple-500/30">
            <div className="text-4xl font-bold text-purple-400">{violations + tabSwitchCount}</div>
            <div className="text-sm text-gray-300 mt-1">Violations</div>
          </div>
        </div>

        {/* Violation Warning */}
        {(violations + tabSwitchCount) > 0 && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-yellow-400 mr-3 mt-0.5" />
              <div>
                <p className="text-yellow-400 font-semibold">Integrity Notice</p>
                <p className="text-yellow-300 text-sm mt-1">
                  {violations + tabSwitchCount} violation(s) detected during the quiz.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={resetQuiz}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-4 px-6 rounded-lg transition-all flex items-center justify-center space-x-2"
          >
            <RotateCcw className="h-5 w-5" />
            <span>Retake Quiz</span>
          </button>
          <button
            onClick={() => setShowRankings(true)}
            className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-4 px-6 rounded-lg transition-all flex items-center justify-center space-x-2"
          >
            <Trophy className="h-5 w-5" />
            <span>View Rankings</span>
          </button>
        </div>
      </div>
    );
  }

  // Active quiz - Show all questions at once
  return (
    <div className="flex flex-col h-full max-h-screen overflow-hidden">
      <div className="space-y-6 max-w-5xl mx-auto p-6 flex-1 overflow-y-auto pb-32">
      {/* Timer & Header */}
      <div className="bg-gray-800/50 rounded-lg p-4 backdrop-blur-sm border border-gray-700 sticky top-0 z-10">
        <div className="flex justify-between items-center mb-3">
          <div>
            <h2 className="text-2xl font-bold text-white">{quiz.title}</h2>
            <p className="text-sm text-gray-400">{quiz.questions.length} Questions</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 ${isTimeRunningOut ? 'text-red-400 animate-pulse' : 'text-white'}`}>
              <Clock className="h-6 w-6" />
              <span className="text-3xl font-mono font-bold">
                {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
              </span>
            </div>
            {isFullscreen && (
              <span className="text-xs bg-green-500/20 text-green-400 px-3 py-1 rounded-full border border-green-500/30">
                <Shield className="h-3 w-3 inline mr-1" />
                Secured
              </span>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all ${isTimeRunningOut ? 'bg-red-500' : 'bg-gradient-to-r from-green-500 to-blue-500'}`}
            style={{ width: `${timePercentage}%` }}
          />
        </div>
      </div>

      {/* Violation Warning */}
      {showViolationWarning && (
        <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 animate-pulse">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-red-400 mr-3 mt-0.5" />
            <div>
              <p className="text-red-400 font-semibold">Violation Detected!</p>
              <p className="text-red-300 text-sm">
                {violations + tabSwitchCount >= MAX_VIOLATIONS 
                  ? 'Maximum violations reached - quiz will auto-submit!'
                  : `${MAX_VIOLATIONS - violations - tabSwitchCount} warnings remaining.`
                }
              </p>
            </div>
          </div>
        </div>
      )}

      {/* All Questions */}
      <div className="space-y-6">
        {quiz.questions.map((question, index) => (
          <div key={question.id} className="bg-gray-800/80 rounded-xl p-6 border border-gray-700">
            {/* Question Header */}
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-3">
                <span className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-500/20 text-purple-400 font-bold">
                  {index + 1}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  question.difficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
                  question.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {question.difficulty}
                </span>
              </div>
              <span className="text-xs text-gray-400 uppercase">Multiple Choice</span>
            </div>

            {/* Question Text */}
            <h3 className="text-xl font-semibold text-white mb-6">{question.question}</h3>

            {/* Answer Options */}
            <div className="space-y-3">
              {question.options?.map((option, optionIndex) => (
                <button
                  key={optionIndex}
                  onClick={() => setAnswers(prev => ({ ...prev, [index]: option }))}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    answers[index] === option
                      ? 'border-purple-500 bg-purple-500/10 text-white ring-2 ring-purple-500/30'
                      : 'border-gray-600 bg-gray-700/30 text-gray-300 hover:border-gray-500 hover:bg-gray-700/50'
                  }`}
                >
                  <div className="flex items-center">
                    <span className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold mr-4 ${
                      answers[index] === option ? 'border-purple-400 bg-purple-500/20' : 'border-current'
                    }`}>
                      {String.fromCharCode(65 + optionIndex)}
                    </span>
                    <span className="flex-1">{option}</span>
                    {answers[index] === option && (
                      <CheckCircle className="h-5 w-5 text-purple-400 ml-2" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Submit Button */}
      <div className="sticky bottom-0 bg-gray-900/95 backdrop-blur-sm border-t border-gray-700 p-6 -mx-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="text-sm text-gray-400">
            <span className="font-semibold text-white">{Object.keys(answers).length}</span> of {quiz.questions.length} questions answered
          </div>
          <button
            onClick={() => {
              setQuizCompleted(true);
              setIsTimerActive(false);
              if (timerRef.current) clearInterval(timerRef.current);
              
              // Calculate score
              let finalScore = 0;
              quiz.questions.forEach((q, index) => {
                if (answers[index] === q.correctAnswer) finalScore++;
              });
              setScore(finalScore);
              saveQuizAttempt();
            }}
            disabled={Object.keys(answers).length !== quiz.questions.length}
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-bold text-lg py-4 px-12 rounded-lg transition-all flex items-center space-x-3 shadow-lg disabled:opacity-50"
          >
            <Send className="h-6 w-6" />
            <span>Submit Quiz</span>
          </button>
        </div>
      </div>
      </div>
    </div>
  );

  // Rankings Modal
  if (showRankings) {
    const rankings = getQuizRankings?.() || [];
    
    return (
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border-2 border-yellow-500/30 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
          {/* Header */}
          <div className="bg-gradient-to-r from-yellow-600 to-orange-600 p-8 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-white/20 p-4 rounded-full">
                  <Trophy className="h-10 w-10 text-white" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-white">Quiz Rankings</h2>
                  <p className="text-yellow-100">All-time leaderboard</p>
                </div>
              </div>
              <button
                onClick={() => setShowRankings(false)}
                className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
              >
                <XCircle className="h-8 w-8" />
              </button>
            </div>
          </div>

          {/* Rankings Content */}
          <div className="p-8">
            {rankings.length === 0 ? (
              <div className="text-center py-12">
                <Trophy className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No quiz attempts yet</p>
                <p className="text-gray-500 text-sm mt-2">Complete quizzes to see your rankings here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {rankings.map((attempt, index) => {
                  const rankColor = 
                    index === 0 ? 'from-yellow-500/20 to-yellow-600/10 border-yellow-500/50' :
                    index === 1 ? 'from-gray-400/20 to-gray-500/10 border-gray-400/50' :
                    index === 2 ? 'from-orange-700/20 to-orange-800/10 border-orange-700/50' :
                    'from-gray-700/20 to-gray-800/10 border-gray-600/30';
                  
                  const rankIcon = 
                    index === 0 ? '🥇' :
                    index === 1 ? '🥈' :
                    index === 2 ? '🥉' :
                    `#${index + 1}`;

                  return (
                    <div
                      key={index}
                      className={`bg-gradient-to-r ${rankColor} border-2 rounded-xl p-6 transition-all hover:scale-[1.02]`}
                    >
                      <div className="flex items-center justify-between">
                        {/* Rank */}
                        <div className="flex items-center space-x-4">
                          <div className="text-4xl font-bold w-16 text-center">
                            {rankIcon}
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-white">{attempt.topicName}</h3>
                            <p className="text-sm text-gray-400">
                              {new Date(attempt.timestamp).toLocaleDateString()} at{' '}
                              {new Date(attempt.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>

                        {/* Stats */}
                        <div className="flex items-center space-x-6">
                          <div className="text-center">
                            <div className={`text-3xl font-bold ${
                              attempt.percentage >= 90 ? 'text-green-400' :
                              attempt.percentage >= 70 ? 'text-blue-400' :
                              attempt.percentage >= 50 ? 'text-yellow-400' :
                              'text-red-400'
                            }`}>
                              {attempt.percentage}%
                            </div>
                            <div className="text-xs text-gray-400">Score</div>
                          </div>
                          <div className="text-center">
                            <div className="text-xl font-bold text-blue-400">
                              {Math.floor(attempt.timeSpent / 60)}:{(attempt.timeSpent % 60).toString().padStart(2, '0')}
                            </div>
                            <div className="text-xs text-gray-400">Time</div>
                          </div>
                          <div className="text-center">
                            <div className={`text-xl font-bold ${
                              attempt.violations === 0 ? 'text-green-400' : 
                              attempt.violations <= 2 ? 'text-yellow-400' : 
                              'text-red-400'
                            }`}>
                              {attempt.violations}
                            </div>
                            <div className="text-xs text-gray-400">Violations</div>
                          </div>
                          {attempt.violations === 0 && (
                            <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold border border-green-500/30 flex items-center space-x-1">
                              <Shield className="h-3 w-3" />
                              <span>Clean</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Stats Summary */}
            {rankings.length > 0 && (
              <div className="mt-8 grid grid-cols-3 gap-4">
                <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-6 text-center">
                  <div className="text-3xl font-bold text-purple-400">{rankings.length}</div>
                  <div className="text-sm text-gray-300 mt-1">Total Attempts</div>
                </div>
                <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6 text-center">
                  <div className="text-3xl font-bold text-green-400">
                    {Math.round(rankings.reduce((sum, r) => sum + r.percentage, 0) / rankings.length)}%
                  </div>
                  <div className="text-sm text-gray-300 mt-1">Average Score</div>
                </div>
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-6 text-center">
                  <div className="text-3xl font-bold text-blue-400">
                    {rankings.length > 0 ? Math.max(...rankings.map(r => r.percentage)) : 0}%
                  </div>
                  <div className="text-sm text-gray-300 mt-1">Best Score</div>
                </div>
              </div>
            )}

            {/* Close Button */}
            <div className="mt-6 text-center">
              <button
                onClick={() => setShowRankings(false)}
                className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-105"
              >
                Close Rankings
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
