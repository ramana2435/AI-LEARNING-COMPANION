'use client';

import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, XCircle, Clock, BookOpen, Languages, 
  TrendingUp, Award, AlertCircle, Eye, ThumbsUp, 
  ThumbsDown, MessageSquare, Download, Filter
} from 'lucide-react';

interface TranslationReview {
  id: string;
  concept: string;
  sourceLanguage: string;
  targetLanguage: string;
  originalContent: string;
  translatedContent: string;
  status: 'pending' | 'approved' | 'rejected' | 'needs-revision';
  qualityMetrics: {
    overall: number;
    termPreservation: number;
    fluency: number;
    adequacy: number;
    readability: number;
  };
  submittedBy: string;
  submittedAt: number;
  reviewedBy?: string;
  reviewedAt?: number;
  reviewComments?: string;
  learnerLevel: string;
  subject: string;
}

interface TeacherStats {
  totalReviews: number;
  approvedReviews: number;
  rejectedReviews: number;
  pendingReviews: number;
  averageQualityScore: number;
  languagesCovered: number;
  conceptsCovered: number;
}

export default function TeacherDashboardView() {
  const [reviews, setReviews] = useState<TranslationReview[]>([]);
  const [stats, setStats] = useState<TeacherStats | null>(null);
  const [selectedReview, setSelectedReview] = useState<TranslationReview | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterLanguage, setFilterLanguage] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReviews();
    calculateStats();
  }, []);

  const loadReviews = () => {
    // Load from localStorage (in production, this would be from a database)
    try {
      const stored = localStorage.getItem('doubttree-translation-reviews');
      if (stored) {
        const loadedReviews = JSON.parse(stored);
        setReviews(loadedReviews);
      } else {
        // Initialize with sample data
        const sampleReviews = generateSampleReviews();
        setReviews(sampleReviews);
        localStorage.setItem('doubttree-translation-reviews', JSON.stringify(sampleReviews));
      }
    } catch (error) {
      console.error('Failed to load reviews:', error);
    }
    setIsLoading(false);
  };

  const calculateStats = () => {
    const stored = localStorage.getItem('doubttree-translation-reviews');
    if (!stored) return;

    const reviewsList: TranslationReview[] = JSON.parse(stored);
    
    const stats: TeacherStats = {
      totalReviews: reviewsList.length,
      approvedReviews: reviewsList.filter(r => r.status === 'approved').length,
      rejectedReviews: reviewsList.filter(r => r.status === 'rejected').length,
      pendingReviews: reviewsList.filter(r => r.status === 'pending').length,
      averageQualityScore: reviewsList.reduce((sum, r) => sum + r.qualityMetrics.overall, 0) / reviewsList.length,
      languagesCovered: new Set(reviewsList.map(r => r.targetLanguage)).size,
      conceptsCovered: new Set(reviewsList.map(r => r.concept)).size
    };

    setStats(stats);
  };

  const handleApprove = (reviewId: string, comments: string) => {
    const updatedReviews = reviews.map(r => 
      r.id === reviewId 
        ? { 
            ...r, 
            status: 'approved' as const,
            reviewedBy: 'Teacher',
            reviewedAt: Date.now(),
            reviewComments: comments
          }
        : r
    );
    setReviews(updatedReviews);
    localStorage.setItem('doubttree-translation-reviews', JSON.stringify(updatedReviews));
    setSelectedReview(null);
    calculateStats();
  };

  const handleReject = (reviewId: string, comments: string) => {
    const updatedReviews = reviews.map(r => 
      r.id === reviewId 
        ? { 
            ...r, 
            status: 'rejected' as const,
            reviewedBy: 'Teacher',
            reviewedAt: Date.now(),
            reviewComments: comments
          }
        : r
    );
    setReviews(updatedReviews);
    localStorage.setItem('doubttree-translation-reviews', JSON.stringify(updatedReviews));
    setSelectedReview(null);
    calculateStats();
  };

  const handleRequestRevision = (reviewId: string, comments: string) => {
    const updatedReviews = reviews.map(r => 
      r.id === reviewId 
        ? { 
            ...r, 
            status: 'needs-revision' as const,
            reviewedBy: 'Teacher',
            reviewedAt: Date.now(),
            reviewComments: comments
          }
        : r
    );
    setReviews(updatedReviews);
    localStorage.setItem('doubttree-translation-reviews', JSON.stringify(updatedReviews));
    setSelectedReview(null);
    calculateStats();
  };

  const filteredReviews = reviews.filter(review => {
    if (filterStatus !== 'all' && review.status !== filterStatus) return false;
    if (filterLanguage !== 'all' && review.targetLanguage !== filterLanguage) return false;
    return true;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-red-500" />;
      case 'needs-revision': return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      default: return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getQualityColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading teacher dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
        <h1 className="text-3xl font-bold mb-2">Teacher Review Dashboard</h1>
        <p className="text-blue-100">Review and approve multilingual educational content</p>
      </div>

      {/* Statistics */}
      {stats && (
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Reviews</p>
                <p className="text-2xl font-bold">{stats.totalReviews}</p>
              </div>
              <BookOpen className="w-10 h-10 text-blue-500 opacity-50" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Pending Reviews</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pendingReviews}</p>
              </div>
              <Clock className="w-10 h-10 text-yellow-500 opacity-50" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Approval Rate</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.totalReviews > 0 
                    ? Math.round((stats.approvedReviews / stats.totalReviews) * 100)
                    : 0}%
                </p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-500 opacity-50" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Avg Quality Score</p>
                <p className={`text-2xl font-bold ${getQualityColor(stats.averageQualityScore)}`}>
                  {(stats.averageQualityScore * 100).toFixed(0)}%
                </p>
              </div>
              <Award className="w-10 h-10 text-purple-500 opacity-50" />
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="px-6 py-4 bg-white border-b flex gap-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-500" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border rounded px-3 py-1.5 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="needs-revision">Needs Revision</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Languages className="w-5 h-5 text-gray-500" />
          <select
            value={filterLanguage}
            onChange={(e) => setFilterLanguage(e.target.value)}
            className="border rounded px-3 py-1.5 text-sm"
          >
            <option value="all">All Languages</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
            <option value="hi">Hindi</option>
            <option value="te">Telugu</option>
            <option value="ta">Tamil</option>
            <option value="zh">Chinese</option>
          </select>
        </div>
      </div>

      {/* Reviews List */}
      <div className="p-6">
        {filteredReviews.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No reviews match the selected filters</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReviews.map(review => (
              <div key={review.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getStatusIcon(review.status)}
                        <h3 className="text-lg font-semibold">{review.concept}</h3>
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                          {review.subject}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Languages className="w-4 h-4" />
                          {review.sourceLanguage} → {review.targetLanguage}
                        </span>
                        <span>Level: {review.learnerLevel}</span>
                        <span>
                          Submitted {new Date(review.submittedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-700">
                        {(review.qualityMetrics.overall * 100).toFixed(0)}%
                      </div>
                      <div className="text-xs text-gray-500">Quality Score</div>
                    </div>
                  </div>

                  {/* Quality Metrics */}
                  <div className="grid grid-cols-4 gap-2 mb-3">
                    {Object.entries(review.qualityMetrics).map(([key, value]) => {
                      if (key === 'overall') return null;
                      return (
                        <div key={key} className="bg-gray-50 rounded p-2">
                          <div className="text-xs text-gray-500 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </div>
                          <div className={`text-sm font-semibold ${getQualityColor(value)}`}>
                            {(value * 100).toFixed(0)}%
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Review Comments */}
                  {review.reviewComments && (
                    <div className="mb-3 p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                      <div className="flex items-start gap-2">
                        <MessageSquare className="w-4 h-4 text-blue-600 mt-0.5" />
                        <div className="flex-1">
                          <div className="text-xs text-blue-600 font-semibold mb-1">
                            Review Comments
                          </div>
                          <p className="text-sm text-gray-700">{review.reviewComments}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedReview(review)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                    >
                      <Eye className="w-4 h-4" />
                      Review
                    </button>

                    {review.status === 'pending' && (
                      <>
                        <button
                          onClick={() => {
                            const comments = prompt('Enter approval comments (optional):');
                            if (comments !== null) {
                              handleApprove(review.id, comments);
                            }
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded text-sm"
                        >
                          <ThumbsUp className="w-4 h-4" />
                          Approve
                        </button>

                        <button
                          onClick={() => {
                            const comments = prompt('Enter revision notes:');
                            if (comments) {
                              handleRequestRevision(review.id, comments);
                            }
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 bg-yellow-500 hover:bg-yellow-600 text-white rounded text-sm"
                        >
                          <AlertCircle className="w-4 h-4" />
                          Request Revision
                        </button>

                        <button
                          onClick={() => {
                            const comments = prompt('Enter rejection reason:');
                            if (comments) {
                              handleReject(review.id, comments);
                            }
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded text-sm"
                        >
                          <ThumbsDown className="w-4 h-4" />
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedReview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Review: {selectedReview.concept}</h2>
              <button
                onClick={() => setSelectedReview(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Original Content */}
              <div>
                <h3 className="font-semibold mb-2">Original Content ({selectedReview.sourceLanguage})</h3>
                <div className="bg-gray-50 border rounded p-4 whitespace-pre-wrap">
                  {selectedReview.originalContent}
                </div>
              </div>

              {/* Translated Content */}
              <div>
                <h3 className="font-semibold mb-2">Translated Content ({selectedReview.targetLanguage})</h3>
                <div className="bg-blue-50 border border-blue-200 rounded p-4 whitespace-pre-wrap">
                  {selectedReview.translatedContent}
                </div>
              </div>

              {/* Quality Metrics */}
              <div>
                <h3 className="font-semibold mb-2">Quality Metrics</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {Object.entries(selectedReview.qualityMetrics).map(([key, value]) => (
                    <div key={key} className="text-center p-3 bg-gray-50 rounded">
                      <div className={`text-2xl font-bold ${getQualityColor(value)}`}>
                        {(value * 100).toFixed(0)}%
                      </div>
                      <div className="text-xs text-gray-600 capitalize mt-1">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function generateSampleReviews(): TranslationReview[] {
  return [
    {
      id: 'review-1',
      concept: 'Merge Sort Algorithm',
      sourceLanguage: 'en',
      targetLanguage: 'es',
      originalContent: 'Merge sort is a divide-and-conquer algorithm that divides the input array into two halves, recursively sorts them, and then merges the sorted halves.',
      translatedContent: 'Merge sort es un algoritmo de divide y vencerás que divide el array de entrada en dos mitades, las ordena recursivamente y luego merge las mitades ordenadas.',
      status: 'pending',
      qualityMetrics: {
        overall: 0.85,
        termPreservation: 0.90,
        fluency: 0.82,
        adequacy: 0.85,
        readability: 0.83
      },
      submittedBy: 'AI System',
      submittedAt: Date.now() - 3600000,
      learnerLevel: 'intermediate',
      subject: 'Computer Science'
    },
    {
      id: 'review-2',
      concept: 'Photosynthesis Process',
      sourceLanguage: 'en',
      targetLanguage: 'hi',
      originalContent: 'Photosynthesis is the process by which green plants convert sunlight into chemical energy stored in glucose.',
      translatedContent: 'Photosynthesis वह प्रक्रिया है जिसके द्वारा हरे पौधे सूर्य के प्रकाश को glucose में संग्रहीत रासायनिक ऊर्जा में परिवर्तित करते हैं।',
      status: 'approved',
      qualityMetrics: {
        overall: 0.92,
        termPreservation: 0.95,
        fluency: 0.90,
        adequacy: 0.92,
        readability: 0.91
      },
      submittedBy: 'AI System',
      submittedAt: Date.now() - 7200000,
      reviewedBy: 'Teacher',
      reviewedAt: Date.now() - 3600000,
      reviewComments: 'Excellent preservation of technical terms and clear explanation.',
      learnerLevel: 'beginner',
      subject: 'Biology'
    },
    {
      id: 'review-3',
      concept: 'Quadratic Equations',
      sourceLanguage: 'en',
      targetLanguage: 'te',
      originalContent: 'A quadratic equation is a polynomial equation of degree 2. The standard form is ax² + bx + c = 0.',
      translatedContent: 'Quadratic equation అనేది 2వ డిగ్రీ polynomial equation. ప్రామాణిక రూపం ax² + bx + c = 0.',
      status: 'needs-revision',
      qualityMetrics: {
        overall: 0.72,
        termPreservation: 0.88,
        fluency: 0.65,
        adequacy: 0.70,
        readability: 0.68
      },
      submittedBy: 'AI System',
      submittedAt: Date.now() - 10800000,
      reviewedBy: 'Teacher',
      reviewedAt: Date.now() - 5400000,
      reviewComments: 'Good term preservation but needs more natural language flow in Telugu.',
      learnerLevel: 'intermediate',
      subject: 'Mathematics'
    }
  ];
}
