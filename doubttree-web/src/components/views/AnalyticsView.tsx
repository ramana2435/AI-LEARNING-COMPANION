'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp,
  Brain,
  Clock,
  Target,
  Award,
  BookOpen,
  Zap,
  Users,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Lightbulb,
  Star,
  ArrowUp,
  ArrowDown,
  Minus,
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react';
import { useAppStore } from '@/store/app-store';
import { learningAnalyticsEngine } from '@/lib/learning-analytics';
import type { 
  StudyMetrics,
  LearningInsight,
  PerformanceAnalysis,
  Recommendation
} from '@/types';

interface AnalyticsViewProps {
  className?: string;
}

export default function AnalyticsView({ className = '' }: AnalyticsViewProps) {
  const { topics } = useAppStore();
  const [metrics, setMetrics] = useState<StudyMetrics | null>(null);
  const [insights, setInsights] = useState<LearningInsight[]>([]);
  const [performance, setPerformance] = useState<PerformanceAnalysis | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'week' | 'month' | 'quarter'>('week');
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'insights' | 'recommendations'>('overview');

  // Load analytics data
  useEffect(() => {
    const loadAnalytics = async () => {
      setIsLoading(true);
      try {
        const [metricsData, insightsData, performanceData, recommendationsData] = await Promise.all([
          learningAnalyticsEngine.generateStudyMetrics(),
          learningAnalyticsEngine.generateLearningInsights(selectedTimeframe),
          learningAnalyticsEngine.analyzePerformance(),
          learningAnalyticsEngine.generateRecommendations()
        ]);
        
        setMetrics(metricsData);
        setInsights(insightsData);
        setPerformance(performanceData);
        setRecommendations(recommendationsData);
      } catch (error) {
        console.error('Failed to load analytics:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAnalytics();
  }, [selectedTimeframe]);

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'strength': return <Star className="h-5 w-5 text-green-500" />;
      case 'weakness': return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'opportunity': return <Lightbulb className="h-5 w-5 text-yellow-500" />;
      case 'trend': return <TrendingUp className="h-5 w-5 text-blue-500" />;
      case 'achievement': return <Award className="h-5 w-5 text-purple-500" />;
      default: return <Info className="h-5 w-5 text-slate-500" />;
    }
  };

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'improving': return <ArrowUp className="h-4 w-4 text-green-500" />;
      case 'declining': return <ArrowDown className="h-4 w-4 text-red-500" />;
      default: return <Minus className="h-4 w-4 text-slate-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 border-red-200 text-red-800';
      case 'high': return 'bg-orange-100 border-orange-200 text-orange-800';
      case 'medium': return 'bg-yellow-100 border-yellow-200 text-yellow-800';
      case 'low': return 'bg-green-100 border-green-200 text-green-800';
      default: return 'bg-slate-100 border-slate-200 text-slate-800';
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-50 to-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Analyzing your learning patterns...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex-1 flex flex-col bg-gradient-to-br from-slate-50 to-white ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Brain className="h-8 w-8 text-blue-500" />
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Learning Analytics</h1>
              <p className="text-slate-600">AI-powered insights into your learning journey</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <select
              value={selectedTimeframe}
              onChange={(e) => setSelectedTimeframe(e.target.value as any)}
              className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="week">Last Week</option>
              <option value="month">Last Month</option>
              <option value="quarter">Last Quarter</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="px-6 border-b border-slate-200">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'performance', label: 'Performance', icon: Target },
            { id: 'insights', label: 'Insights', icon: Lightbulb },
            { id: 'recommendations', label: 'Recommendations', icon: CheckCircle }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 py-4 px-2 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-slate-600 hover:text-slate-800'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Key Metrics Grid */}
              {metrics && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <MetricCard
                    title="Study Time"
                    value={`${Math.round(metrics.totalStudyTime / 60)}h`}
                    subtitle={`${metrics.sessionsCount} sessions`}
                    icon={<Clock className="h-6 w-6" />}
                    color="blue"
                  />
                  <MetricCard
                    title="Streak"
                    value={`${metrics.streakDays} days`}
                    subtitle={`Best: ${metrics.longestStreak} days`}
                    icon={<Calendar className="h-6 w-6" />}
                    color="green"
                  />
                  <MetricCard
                    title="Performance"
                    value={`${Math.round(metrics.averagePerformance)}%`}
                    subtitle={`${Math.round(metrics.retentionRate)}% retention`}
                    icon={<Target className="h-6 w-6" />}
                    color="purple"
                  />
                  <MetricCard
                    title="Velocity"
                    value={`${metrics.learningVelocity.toFixed(1)}`}
                    subtitle="concepts/hour"
                    icon={<Zap className="h-6 w-6" />}
                    color="amber"
                  />
                </div>
              )}

              {/* Quick Insights */}
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Quick Insights</h3>
                <div className="space-y-3">
                  {insights.slice(0, 3).map((insight) => (
                    <div key={insight.id} className="flex items-start space-x-3 p-3 bg-slate-50 rounded-lg">
                      {getInsightIcon(insight.type)}
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-800">{insight.title}</h4>
                        <p className="text-sm text-slate-600 mt-1">{insight.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'performance' && performance && (
            <motion.div
              key="performance"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Overall Score */}
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <div className="text-center">
                  <div className="text-4xl font-bold text-blue-600 mb-2">
                    {Math.round(performance.overallScore)}%
                  </div>
                  <p className="text-lg text-slate-600 mb-4">Overall Performance Score</p>
                  
                  {/* Category Breakdown */}
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mt-6">
                    {Object.entries(performance.categoryScores).map(([category, score]) => (
                      <div key={category} className="text-center">
                        <div className="text-2xl font-semibold text-slate-800 mb-1">
                          {Math.round(score)}%
                        </div>
                        <p className="text-sm text-slate-600 capitalize">{category}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Strengths and Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 p-6">
                  <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
                    <Star className="h-5 w-5 mr-2" />
                    Strengths
                  </h3>
                  <div className="space-y-2">
                    {performance.strengths.map((strength) => (
                      <div key={strength} className="flex items-center p-2 bg-green-50 rounded-lg">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                        <span className="text-green-800 capitalize">{strength}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="bg-white rounded-xl border border-slate-200 p-6">
                  <h3 className="text-lg font-semibold text-orange-800 mb-4 flex items-center">
                    <AlertCircle className="h-5 w-5 mr-2" />
                    Areas for Improvement
                  </h3>
                  <div className="space-y-2">
                    {performance.weaknesses.map((weakness) => (
                      <div key={weakness} className="flex items-center p-2 bg-orange-50 rounded-lg">
                        <Target className="h-4 w-4 text-orange-500 mr-2" />
                        <span className="text-orange-800 capitalize">{weakness}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Trends */}
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Performance Trends</h3>
                <div className="space-y-3">
                  {performance.trends.map((trend, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        {getTrendIcon(trend.direction)}
                        <span className="font-medium text-slate-800 capitalize">{trend.metric.replace('_', ' ')}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-slate-800">
                          {trend.direction === 'improving' ? '+' : trend.direction === 'declining' ? '-' : ''}
                          {trend.magnitude}%
                        </div>
                        <div className="text-xs text-slate-500">{trend.timeframe.replace('_', ' ')}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'insights' && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Insights Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {insights.map((insight) => (
                  <div key={insight.id} className="bg-white rounded-xl border border-slate-200 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        {getInsightIcon(insight.type)}
                        <div>
                          <h3 className="font-semibold text-slate-800">{insight.title}</h3>
                          <p className="text-sm text-slate-500 capitalize">{insight.category}</p>
                        </div>
                      </div>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        insight.severity === 'high' ? 'bg-red-100 text-red-800' :
                        insight.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {insight.severity}
                      </div>
                    </div>
                    
                    <p className="text-slate-600 mb-4">{insight.description}</p>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-slate-500">
                        Confidence: {Math.round(insight.confidence * 100)}%
                      </div>
                      {insight.actionable && (
                        <div className="text-sm text-blue-600 font-medium">
                          ✓ Actionable
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              {insights.length === 0 && (
                <div className="text-center py-12">
                  <Lightbulb className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-slate-600 mb-2">No insights yet</h3>
                  <p className="text-slate-500">Keep studying to generate AI-powered insights!</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'recommendations' && (
            <motion.div
              key="recommendations"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Recommendations List */}
              <div className="space-y-4">
                {recommendations.map((recommendation) => (
                  <div key={recommendation.id} className="bg-white rounded-xl border border-slate-200 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-semibold text-slate-800">{recommendation.title}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(recommendation.priority)}`}>
                            {recommendation.priority}
                          </span>
                        </div>
                        <p className="text-slate-600 mb-4">{recommendation.description}</p>
                      </div>
                    </div>
                    
                    {/* Action Items */}
                    <div className="mb-4">
                      <h4 className="font-medium text-slate-800 mb-3">Action Items:</h4>
                      <div className="space-y-2">
                        {recommendation.actions.map((action) => (
                          <div key={action.id} className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                              action.completed 
                                ? 'bg-green-500 border-green-500' 
                                : 'border-slate-300'
                            }`}>
                              {action.completed && <CheckCircle className="h-3 w-3 text-white" />}
                            </div>
                            <div className="flex-1">
                              <p className={`text-sm ${action.completed ? 'line-through text-slate-500' : 'text-slate-700'}`}>
                                {action.description}
                              </p>
                              <p className="text-xs text-slate-500">~{action.estimatedTime} minutes</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Impact & Effort */}
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                      <div className="text-center">
                        <div className="text-lg font-semibold text-green-600">
                          {recommendation.estimatedImpact}%
                        </div>
                        <div className="text-sm text-slate-500">Expected Impact</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-blue-600">
                          {recommendation.estimatedEffort}h
                        </div>
                        <div className="text-sm text-slate-500">Time Investment</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {recommendations.length === 0 && (
                <div className="text-center py-12">
                  <Target className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-slate-600 mb-2">No recommendations yet</h3>
                  <p className="text-slate-500">AI recommendations will appear as you build your learning profile.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

interface MetricCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'purple' | 'amber';
}

function MetricCard({ title, value, subtitle, icon, color }: MetricCardProps) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    amber: 'bg-amber-500'
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-slate-600">{title}</h3>
        <div className={`p-2 rounded-lg ${colorClasses[color]} text-white`}>
          {icon}
        </div>
      </div>
      <div className="text-2xl font-bold text-slate-800 mb-1">{value}</div>
      <div className="text-sm text-slate-500">{subtitle}</div>
    </div>
  );
}