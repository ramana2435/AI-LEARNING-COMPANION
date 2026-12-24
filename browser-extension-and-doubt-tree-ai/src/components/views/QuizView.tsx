'use client';

import React, { useState, useEffect } from 'react';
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
  Lightbulb
} from 'lucide-react';
import type { Quiz, QuizQuestion } from '@/types';

export function QuizView() {
  const { currentTopic, updateTopic } = useAppStore();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showResult, setShowResult] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  useEffect(() => {
    // Reset quiz state when topic changes
    resetQuiz();
  }, [currentTopic?.id]);

  if (!currentTopic) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">No topic selected</p>
      </div>
    );
  }

  const quiz = currentTopic.quiz;
  const hasContent = currentTopic.notes.length > 0 || currentTopic.chatHistory.length > 1;

  // Generate Quiz Function
  const generateQuiz = async () => {
    if (!hasContent) {
      setGenerationError("Add some notes or have a conversation first to generate a quiz!");
      return;
    }

    setIsGenerating(true);
    setGenerationError(null);

    try {
      const questions = await generateQuestionsFromContent();
      
      const newQuiz: Quiz = {
        id: `quiz_${Date.now()}`,
        topicId: currentTopic.id,
        title: `${currentTopic.name} Quiz`,
        questions,
        createdAt: Date.now(),
      };

      updateTopic(currentTopic.id, { quiz: newQuiz });
      resetQuiz();
    } catch (error) {
      console.error('Quiz generation failed:', error);
      setGenerationError(error instanceof Error ? error.message : 'Failed to generate quiz');
    } finally {
      setIsGenerating(false);
    }
  };
  // Generate questions from content using AI
  const generateQuestionsFromContent = async (): Promise<QuizQuestion[]> => {
    const contentForQuiz = extractContentForQuiz();
    
    const prompt = `Create a comprehensive quiz based on this learning content about "${currentTopic.name}":

${contentForQuiz}

Generate exactly 10 varied questions with the following requirements:
- Mix of difficulty levels (3 easy, 4 medium, 3 hard)
- Mix of question types (6 multiple-choice, 3 true/false, 1 short-answer)
- Focus on key concepts, definitions, and practical applications
- Include clear explanations for each answer

Return ONLY a valid JSON array with this exact structure:
[
  {
    "id": "q1",
    "type": "multiple-choice",
    "question": "What is the main purpose of...",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "Option B",
    "explanation": "This is correct because...",
    "difficulty": "easy"
  }
]

For true/false questions, use "options": ["True", "False"]
For short-answer questions, omit "options" and provide the expected answer as "correctAnswer"`;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [{ role: 'user', content: prompt }],
          model: 'llama-3.1-8b-instant',
        }),
      });

      if (!response.ok) {
        throw new Error('AI service unavailable');
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;

      if (!content) {
        throw new Error('No response from AI');
      }

      // Parse AI response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error('Invalid AI response format');
      }

      const questions = JSON.parse(jsonMatch[0]);
      
      // Validate and enhance questions
      return questions.map((q: any, index: number) => ({
        id: q.id || `q${index + 1}`,
        type: q.type || 'multiple-choice',
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        difficulty: q.difficulty || 'medium',
      }));

    } catch (error) {
      console.error('AI generation failed, using fallback questions:', error);
      return generateFallbackQuestions();
    }
  };

  const extractContentForQuiz = (): string => {
    let content = '';
    
    // Add notes content
    if (currentTopic.notes.length > 0) {
      content += "\n=== NOTES ===\n";
      currentTopic.notes.forEach(note => {
        content += `\n${note.type.toUpperCase()}: ${note.title}\n${note.content}\n`;
      });
    }
    
    // Add relevant chat messages (AI responses mainly)
    const relevantMessages = currentTopic.chatHistory
      .filter(msg => msg.role === 'assistant' && msg.content.length > 50)
      .slice(0, 5); // Limit to recent important messages
    
    if (relevantMessages.length > 0) {
      content += "\n=== KEY EXPLANATIONS ===\n";
      relevantMessages.forEach(msg => {
        content += `\n${msg.content}\n`;
      });
    }
    
    return content.trim() || currentTopic.description || currentTopic.name;
  };

  const generateFallbackQuestions = (): QuizQuestion[] => {
    return [
      {
        id: 'fallback1',
        type: 'multiple-choice',
        question: `What is the main concept behind ${currentTopic.name}?`,
        options: [
          'A fundamental programming concept',
          'A mathematical theorem',
          'A scientific principle',
          'A business strategy'
        ],
        correctAnswer: 'A fundamental programming concept',
        explanation: 'This is a general question about the topic concept.',
        difficulty: 'easy'
      },
      {
        id: 'fallback2',
        type: 'true-false',
        question: `${currentTopic.name} is an important topic in computer science.`,
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Most topics in our learning system relate to important concepts.',
        difficulty: 'easy'
      }
    ];
  };
  // Quiz interaction handlers
  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleSubmitAnswer = () => {
    setAnswers(prev => ({ ...prev, [currentQuestionIndex]: selectedAnswer }));
    setShowResult(true);
    
    if (selectedAnswer === quiz!.questions[currentQuestionIndex].correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex === quiz!.questions.length - 1) {
      setQuizCompleted(true);
      // Update topic with completed quiz
      updateTopic(currentTopic.id, {
        quiz: {
          ...quiz!,
          completedAt: Date.now(),
          score: score + (selectedAnswer === quiz!.questions[currentQuestionIndex].correctAnswer ? 1 : 0)
        }
      });
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer('');
      setShowResult(false);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer('');
    setShowResult(false);
    setQuizCompleted(false);
    setScore(0);
    setAnswers({});
  };

  // No quiz exists yet
  if (!quiz || quiz.questions.length === 0) {
    return (
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-500/20 rounded-full mb-4">
            <Brain className="h-8 w-8 text-purple-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            AI Quiz Generator
          </h2>
          <p className="text-gray-400">
            Test your knowledge with AI-generated questions
          </p>
        </div>

        {/* Generation Section */}
        <div className="bg-gray-800/50 rounded-lg p-6 backdrop-blur-sm">
          {!hasContent ? (
            <div className="text-center space-y-4">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto" />
              <h3 className="text-lg font-semibold text-white">
                No Content Available
              </h3>
              <p className="text-gray-400">
                Add some notes or have a conversation about {currentTopic.name} first, 
                then I can generate personalized quiz questions for you.
              </p>
              <div className="flex items-center justify-center space-x-6 mt-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-400">
                    {currentTopic.notes.length}
                  </div>
                  <div className="text-sm text-gray-500">Notes</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-400">
                    {Math.max(0, currentTopic.chatHistory.length - 1)}
                  </div>
                  <div className="text-sm text-gray-500">Messages</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center">
                <Sparkles className="h-12 w-12 text-purple-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">
                  Ready to Generate Quiz
                </h3>
                <p className="text-gray-400">
                  I'll create personalized questions based on your {currentTopic.notes.length} notes
                  and {Math.max(0, currentTopic.chatHistory.length - 1)} conversation messages.
                </p>
              </div>

              {generationError && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                  <p className="text-red-400 text-sm">{generationError}</p>
                </div>
              )}

              <button
                onClick={generateQuiz}
                disabled={isGenerating}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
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

              <div className="grid grid-cols-3 gap-4 text-center text-sm text-gray-400">
                <div>
                  <div className="font-semibold text-white">10</div>
                  <div>Questions</div>
                </div>
                <div>
                  <div className="font-semibold text-white">Mixed</div>
                  <div>Difficulty</div>
                </div>
                <div>
                  <div className="font-semibold text-white">Smart</div>
                  <div>AI Generated</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
  const currentQuestion = quiz.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === quiz.questions.length - 1;

  // Quiz completed screen
  if (quizCompleted) {
    const finalScore = quiz.score || score;
    const percentage = Math.round((finalScore / quiz.questions.length) * 100);
    const passed = percentage >= 70;

    return (
      <div className="space-y-6">
        <div className="text-center space-y-4">
          <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${
            passed ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
          }`}>
            {passed ? <Award className="h-10 w-10" /> : <Target className="h-10 w-10" />}
          </div>
          
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Quiz Complete!</h2>
            <p className="text-gray-400">
              You scored {finalScore} out of {quiz.questions.length} questions
            </p>
            <p className={`text-2xl font-bold mt-2 ${
              passed ? 'text-green-400' : 'text-yellow-400'
            }`}>
              {percentage}%
            </p>
            <p className={`text-sm ${passed ? 'text-green-400' : 'text-yellow-400'}`}>
              {passed ? 'Excellent work!' : 'Keep practicing!'}
            </p>
          </div>
        </div>

        {/* Performance Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-800/50 rounded-lg p-4 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold text-green-400">{finalScore}</div>
            <div className="text-sm text-gray-400">Correct</div>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold text-red-400">{quiz.questions.length - finalScore}</div>
            <div className="text-sm text-gray-400">Incorrect</div>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold text-purple-400">{percentage}%</div>
            <div className="text-sm text-gray-400">Score</div>
          </div>
        </div>

        {/* Detailed Results */}
        <div className="bg-gray-800/50 rounded-lg p-6 backdrop-blur-sm">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Review Your Answers
          </h3>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {quiz.questions.map((question, index) => {
              const userAnswer = answers[index];
              const isCorrect = userAnswer === question.correctAnswer;
              
              return (
                <div key={question.id} className={`border-l-4 pl-4 ${
                  isCorrect ? 'border-green-500' : 'border-red-500'
                }`}>
                  <div className="flex items-start justify-between">
                    <p className="font-medium text-white mb-2 flex-1">
                      {index + 1}. {question.question}
                    </p>
                    <span className={`text-xs px-2 py-1 rounded ${
                      question.difficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
                      question.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {question.difficulty}
                    </span>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className={`flex items-center ${
                      isCorrect ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {isCorrect ? <CheckCircle className="h-4 w-4 mr-2" /> : <XCircle className="h-4 w-4 mr-2" />}
                      <span className="font-medium">Your answer:</span>
                      <span className="ml-1">{userAnswer || 'No answer'}</span>
                    </div>
                    
                    {!isCorrect && (
                      <div className="flex items-center text-green-400">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        <span className="font-medium">Correct answer:</span>
                        <span className="ml-1">{question.correctAnswer}</span>
                      </div>
                    )}
                    
                    {question.explanation && (
                      <div className="bg-blue-500/10 border border-blue-500/30 rounded p-3 mt-2">
                        <div className="flex items-start">
                          <Lightbulb className="h-4 w-4 text-blue-400 mr-2 mt-0.5 flex-shrink-0" />
                          <p className="text-blue-300 text-sm">{question.explanation}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-4">
          <button
            onClick={resetQuiz}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <RotateCcw className="h-5 w-5" />
            <span>Retake Quiz</span>
          </button>
          <button
            onClick={generateQuiz}
            className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <Sparkles className="h-5 w-5" />
            <span>New Quiz</span>
          </button>
        </div>
      </div>
    );
  }
  // Active quiz interface
  return (
    <div className="space-y-6">
      {/* Quiz Header & Progress */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-white">{quiz.title}</h2>
            <p className="text-sm text-gray-400">
              Question {currentQuestionIndex + 1} of {quiz.questions.length}
            </p>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-purple-400">
              {score}/{currentQuestionIndex + (showResult ? 1 : 0)}
            </div>
            <div className="text-sm text-gray-400">Score</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-700 rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-purple-600 to-purple-500 h-3 rounded-full transition-all duration-500 ease-out"
            style={{ 
              width: `${((currentQuestionIndex + (showResult ? 1 : 0)) / quiz.questions.length) * 100}%` 
            }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-gray-800/50 rounded-lg p-6 backdrop-blur-sm">
        {/* Question Header */}
        <div className="flex justify-between items-start mb-6">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
            currentQuestion.difficulty === 'easy' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
            currentQuestion.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
            'bg-red-500/20 text-red-400 border border-red-500/30'
          }`}>
            {currentQuestion.difficulty.toUpperCase()}
          </span>
          <span className="text-xs text-gray-400 uppercase tracking-wide">
            {currentQuestion.type.replace('-', ' ')}
          </span>
        </div>
        
        {/* Question */}
        <h3 className="text-xl font-semibold text-white mb-8 leading-relaxed">
          {currentQuestion.question}
        </h3>

        {/* Answer Options */}
        {(currentQuestion.type === 'multiple-choice' || currentQuestion.type === 'true-false') && (
          <div className="space-y-3">
            {currentQuestion.options?.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(option)}
                disabled={showResult}
                className={`w-full text-left p-5 rounded-lg border-2 transition-all duration-200 ${
                  showResult
                    ? option === currentQuestion.correctAnswer
                      ? 'border-green-500 bg-green-500/10 text-green-400 ring-2 ring-green-500/30'
                      : option === selectedAnswer && option !== currentQuestion.correctAnswer
                      ? 'border-red-500 bg-red-500/10 text-red-400 ring-2 ring-red-500/30'
                      : 'border-gray-600 bg-gray-800/30 text-gray-300'
                    : selectedAnswer === option
                    ? 'border-purple-500 bg-purple-500/10 text-white ring-2 ring-purple-500/30 transform scale-[1.02]'
                    : 'border-gray-600 bg-gray-800/30 text-gray-300 hover:border-gray-500 hover:bg-gray-700/30'
                }`}
              >
                <div className="flex items-center">
                  <span className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-bold mr-4 ${
                    selectedAnswer === option && !showResult ? 'border-purple-400 text-purple-400' : 'border-current'
                  }`}>
                    {currentQuestion.type === 'true-false' 
                      ? option === 'True' ? 'T' : 'F'
                      : String.fromCharCode(65 + index)
                    }
                  </span>
                  <span className="flex-1">{option}</span>
                  {showResult && option === currentQuestion.correctAnswer && (
                    <CheckCircle className="h-6 w-6 ml-auto" />
                  )}
                  {showResult && option === selectedAnswer && option !== currentQuestion.correctAnswer && (
                    <XCircle className="h-6 w-6 ml-auto" />
                  )}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Short Answer Input */}
        {currentQuestion.type === 'short-answer' && (
          <div className="space-y-4">
            <textarea
              value={selectedAnswer}
              onChange={(e) => handleAnswerSelect(e.target.value)}
              disabled={showResult}
              placeholder="Type your answer here..."
              className="w-full p-4 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all resize-none"
              rows={3}
            />
            {showResult && (
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                <p className="text-blue-300 text-sm">
                  <strong>Expected answer:</strong> {currentQuestion.correctAnswer}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Explanation */}
        {showResult && currentQuestion.explanation && (
          <div className="mt-6 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
            <div className="flex items-start">
              <Lightbulb className="h-5 w-5 text-blue-400 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-blue-400 mb-2">Explanation</h4>
                <p className="text-blue-300 text-sm leading-relaxed">{currentQuestion.explanation}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Button */}
      <div className="flex justify-center">
        {!showResult ? (
          <button
            onClick={handleSubmitAnswer}
            disabled={!selectedAnswer.trim()}
            className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-4 px-12 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:transform-none disabled:opacity-50"
          >
            Submit Answer
          </button>
        ) : (
          <button
            onClick={handleNextQuestion}
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-4 px-12 rounded-lg transition-all duration-200 transform hover:scale-105"
          >
            {isLastQuestion ? 'Complete Quiz' : 'Next Question'}
          </button>
        )}
      </div>

      {/* Quick Stats */}
      {quiz.questions.length > 5 && (
        <div className="flex justify-center space-x-8 text-sm text-gray-400">
          <div className="text-center">
            <div className="font-semibold text-white">{Math.round(((currentQuestionIndex + 1) / quiz.questions.length) * 100)}%</div>
            <div>Progress</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-white">{quiz.questions.length - currentQuestionIndex - 1}</div>
            <div>Remaining</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-white">{score > 0 ? Math.round((score / (currentQuestionIndex + (showResult ? 1 : 0))) * 100) : 0}%</div>
            <div>Accuracy</div>
          </div>
        </div>
      )}
    </div>
  );
}