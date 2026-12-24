'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/store/app-store';
import { 
  User, 
  GraduationCap, 
  Target, 
  Clock, 
  Globe, 
  Plus, 
  X, 
  Save, 
  Edit3,
  BarChart3,
  Trophy,
  TrendingUp,
  BookOpen
} from 'lucide-react';
import type { LearningProfile } from '@/types';

export function LearningProfileView() {
  const { 
    learningProfile, 
    setLearningProfile, 
    updateLearningProfile,
    analyzeLearningBehavior,
    generatePersonalizedStudyPlan,
    quizAttempts,
    studySessions,
    getTotalStudyTime,
    getQuizRankings,
    topics
  } = useAppStore();

  const [isEditing, setIsEditing] = useState(!learningProfile);
  const [formData, setFormData] = useState<Partial<LearningProfile>>({
    academicLevel: 'undergraduate',
    subjects: [],
    interests: [],
    currentSkills: [],
    strongSubjects: [],
    weakSubjects: [],
    careerGoal: '',
    learningGoal: '',
    preferredLanguage: 'English',
    dailyStudyTime: 60,
  });

  const [newSubject, setNewSubject] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    if (learningProfile) {
      setFormData(learningProfile);
    }
  }, [learningProfile]);

  const academicLevels = [
    { value: 'high-school', label: 'High School' },
    { value: 'undergraduate', label: 'Undergraduate' },
    { value: 'bca', label: 'BCA (Bachelor of Computer Applications)' },
    { value: 'btech', label: 'B.Tech (Bachelor of Technology)' },
    { value: 'mca', label: 'MCA (Master of Computer Applications)' },
    { value: 'mtech', label: 'M.Tech (Master of Technology)' },
    { value: 'graduate', label: 'Graduate' },
    { value: 'phd', label: 'PhD' },
    { value: 'professional', label: 'Professional' },
  ];

  const commonSubjects = [
    'Java', 'Python', 'JavaScript', 'C++', 'C',
    'DBMS', 'Data Structures', 'Algorithms', 'Operating Systems',
    'Computer Networks', 'Software Engineering', 'Web Development',
    'Machine Learning', 'Artificial Intelligence', 'Cybersecurity'
  ];

  const commonInterests = [
    'Web Development', 'Mobile Development', 'Data Science', 
    'AI/Machine Learning', 'Cybersecurity', 'Cloud Computing',
    'DevOps', 'Game Development', 'Blockchain', 'IoT'
  ];

  const handleSave = async () => {
    const profileData: LearningProfile = {
      userId: 'user-1',
      ...formData as LearningProfile,
      id: learningProfile?.id || 'profile-1',
      createdAt: learningProfile?.createdAt || Date.now(),
      updatedAt: Date.now(),
    };

    if (learningProfile) {
      updateLearningProfile(profileData);
    } else {
      setLearningProfile(profileData);
    }

    // Trigger analysis and planning
    await analyzeLearningBehavior();
    await generatePersonalizedStudyPlan();

    setIsEditing(false);
  };

  const addItem = (field: keyof LearningProfile, value: string, setter: React.Dispatch<React.SetStateAction<string>>) => {
    if (value.trim()) {
      setFormData(prev => ({
        ...prev,
        [field]: [...(prev[field] as string[] || []), value.trim()]
      }));
      setter('');
    }
  };

  const removeItem = (field: keyof LearningProfile, index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field] as string[]).filter((_, i) => i !== index)
    }));
  };

  if (!isEditing && learningProfile) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Learning Profile</h1>
              <p className="text-gray-600">Your personalized learning journey</p>
            </div>
          </div>
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Academic Information */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <GraduationCap className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold">Academic Information</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Level</label>
                <p className="text-lg font-medium text-gray-800 capitalize">
                  {learningProfile.academicLevel.replace('-', ' ')}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Daily Study Time</label>
                <p className="text-lg font-medium text-gray-800">
                  {learningProfile.dailyStudyTime} minutes
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Preferred Language</label>
                <p className="text-lg font-medium text-gray-800">{learningProfile.preferredLanguage}</p>
              </div>
            </div>
          </div>

          {/* Goals */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Target className="w-6 h-6 text-green-600" />
              <h2 className="text-xl font-semibold">Goals</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Career Goal</label>
                <p className="text-lg text-gray-800">{learningProfile.careerGoal}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Learning Goal</label>
                <p className="text-lg text-gray-800">{learningProfile.learningGoal}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Subjects & Skills Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Subjects */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">📚 Subjects</h3>
            <div className="flex flex-wrap gap-2">
              {learningProfile.subjects.map((subject, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                >
                  {subject}
                </span>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">💡 Interests</h3>
            <div className="flex flex-wrap gap-2">
              {learningProfile.interests.map((interest, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Performance Areas */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Strong Subjects */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-green-700">💪 Strong Subjects</h3>
            <div className="flex flex-wrap gap-2">
              {learningProfile.strongSubjects.map((subject, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                >
                  {subject}
                </span>
              ))}
            </div>
          </div>

          {/* Weak Subjects */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-red-700">🎯 Areas for Improvement</h3>
            <div className="flex flex-wrap gap-2">
              {learningProfile.weakSubjects.map((subject, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm"
                >
                  {subject}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Detailed Performance Insights */}
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl shadow-lg p-6 space-y-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center space-x-3">
            <BarChart3 className="w-7 h-7 text-purple-600" />
            <span>Detailed Performance Insights</span>
          </h2>

          {/* Learning Statistics Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <TrendingUp className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-gray-800">{topics.length}</p>
              <p className="text-sm text-gray-600">Topics Explored</p>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <Trophy className="w-5 h-5 text-yellow-600" />
                <TrendingUp className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-gray-800">{quizAttempts?.length || 0}</p>
              <p className="text-sm text-gray-600">Quizzes Completed</p>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <Clock className="w-5 h-5 text-purple-600" />
                <TrendingUp className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {Math.floor((getTotalStudyTime?.() || 0) / 3600)}h
              </p>
              <p className="text-sm text-gray-600">Total Study Time</p>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <Target className="w-5 h-5 text-green-600" />
                <TrendingUp className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {quizAttempts && quizAttempts.length > 0 
                  ? Math.round(quizAttempts.reduce((sum, a) => sum + a.percentage, 0) / quizAttempts.length)
                  : 0}%
              </p>
              <p className="text-sm text-gray-600">Avg Quiz Score</p>
            </div>
          </div>

          {/* Quiz Performance Breakdown */}
          {quizAttempts && quizAttempts.length > 0 && (
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-yellow-600" />
                <span>Quiz Performance Breakdown</span>
              </h3>
              
              <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-3xl font-bold text-green-600">
                    {quizAttempts.filter(a => a.percentage >= 80).length}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">Excellent (80%+)</p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-3xl font-bold text-blue-600">
                    {quizAttempts.filter(a => a.percentage >= 60 && a.percentage < 80).length}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">Good (60-79%)</p>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <p className="text-3xl font-bold text-orange-600">
                    {quizAttempts.filter(a => a.percentage < 60).length}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">Needs Work (&lt;60%)</p>
                </div>
              </div>

              {/* Top Performances */}
              <div>
                <h4 className="font-semibold text-gray-700 mb-3">🏆 Top Quiz Performances</h4>
                <div className="space-y-2">
                  {[...quizAttempts]
                    .sort((a, b) => b.percentage - a.percentage)
                    .slice(0, 3)
                    .map((quiz, index) => (
                      <div key={quiz.id} className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                          </span>
                          <div>
                            <p className="font-medium text-gray-800">{quiz.topicName}</p>
                            <p className="text-sm text-gray-600">
                              {new Date(quiz.endTime).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-green-600">{quiz.percentage}%</p>
                          <p className="text-xs text-gray-600">{quiz.score}/{quiz.totalQuestions}</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* Study Time Insights */}
          {studySessions && studySessions.length > 0 && (
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                <Clock className="w-5 h-5 text-blue-600" />
                <span>Study Time Insights</span>
              </h3>
              
              <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-3xl font-bold text-blue-600">
                    {Math.floor((getTotalStudyTime?.() || 0) / 3600)}h {Math.floor(((getTotalStudyTime?.() || 0) % 3600) / 60)}m
                  </p>
                  <p className="text-sm text-gray-600 mt-1">Total Time</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <p className="text-3xl font-bold text-purple-600">{studySessions.length}</p>
                  <p className="text-sm text-gray-600 mt-1">Study Sessions</p>
                </div>
                <div className="text-center p-4 bg-teal-50 rounded-lg">
                  <p className="text-3xl font-bold text-teal-600">
                    {Math.round(studySessions.reduce((sum, s) => sum + s.duration, 0) / studySessions.length / 60)}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">Avg Session (min)</p>
                </div>
              </div>

              {/* Most Studied Topics */}
              <div>
                <h4 className="font-semibold text-gray-700 mb-3">📚 Most Studied Topics</h4>
                <div className="space-y-3">
                  {topics
                    .map(topic => {
                      const topicSessions = studySessions.filter(s => s.topicId === topic.id);
                      const totalTime = topicSessions.reduce((sum, s) => sum + s.duration, 0);
                      return { topic, sessions: topicSessions.length, time: totalTime };
                    })
                    .filter(item => item.time > 0)
                    .sort((a, b) => b.time - a.time)
                    .slice(0, 5)
                    .map(({ topic, sessions, time }) => (
                      <div key={topic.id} className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-800">{topic.name}</p>
                          <p className="text-sm text-gray-600">{sessions} sessions</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-blue-600">
                            {Math.floor(time / 3600) > 0 
                              ? `${Math.floor(time / 3600)}h ${Math.floor((time % 3600) / 60)}m`
                              : `${Math.floor(time / 60)}m`
                            }
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* Learning Progress Summary */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <span>Learning Progress Summary</span>
            </h3>
            
            <div className="space-y-4">
              {/* Quiz Success Rate */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Quiz Success Rate (≥60%)</span>
                  <span className="text-sm font-bold text-gray-800">
                    {quizAttempts && quizAttempts.length > 0
                      ? Math.round((quizAttempts.filter(a => a.percentage >= 60).length / quizAttempts.length) * 100)
                      : 0}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-green-500 to-emerald-600 h-3 rounded-full transition-all"
                    style={{ 
                      width: `${quizAttempts && quizAttempts.length > 0
                        ? (quizAttempts.filter(a => a.percentage >= 60).length / quizAttempts.length) * 100
                        : 0}%` 
                    }}
                  />
                </div>
              </div>

              {/* Study Consistency */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Study Consistency</span>
                  <span className="text-sm font-bold text-gray-800">
                    {studySessions && studySessions.length > 0 ? 'Active' : 'Start Studying'}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-cyan-600 h-3 rounded-full transition-all"
                    style={{ 
                      width: `${Math.min((studySessions?.length || 0) * 5, 100)}%` 
                    }}
                  />
                </div>
              </div>

              {/* Topic Completion */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Topics with Quizzes</span>
                  <span className="text-sm font-bold text-gray-800">
                    {topics.length > 0
                      ? Math.round((topics.filter(t => t.quiz).length / topics.length) * 100)
                      : 0}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-pink-600 h-3 rounded-full transition-all"
                    style={{ 
                      width: `${topics.length > 0
                        ? (topics.filter(t => t.quiz).length / topics.length) * 100
                        : 0}%` 
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center space-x-3 mb-8">
        <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
          <User className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            {learningProfile ? 'Edit Learning Profile' : 'Create Learning Profile'}
          </h1>
          <p className="text-gray-600">Tell us about your learning journey</p>
        </div>
      </div>

      <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
        {/* Basic Information */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Basic Information</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Academic Level
              </label>
              <select
                value={formData.academicLevel}
                onChange={(e) => setFormData(prev => ({ ...prev, academicLevel: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {academicLevels.map(level => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Daily Study Time (minutes)
              </label>
              <input
                type="number"
                min="15"
                max="480"
                step="15"
                value={formData.dailyStudyTime}
                onChange={(e) => setFormData(prev => ({ ...prev, dailyStudyTime: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Goals */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Goals</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Career Goal
              </label>
              <input
                type="text"
                value={formData.careerGoal}
                onChange={(e) => setFormData(prev => ({ ...prev, careerGoal: e.target.value }))}
                placeholder="e.g., Software Engineer, Data Scientist, Full Stack Developer"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Learning Goal
              </label>
              <input
                type="text"
                value={formData.learningGoal}
                onChange={(e) => setFormData(prev => ({ ...prev, learningGoal: e.target.value }))}
                placeholder="e.g., Master data structures and algorithms, Learn web development"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Subjects */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Subjects</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quick Add Subjects
            </label>
            <div className="flex flex-wrap gap-2">
              {commonSubjects.map(subject => (
                <button
                  key={subject}
                  type="button"
                  onClick={() => {
                    if (!formData.subjects?.includes(subject)) {
                      setFormData(prev => ({
                        ...prev,
                        subjects: [...(prev.subjects || []), subject]
                      }));
                    }
                  }}
                  className={`px-3 py-1 text-sm rounded-full transition-colors ${
                    formData.subjects?.includes(subject)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {subject}
                </button>
              ))}
            </div>
          </div>

          <div className="flex space-x-2 mb-3">
            <input
              type="text"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              placeholder="Add custom subject"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={() => addItem('subjects', newSubject, setNewSubject)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {formData.subjects?.map((subject, index) => (
              <span
                key={index}
                className="flex items-center space-x-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                <span>{subject}</span>
                <button
                  type="button"
                  onClick={() => removeItem('subjects', index)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Performance Areas */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Strong Subjects */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-green-700">Strong Subjects</h3>
            <div className="space-y-3">
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value && !formData.strongSubjects?.includes(e.target.value)) {
                    setFormData(prev => ({
                      ...prev,
                      strongSubjects: [...(prev.strongSubjects || []), e.target.value]
                    }));
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select strong subject</option>
                {formData.subjects?.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
              
              <div className="flex flex-wrap gap-2">
                {formData.strongSubjects?.map((subject, index) => (
                  <span
                    key={index}
                    className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                  >
                    <span>{subject}</span>
                    <button
                      type="button"
                      onClick={() => removeItem('strongSubjects', index)}
                      className="text-green-600 hover:text-green-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Weak Subjects */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-red-700">Areas for Improvement</h3>
            <div className="space-y-3">
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value && !formData.weakSubjects?.includes(e.target.value)) {
                    setFormData(prev => ({
                      ...prev,
                      weakSubjects: [...(prev.weakSubjects || []), e.target.value]
                    }));
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select area for improvement</option>
                {formData.subjects?.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
              
              <div className="flex flex-wrap gap-2">
                {formData.weakSubjects?.map((subject, index) => (
                  <span
                    key={index}
                    className="flex items-center space-x-1 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm"
                  >
                    <span>{subject}</span>
                    <button
                      type="button"
                      onClick={() => removeItem('weakSubjects', index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Interests */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Interests</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quick Add Interests
            </label>
            <div className="flex flex-wrap gap-2">
              {commonInterests.map(interest => (
                <button
                  key={interest}
                  type="button"
                  onClick={() => {
                    if (!formData.interests?.includes(interest)) {
                      setFormData(prev => ({
                        ...prev,
                        interests: [...(prev.interests || []), interest]
                      }));
                    }
                  }}
                  className={`px-3 py-1 text-sm rounded-full transition-colors ${
                    formData.interests?.includes(interest)
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>

          <div className="flex space-x-2 mb-3">
            <input
              type="text"
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              placeholder="Add custom interest"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={() => addItem('interests', newInterest, setNewInterest)}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {formData.interests?.map((interest, index) => (
              <span
                key={index}
                className="flex items-center space-x-1 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm"
              >
                <span>{interest}</span>
                <button
                  type="button"
                  onClick={() => removeItem('interests', index)}
                  className="text-purple-600 hover:text-purple-800"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end space-x-4">
          {learningProfile && (
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile</span>
          </button>
        </div>
      </form>
    </div>
  );
}