'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { BarChart3, Plus, Edit3, Trash2, Save, X } from 'lucide-react';
import type { AcademicPerformance } from '@/types';

export function AcademicPerformanceView() {
  const { 
    academicPerformance, 
    addAcademicPerformance, 
    updateAcademicPerformance, 
    deleteAcademicPerformance 
  } = useAppStore();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    subject: '',
    marksObtained: '',
    totalMarks: '',
    attendance: '',
    assignmentScore: '',
    semester: '',
    year: '',
  });

  const resetForm = () => {
    setFormData({
      subject: '',
      marksObtained: '',
      totalMarks: '',
      attendance: '',
      assignmentScore: '',
      semester: '',
      year: '',
    });
    setIsAdding(false);
    setEditingId(null);
  };

  const handleSave = () => {
    if (!formData.subject || !formData.marksObtained || !formData.totalMarks) {
      alert('Please fill in all required fields');
      return;
    }

    const performanceData = {
      subject: formData.subject,
      marksObtained: parseFloat(formData.marksObtained),
      totalMarks: parseFloat(formData.totalMarks),
      percentage: Math.round((parseFloat(formData.marksObtained) / parseFloat(formData.totalMarks)) * 100),
      attendance: parseFloat(formData.attendance) || 0,
      assignmentScore: parseFloat(formData.assignmentScore) || 0,
      semester: formData.semester,
      year: formData.year,
    };

    if (editingId) {
      updateAcademicPerformance(editingId, performanceData);
    } else {
      addAcademicPerformance(performanceData);
    }

    resetForm();
  };

  const handleEdit = (performance: AcademicPerformance) => {
    setFormData({
      subject: performance.subject,
      marksObtained: performance.marksObtained.toString(),
      totalMarks: performance.totalMarks.toString(),
      attendance: performance.attendance.toString(),
      assignmentScore: performance.assignmentScore.toString(),
      semester: performance.semester || '',
      year: performance.year || '',
    });
    setEditingId(performance.id);
    setIsAdding(true);
  };

  // Calculate statistics
  const avgPerformance = academicPerformance.length > 0
    ? academicPerformance.reduce((sum, perf) => sum + perf.percentage, 0) / academicPerformance.length
    : 0;

  const strongSubjects = academicPerformance.filter(perf => perf.percentage >= 80);
  const weakSubjects = academicPerformance.filter(perf => perf.percentage < 60);
  const avgAttendance = academicPerformance.length > 0
    ? academicPerformance.reduce((sum, perf) => sum + perf.attendance, 0) / academicPerformance.length
    : 0;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl shadow-lg">
            <BarChart3 className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Academic Performance</h1>
            <p className="text-gray-600">Track and analyze your academic results</p>
          </div>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Performance</span>
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Average Performance</p>
              <p className="text-2xl font-bold text-gray-800">{Math.round(avgPerformance)}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Strong Subjects</p>
              <p className="text-2xl font-bold text-gray-800">{strongSubjects.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-red-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Need Improvement</p>
              <p className="text-2xl font-bold text-gray-800">{weakSubjects.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Avg Attendance</p>
              <p className="text-2xl font-bold text-gray-800">{Math.round(avgAttendance)}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Form */}
      {isAdding && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">
              {editingId ? 'Edit Performance' : 'Add New Performance'}
            </h2>
            <button
              onClick={resetForm}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject *
              </label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                placeholder="e.g., Java, DBMS, Data Structures"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Marks Obtained *
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={formData.marksObtained}
                onChange={(e) => setFormData(prev => ({ ...prev, marksObtained: e.target.value }))}
                placeholder="e.g., 85"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Marks *
              </label>
              <input
                type="number"
                min="1"
                step="0.1"
                value={formData.totalMarks}
                onChange={(e) => setFormData(prev => ({ ...prev, totalMarks: e.target.value }))}
                placeholder="e.g., 100"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Attendance (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={formData.attendance}
                onChange={(e) => setFormData(prev => ({ ...prev, attendance: e.target.value }))}
                placeholder="e.g., 95"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assignment Score (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={formData.assignmentScore}
                onChange={(e) => setFormData(prev => ({ ...prev, assignmentScore: e.target.value }))}
                placeholder="e.g., 90"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Semester
              </label>
              <input
                type="text"
                value={formData.semester}
                onChange={(e) => setFormData(prev => ({ ...prev, semester: e.target.value }))}
                placeholder="e.g., Semester 5"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year
              </label>
              <input
                type="text"
                value={formData.year}
                onChange={(e) => setFormData(prev => ({ ...prev, year: e.target.value }))}
                placeholder="e.g., 2024"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-4 mt-6">
            <button
              onClick={resetForm}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save</span>
            </button>
          </div>
        </div>
      )}

      {/* Performance List */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-6">Performance Records</h2>
        
        {academicPerformance.length === 0 ? (
          <div className="text-center py-12">
            <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No Performance Records</h3>
            <p className="text-gray-500 mb-6">Add your academic performance to track progress</p>
            <button
              onClick={() => setIsAdding(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add First Record
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {academicPerformance.map((performance) => (
              <div
                key={performance.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-center space-x-4 flex-1">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800">{performance.subject}</h4>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span>{performance.marksObtained}/{performance.totalMarks}</span>
                      {performance.semester && <span>{performance.semester}</span>}
                      {performance.year && <span>{performance.year}</span>}
                      {performance.attendance > 0 && (
                        <span>Attendance: {performance.attendance}%</span>
                      )}
                      {performance.assignmentScore > 0 && (
                        <span>Assignment: {performance.assignmentScore}%</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${
                        performance.percentage >= 80 ? 'text-green-600' :
                        performance.percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {performance.percentage}%
                      </div>
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            performance.percentage >= 80 ? 'bg-green-600' :
                            performance.percentage >= 60 ? 'bg-yellow-600' : 'bg-red-600'
                          }`}
                          style={{ width: `${Math.min(performance.percentage, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={() => handleEdit(performance)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete ${performance.subject} performance?`)) {
                        deleteAcademicPerformance(performance.id);
                      }
                    }}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Performance Insights */}
      {academicPerformance.length > 0 && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Strong Subjects */}
          {strongSubjects.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-green-700 mb-4">🎯 Strong Performance (80%+)</h3>
              <div className="space-y-3">
                {strongSubjects.map((performance) => (
                  <div key={performance.id} className="flex items-center justify-between">
                    <span className="font-medium text-gray-800">{performance.subject}</span>
                    <span className="text-green-600 font-semibold">{performance.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Weak Subjects */}
          {weakSubjects.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-red-700 mb-4">📈 Need Improvement (&lt;60%)</h3>
              <div className="space-y-3">
                {weakSubjects.map((performance) => (
                  <div key={performance.id} className="flex items-center justify-between">
                    <span className="font-medium text-gray-800">{performance.subject}</span>
                    <span className="text-red-600 font-semibold">{performance.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}