'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/store/app-store';
import { 
  BarChart3, 
  Target, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp, 
  TrendingDown, 
  BookOpen, 
  Brain, 
  Calendar,
  Star,
  Trophy,
  Lightbulb,
  Play,
  Check
} from 'lucide-react';

export function PersonalizedDashboardView() {
  const { 
    learningProfile,
    learningBehavior,
    currentStudyPlan,
    personalizedInsights,
    learningResources,
    academicPerformance,
    topics,
    quizAttempts,
    studySessions,
    getQuizRankings,
    getTotalStudyTime,
    analyzeLearningBehavior,
    generatePersonalizedStudyPlan,
    generatePersonalizedInsights,
    generateLearningResources,
    markStudyTaskCompleted,
    acknowledgeInsight
  } = useAppStore();

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const initializeDashboard = async () => {
      if (learningProfile && !learningBehavior) {
        setIsLoading(true);
        try {
          await analyzeLearningBehavior();
          await generatePersonalizedStudyPlan();
          await generatePersonalizedInsights();
          if (learningProfile.weakSubjects.length > 0) {
            await generateLearningResources(learningProfile.weakSubjects);
          }
        } catch (error) {
          console.error('Failed to initialize dashboard:', error);
        }
        setIsLoading(false);
      }
    };

    initializeDashboard();
  }, [learningProfile]);

  if (!learningProfile) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-6">
            <Target className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Create Your Learning Profile First</h2>
          <p className="text-gray-600 mb-6">
            Set up your personalized learning profile to access the personalized dashboard with study plans, insights, and recommendations.
          </p>
          <button
            onClick={() => window.location.href = '#learning-profile'}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create Learning Profile
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-800">Analyzing Your Learning Data...</h2>
          <p className="text-gray-600">Generating personalized insights and study plans</p>
        </div>
      </div>
    );
  }

  // Calculate academic performance statistics
  const avgPerformance = academicPerformance.length > 0
    ? Math.round(academicPerformance.reduce((sum, perf) => sum + perf.percentage, 0) / academicPerformance.length)
    : 0;

  const strongSubjects = academicPerformance
    .filter(perf => perf.percentage >= 80)
    .map(perf => perf.subject);

  const weakSubjects = academicPerformance
    .filter(perf => perf.percentage < 60)
    .map(perf => perf.subject);

  // Calculate quiz performance statistics
  const totalQuizAttempts = quizAttempts?.length || 0;
  const avgQuizScore = totalQuizAttempts > 0
    ? Math.round(quizAttempts.reduce((sum, attempt) => sum + attempt.percentage, 0) / totalQuizAttempts)
    : 0;
  const bestQuizScore = totalQuizAttempts > 0
    ? Math.max(...quizAttempts.map(a => a.percentage))
    : 0;
  const recentQuizzes = quizAttempts?.slice(-5).reverse() || [];
  
  // Calculate study time statistics
  const totalStudyTimeSeconds = getTotalStudyTime?.() || 0;
  const totalStudyHours = Math.floor(totalStudyTimeSeconds / 3600);
  const totalStudyMinutes = Math.floor((totalStudyTimeSeconds % 3600) / 60);
  const avgSessionLength = studySessions?.length > 0
    ? Math.round(studySessions.reduce((sum, s) => sum + s.duration, 0) / studySessions.length / 60)
    : 0;
  
  // Get quiz rankings
  const rankings = getQuizRankings?.() || [];

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Personalized Learning Dashboard</h1>
          <p className="text-gray-600">Track your progress and get AI-powered insights</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Level: {learningProfile.academicLevel.toUpperCase()}</p>
          <p className="text-sm text-gray-500">Goal: {learningProfile.careerGoal}</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-100 rounded-lg">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Topics Learned</p>
              <p className="text-2xl font-bold text-gray-800">{learningBehavior?.topicsCreated || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Doubts Solved</p>
              <p className="text-2xl font-bold text-gray-800">{learningBehavior?.doubtsSolved || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Quiz Average</p>
              <p className="text-2xl font-bold text-gray-800">{avgQuizScore}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-orange-100 rounded-lg">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Study Time</p>
              <p className="text-2xl font-bold text-gray-800">
                {totalStudyHours > 0 ? `${totalStudyHours}h ${totalStudyMinutes}m` : `${totalStudyMinutes}m`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quiz Performance Section */}
      {totalQuizAttempts > 0 && (
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <Trophy className="w-6 h-6 text-purple-600" />
              <h2 className="text-xl font-semibold text-gray-800">Quiz Performance Analytics</h2>
            </div>
          </div>

          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <p className="text-sm text-gray-600 mb-1">Total Quizzes</p>
              <p className="text-3xl font-bold text-purple-600">{totalQuizAttempts}</p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <p className="text-sm text-gray-600 mb-1">Average Score</p>
              <p className="text-3xl font-bold text-blue-600">{avgQuizScore}%</p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <p className="text-sm text-gray-600 mb-1">Best Score</p>
              <p className="text-3xl font-bold text-green-600">{bestQuizScore}%</p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <p className="text-sm text-gray-600 mb-1">Clean Quizzes</p>
              <p className="text-3xl font-bold text-emerald-600">
                {quizAttempts.filter(a => a.violations === 0).length}
              </p>
            </div>
          </div>

          {/* Recent Quiz Attempts */}
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Quiz Attempts</h3>
            <div className="space-y-3">
              {recentQuizzes.map((quiz, index) => (
                <div key={quiz.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${
                      quiz.percentage >= 90 ? 'bg-green-100 text-green-700' :
                      quiz.percentage >= 70 ? 'bg-blue-100 text-blue-700' :
                      quiz.percentage >= 50 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {quiz.percentage}%
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{quiz.topicName}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(quiz.endTime).toLocaleDateString()} • 
                        {' '}{Math.floor(quiz.timeSpent / 60)}:{(quiz.timeSpent % 60).toString().padStart(2, '0')} min
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">{quiz.score}/{quiz.totalQuestions}</span>
                    {quiz.violations === 0 && (
                      <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-semibold">
                        Clean
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Study Time Analytics Section */}
      {totalStudyTimeSeconds > 0 && (
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <Clock className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-800">Study Time Analytics</h2>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <p className="text-sm text-gray-600 mb-1">Total Study Time</p>
              <p className="text-3xl font-bold text-blue-600">
                {totalStudyHours}h {totalStudyMinutes}m
              </p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <p className="text-sm text-gray-600 mb-1">Study Sessions</p>
              <p className="text-3xl font-bold text-cyan-600">{studySessions?.length || 0}</p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <p className="text-sm text-gray-600 mb-1">Avg Session</p>
              <p className="text-3xl font-bold text-teal-600">{avgSessionLength} min</p>
            </div>
          </div>

          {/* Study Time by Topic */}
          {topics.length > 0 && (
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Study Time by Topic</h3>
              <div className="space-y-3">
                {topics.slice(0, 5).map((topic) => {
                  const topicSessions = studySessions?.filter(s => s.topicId === topic.id) || [];
                  const topicTime = topicSessions.reduce((sum, s) => sum + s.duration, 0);
                  const topicHours = Math.floor(topicTime / 3600);
                  const topicMinutes = Math.floor((topicTime % 3600) / 60);
                  
                  if (topicTime === 0) return null;
                  
                  return (
                    <div key={topic.id} className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{topic.name}</p>
                        <p className="text-sm text-gray-500">{topicSessions.length} sessions</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${Math.min((topicTime / totalStudyTimeSeconds) * 100, 100)}%` }}
                          ></div>
                        </div>
                        <span className="font-semibold text-blue-600 w-20 text-right">
                          {topicHours > 0 ? `${topicHours}h ${topicMinutes}m` : `${topicMinutes}m`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Study Plan */}
          {currentStudyPlan && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <Calendar className="w-6 h-6 text-blue-600" />
                  <h2 className="text-xl font-semibold">Today's Study Plan</h2>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">
                    {currentStudyPlan.completedTasks}/{currentStudyPlan.totalTasks} completed
                  </span>
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${currentStudyPlan.completionPercentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {currentStudyPlan.tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-center justify-between p-4 border rounded-lg ${
                      task.completed ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => markStudyTaskCompleted(task.id)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          task.completed
                            ? 'bg-green-600 border-green-600 text-white'
                            : 'border-gray-300 hover:border-blue-600'
                        }`}
                      >
                        {task.completed && <Check className="w-4 h-4" />}
                      </button>
                      <div>
                        <p className={`font-medium ${task.completed ? 'text-green-800' : 'text-gray-800'}`}>
                          {task.topic}
                        </p>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span>{task.subject}</span>
                          <span>{task.duration} min</span>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            task.priority === 'high' ? 'bg-red-100 text-red-800' :
                            task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {task.priority} priority
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-3 py-1 rounded-full text-xs ${
                        task.taskType === 'study' ? 'bg-blue-100 text-blue-800' :
                        task.taskType === 'revision' ? 'bg-purple-100 text-purple-800' :
                        task.taskType === 'quiz' ? 'bg-orange-100 text-orange-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {task.taskType}
                      </span>
                      {!task.completed && (
                        <button className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg">
                          <Play className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Academic Performance */}
          {academicPerformance.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center space-x-3">
                <BarChart3 className="w-6 h-6 text-purple-600" />
                <span>Academic Performance</span>
              </h2>

              <div className="grid md:grid-cols-3 gap-6 mb-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{avgPerformance}%</p>
                  <p className="text-sm text-gray-600">Overall Average</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{strongSubjects.length}</p>
                  <p className="text-sm text-gray-600">Strong Subjects</p>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <p className="text-2xl font-bold text-red-600">{weakSubjects.length}</p>
                  <p className="text-sm text-gray-600">Need Improvement</p>
                </div>
              </div>

              <div className="space-y-3">
                {academicPerformance.slice(0, 5).map((perf) => (
                  <div key={perf.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="font-medium text-gray-800">{perf.subject}</span>
                      <span className="text-sm text-gray-600">{perf.marksObtained}/{perf.totalMarks}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            perf.percentage >= 80 ? 'bg-green-600' :
                            perf.percentage >= 60 ? 'bg-yellow-600' : 'bg-red-600'
                          }`}
                          style={{ width: `${perf.percentage}%` }}
                        ></div>
                      </div>
                      <span className={`font-medium ${
                        perf.percentage >= 80 ? 'text-green-600' :
                        perf.percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {perf.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Strong & Weak Areas */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-6">Performance Areas</h2>
            
            <div className="space-y-4">
              <div>
                <div className="flex items-center space-x-2 mb-3">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  <h3 className="font-semibold text-green-700">Strong Areas</h3>
                </div>
                <div className="space-y-2">
                  {(learningBehavior?.strongTopics || learningProfile.strongSubjects).slice(0, 3).map((topic, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <Star className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-gray-700">{topic}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center space-x-2 mb-3">
                  <TrendingDown className="w-5 h-5 text-red-600" />
                  <h3 className="font-semibold text-red-700">Areas for Improvement</h3>
                </div>
                <div className="space-y-2">
                  {(learningBehavior?.weakTopics || learningProfile.weakSubjects).slice(0, 3).map((topic, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <Target className="w-4 h-4 text-red-600" />
                      <span className="text-sm text-gray-700">{topic}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* AI Insights */}
          {personalizedInsights.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center space-x-3 mb-6">
                <Brain className="w-6 h-6 text-purple-600" />
                <h2 className="text-xl font-semibold">AI Learning Insights</h2>
              </div>

              <div className="space-y-4">
                {personalizedInsights.slice(0, 3).map((insight) => (
                  <div
                    key={insight.id}
                    className={`p-4 rounded-lg border-l-4 ${
                      insight.type === 'strength' ? 'bg-green-50 border-green-600' :
                      insight.type === 'weakness' ? 'bg-red-50 border-red-600' :
                      insight.type === 'opportunity' ? 'bg-blue-50 border-blue-600' :
                      insight.type === 'achievement' ? 'bg-purple-50 border-purple-600' :
                      'bg-yellow-50 border-yellow-600'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className={`font-medium ${
                          insight.type === 'strength' ? 'text-green-800' :
                          insight.type === 'weakness' ? 'text-red-800' :
                          insight.type === 'opportunity' ? 'text-blue-800' :
                          insight.type === 'achievement' ? 'text-purple-800' :
                          'text-yellow-800'
                        }`}>
                          {insight.title}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
                      </div>
                      {!insight.acknowledged && (
                        <button
                          onClick={() => acknowledgeInsight(insight.id)}
                          className="ml-2 p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommended Resources */}
          {learningResources.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center space-x-3 mb-6">
                <Lightbulb className="w-6 h-6 text-yellow-600" />
                <h2 className="text-xl font-semibold">Recommended Resources</h2>
              </div>

              <div className="space-y-4">
                {learningResources.slice(0, 3).map((resource) => (
                  <div key={resource.id} className="p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-800">{resource.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{resource.description}</p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                          <span>{resource.type}</span>
                          <span>{resource.estimatedTime} min</span>
                          <span className={`px-2 py-1 rounded-full ${
                            resource.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
                            resource.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {resource.difficulty}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}