'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/app-store';
import { 
  TreePine, 
  Brain, 
  Zap, 
  BookOpen, 
  Users, 
  Download,
  ArrowRight,
  Sparkles,
  MessageSquare,
  FileText,
  BarChart3
} from 'lucide-react';

export function WelcomeScreen() {
  const router = useRouter();
  const { addTopic } = useAppStore();
  const [topicName, setTopicName] = useState('');

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicName.trim()) return;

    const topic = addTopic({
      name: topicName.trim(),
      description: `Learning space for ${topicName.trim()}`,
      tags: ['manual-creation'],
      notes: [],
      flashcards: [],
      chatHistory: [],
      status: 'active' as const,
    });

    router.push(`/topic/General%20Learning/${encodeURIComponent(topicName.trim())}`);
  };

  const handleQuickStart = (name: string) => {
    const topic = addTopic({
      name,
      description: `Quick start learning space for ${name}`,
      tags: ['quick-start'],
      notes: [],
      flashcards: [],
      chatHistory: [],
      status: 'active' as const,
    });

    router.push(`/topic/General%20Learning/${encodeURIComponent(name)}`);
  };

  const features = [
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: 'AI Chat Assistant',
      description: 'Get instant explanations and answers to your doubts with context-aware AI',
    },
    {
      icon: <FileText className="w-6 h-6" />,
      title: 'Smart Notes',
      description: 'Automatically organize and categorize your learning notes',
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: 'Progress Tracking',
      description: 'Track your learning progress with flashcards and quizzes',
    },
    {
      icon: <TreePine className="w-6 h-6" />,
      title: 'Knowledge Graph',
      description: 'Visualize connections between topics and concepts',
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: 'Peer Sharing',
      description: 'Export and share topic packs with fellow students',
    },
    {
      icon: <Download className="w-6 h-6" />,
      title: 'Offline Ready',
      description: 'Access your learning materials without internet connection',
    },
  ];

  const quickStartTopics = [
    'Machine Learning',
    'Data Structures',
    'React Development',
    'Python Programming',
    'System Design',
    'Algorithms',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-primary-900/20 to-gray-900">
      {/* Hero Section */}
      <div className="relative">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 pt-20 pb-24">
          <div className="text-center">
            {/* Logo and brand */}
            <div className="flex items-center justify-center mb-8">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl shadow-lg shadow-primary-500/25">
                  <TreePine className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-gradient">
                    DoubtTree AI
                  </h1>
                  <p className="text-sm text-gray-400 -mt-1">
                    Student Learning Workspace
                  </p>
                </div>
              </div>
            </div>

            {/* Hero content */}
            <div className="max-w-4xl mx-auto">
              <h2 className="text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                Transform Your{' '}
                <span className="text-gradient">Learning Doubts</span>
                {' '}Into Knowledge Trees
              </h2>
              
              <p className="text-xl text-gray-300 mb-12 leading-relaxed max-w-3xl mx-auto">
                Create organized learning spaces for every topic. Get AI-powered explanations, 
                generate smart notes, and track your progress with an intelligent study companion.
              </p>

              {/* Browser extension callout */}
              <div className="glass-card p-6 mb-12 max-w-2xl mx-auto">
                <div className="flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 text-primary-400 mr-2" />
                  <span className="text-lg font-semibold text-white">
                    Coming from ClassRoom Helper Extension?
                  </span>
                </div>
                <p className="text-gray-300 text-sm">
                  Your highlighted text and context should automatically create a new learning space. 
                  If you don't see it, you can manually create a topic below.
                </p>
              </div>

              {/* Create topic form */}
              <form onSubmit={handleCreateTopic} className="max-w-md mx-auto mb-8">
                <div className="flex space-x-4">
                  <input
                    type="text"
                    value={topicName}
                    onChange={(e) => setTopicName(e.target.value)}
                    placeholder="Enter a topic to learn..."
                    className="input flex-1 text-lg"
                  />
                  <button
                    type="submit"
                    disabled={!topicName.trim()}
                    className="btn-primary px-6 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Start Learning
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </button>
                </div>
              </form>

              {/* Quick start options */}
              <div className="mb-16">
                <p className="text-gray-400 text-sm mb-4">Or choose a popular topic:</p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {quickStartTopics.map((topic) => (
                    <button
                      key={topic}
                      onClick={() => handleQuickStart(topic)}
                      className="btn-secondary text-sm hover:scale-105 transition-transform"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-black/20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-white mb-4">
              Everything You Need to Learn Effectively
            </h3>
            <p className="text-gray-300 text-lg max-w-2xl mx-auto">
              DoubtTree combines AI tutoring, knowledge organization, and progress tracking 
              in one seamless learning experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="glass-card p-6 hover:shadow-glow transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center mb-4">
                  <div className="p-3 bg-primary-500/20 rounded-lg mr-4">
                    {feature.icon}
                  </div>
                  <h4 className="text-lg font-semibold text-white">
                    {feature.title}
                  </h4>
                </div>
                <p className="text-gray-300 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Extension Integration Section */}
      <div className="py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="glass-card p-8 lg:p-12 text-center">
            <div className="flex items-center justify-center mb-6">
              <Brain className="w-12 h-12 text-primary-400" />
            </div>
            
            <h3 className="text-3xl font-bold text-white mb-6">
              Seamless Browser Integration
            </h3>
            
            <p className="text-gray-300 text-lg mb-8 max-w-3xl mx-auto leading-relaxed">
              Install the ClassRoom Helper browser extension to capture content from 
              YouTube, Udemy, Coursera, and other learning platforms. Highlight any text 
              to instantly create focused learning topics with full context.
            </p>

            <div className="flex items-center justify-center space-x-8 mb-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary-500/20 rounded-full flex items-center justify-center mb-3">
                  <Zap className="w-8 h-8 text-primary-400" />
                </div>
                <p className="text-sm text-gray-300">Instant Capture</p>
              </div>
              
              <ArrowRight className="w-6 h-6 text-gray-500" />
              
              <div className="text-center">
                <div className="w-16 h-16 bg-primary-500/20 rounded-full flex items-center justify-center mb-3">
                  <TreePine className="w-8 h-8 text-primary-400" />
                </div>
                <p className="text-sm text-gray-300">Auto-Organization</p>
              </div>
              
              <ArrowRight className="w-6 h-6 text-gray-500" />
              
              <div className="text-center">
                <div className="w-16 h-16 bg-primary-500/20 rounded-full flex items-center justify-center mb-3">
                  <BookOpen className="w-8 h-8 text-primary-400" />
                </div>
                <p className="text-sm text-gray-300">Deep Learning</p>
              </div>
            </div>

            <button className="btn-primary text-lg px-8 py-4">
              Get Browser Extension
              <Download className="w-5 h-5 ml-2" />
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <TreePine className="w-6 h-6 text-primary-400" />
              <span className="text-lg font-semibold text-white">DoubtTree AI</span>
            </div>
            <div className="text-sm text-gray-400">
              Built for students, by students. 
              <span className="text-primary-400 ml-1">Learn smarter, not harder.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}