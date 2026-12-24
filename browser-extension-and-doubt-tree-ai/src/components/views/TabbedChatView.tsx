'use client';

import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '@/store/app-store';
import { Send, Bot, User, Loader2, Copy, Check, X, Plus, ZoomIn, ZoomOut, Search } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import type { ChatMessage } from '@/types';

interface ChatTab {
  id: string;
  title: string;
  topicId: string;
  isActive: boolean;
  messages: ChatMessage[];
  lastActivity: number;
  doubtKeywords: string[];
}

export function TabbedChatView() {
  const { currentTopic, addMessage } = useAppStore();
  const [chatTabs, setChatTabs] = useState<ChatTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeTabId, chatTabs]);

  // Initialize with main topic tab if available
  useEffect(() => {
    if (currentTopic && chatTabs.length === 0) {
      createNewTab(currentTopic.name, 'main-topic', currentTopic.chatHistory);
    }
  }, [currentTopic, chatTabs.length]);

  const createNewTab = (title: string, topicId?: string, existingMessages: ChatMessage[] = []) => {
    const newTab: ChatTab = {
      id: `tab-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: title.length > 20 ? title.substring(0, 20) + '...' : title,
      topicId: topicId || currentTopic?.id || 'default',
      isActive: true,
      messages: existingMessages,
      lastActivity: Date.now(),
      doubtKeywords: extractKeywords(title)
    };

    setChatTabs(prevTabs => {
      const updatedTabs = prevTabs.map(tab => ({ ...tab, isActive: false }));
      return [...updatedTabs, newTab];
    });
    setActiveTabId(newTab.id);
  };

  const extractKeywords = (text: string): string[] => {
    const commonWords = ['the', 'is', 'at', 'which', 'on', 'and', 'a', 'to', 'are', 'as', 'was', 'with', 'for'];
    return text.toLowerCase()
      .split(/\s+/)
      .filter(word => word.length > 2 && !commonWords.includes(word))
      .slice(0, 3);
  };

  const switchTab = (tabId: string) => {
    setChatTabs(prevTabs =>
      prevTabs.map(tab => ({
        ...tab,
        isActive: tab.id === tabId
      }))
    );
    setActiveTabId(tabId);
  };

  const closeTab = (tabId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setChatTabs(prevTabs => {
      const updatedTabs = prevTabs.filter(tab => tab.id !== tabId);
      
      // If closing active tab, switch to another tab
      if (tabId === activeTabId && updatedTabs.length > 0) {
        const newActiveTab = updatedTabs[updatedTabs.length - 1];
        newActiveTab.isActive = true;
        setActiveTabId(newActiveTab.id);
      } else if (updatedTabs.length === 0) {
        setActiveTabId(null);
      }
      
      return updatedTabs;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    
    // AGGRESSIVE tab creation: Create new tab for every distinct doubt
    const shouldCreateNewTab = shouldCreateNewTabForQuery(userMessage);
    
    let currentActiveTab = activeTab;

    // Create new tab for new doubt/topic BEFORE adding messages
    if (shouldCreateNewTab) {
      const tabTitle = generateTabTitle(userMessage);
      createNewTab(tabTitle);
      // Wait for state to update, then get the newly created tab
      setTimeout(() => {
        currentActiveTab = chatTabs.find(tab => tab.isActive);
      }, 0);
    }

    setInput('');
    setIsLoading(true);

    // Add user message to current active tab
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      topicId: currentTopic?.id || 'default',
      role: 'user',
      content: userMessage,
      timestamp: Date.now()
    };

    // Update tab with new message
    setChatTabs(prevTabs =>
      prevTabs.map(tab => {
        if (tab.isActive) {
          return {
            ...tab,
            messages: [...tab.messages, userMsg],
            lastActivity: Date.now()
          };
        }
        return tab;
      })
    );

    try {
      // Get educational response
      console.log('TabbedChat: Getting response for:', userMessage);
      const response = getDirectEducationalResponse(userMessage);
      
      // Add assistant message to active tab
      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        topicId: currentTopic?.id || 'default',
        role: 'assistant',
        content: response,
        timestamp: Date.now()
      };

      setChatTabs(prevTabs =>
        prevTabs.map(tab => {
          if (tab.isActive) {
            return {
              ...tab,
              messages: [...tab.messages, assistantMsg],
              lastActivity: Date.now()
            };
          }
          return tab;
        })
      );
      
      console.log('TabbedChat: Response added successfully');
    } catch (error) {
      console.error('Chat error:', error);
      
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        topicId: currentTopic?.id || 'default',
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: Date.now()
      };

      setChatTabs(prevTabs =>
        prevTabs.map(tab => {
          if (tab.isActive) {
            return {
              ...tab,
              messages: [...tab.messages, errorMsg],
              lastActivity: Date.now()
            };
          }
          return tab;
        })
      );
    } finally {
      setIsLoading(false);
    }
  };

  const shouldCreateNewTabForQuery = (query: string): boolean => {
    const queryLower = query.toLowerCase().trim();
    
    // Don't create new tab for very short responses (1-2 chars)
    if (queryLower.length < 3) return false;
    
    // Very specific short follow-ups that shouldn't create new tabs
    const veryShortFollowUps = ['ok', 'yes', 'no', 'thanks', 'thank you'];
    if (veryShortFollowUps.includes(queryLower)) return false;
    
    // For any query 3+ characters, create a new tab unless it's clearly a continuation
    // Only avoid new tabs for obvious continuations within the same conversation
    const continuationIndicators = [
      'and also', 'also can you', 'can you also', 'what about that',
      'and what about', 'but what if', 'however what',
      'continue with', 'more about', 'tell me more'
    ];
    
    const isContinuation = continuationIndicators.some(indicator => 
      queryLower.includes(indicator)
    );
    
    // If it's clearly a continuation AND we have messages in current tab, don't create new tab
    if (isContinuation && activeTab && activeTab.messages.length > 0) {
      return false;
    }
    
    // DEFAULT: Create new tab for every distinct doubt/question
    // This is AGGRESSIVE tab creation as requested by user
    return true;
  };

  const generateTabTitle = (query: string): string => {
    const queryLower = query.toLowerCase().trim();
    
    // Common programming and educational topics for better categorization
    const topicPatterns = [
      // Algorithms
      { pattern: /(?:merge\s*sort|mergesort)/i, title: 'Merge Sort' },
      { pattern: /(?:quick\s*sort|quicksort)/i, title: 'Quick Sort' },
      { pattern: /(?:bubble\s*sort|bubblesort)/i, title: 'Bubble Sort' },
      { pattern: /(?:binary\s*search)/i, title: 'Binary Search' },
      { pattern: /(?:linear\s*search)/i, title: 'Linear Search' },
      
      // Data Structures
      { pattern: /(?:linked\s*list|linkedlist)/i, title: 'Linked List' },
      { pattern: /(?:binary\s*tree|binarytree)/i, title: 'Binary Tree' },
      { pattern: /(?:hash\s*table|hashtable|hashmap)/i, title: 'Hash Table' },
      { pattern: /(?:stack|stacks)/i, title: 'Stack' },
      { pattern: /(?:queue|queues)/i, title: 'Queue' },
      { pattern: /(?:array|arrays)/i, title: 'Arrays' },
      { pattern: /(?:graph|graphs)/i, title: 'Graphs' },
      
      // Programming Concepts
      { pattern: /(?:recursion|recursive)/i, title: 'Recursion' },
      { pattern: /(?:loop|loops|for loop|while loop)/i, title: 'Loops' },
      { pattern: /(?:function|functions|method|methods)/i, title: 'Functions' },
      { pattern: /(?:class|classes|object)/i, title: 'OOP Concepts' },
      { pattern: /(?:variable|variables)/i, title: 'Variables' },
      
      // Computer Science
      { pattern: /(?:complexity|time complexity|space complexity|big o)/i, title: 'Complexity Analysis' },
      { pattern: /(?:database|sql|mysql|postgresql)/i, title: 'Database' },
      { pattern: /(?:api|rest api|http)/i, title: 'API Development' },
      
      // Math & Logic
      { pattern: /(?:factorial|fibonacci)/i, title: 'Mathematical Functions' },
      { pattern: /(?:prime|prime number)/i, title: 'Prime Numbers' },
      { pattern: /(?:logic|boolean|condition)/i, title: 'Logic & Conditions' },
    ];

    // Check for known topic patterns first
    for (const { pattern, title } of topicPatterns) {
      if (pattern.test(query)) {
        return title;
      }
    }
    
    // Extract main topic from query with improved patterns
    const extractionPatterns = [
      // "explain X" patterns
      /(?:explain|describe|tell me about|what is|define|help with)\s+(.+?)(?:\s+(?:algorithm|concept|in|with|for|please|\?)|$)/i,
      // "how does X" patterns  
      /how\s+(?:does|do|can|to)\s+(.+?)(?:\s+(?:work|function|operate|\?)|$)/i,
      // "X vs Y" or "difference" patterns
      /(?:difference between|compare|vs\.?)\s+(.+?)(?:\s+(?:and|vs\.?|\?)|$)/i,
      // Programming language specific
      /(.+?)\s+(?:in|using|with)\s+(?:python|java|javascript|c\+\+|programming)/i,
      // Question words
      /(?:what|where|when|why|which)\s+(.+?)(?:\?|$)/i,
      // Direct topics (capture first meaningful words)
      /^([a-zA-Z][a-zA-Z0-9\s]{2,30})(?:\s|$|\?)/
    ];

    for (const pattern of extractionPatterns) {
      const match = query.match(pattern);
      if (match && match[1] && match[1].trim().length > 1) {
        let title = match[1].trim();
        
        // Clean up common filler words
        title = title
          .replace(/\b(?:the|a|an|is|are|in|on|at|to|for|of|with|by|from)\b/gi, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        
        // If empty after cleanup, fallback
        if (!title) continue;
        
        // Capitalize properly
        title = title.split(' ')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(' ');
        
        // Limit length and return
        return title.length > 25 ? title.substring(0, 22) + '...' : title;
      }
    }

    // Fallback: use first few meaningful words
    const meaningfulWords = query.split(/\s+/)
      .filter(word => {
        const cleanWord = word.replace(/[^\w]/g, '').toLowerCase();
        return cleanWord.length > 2 && 
               !['the', 'and', 'for', 'with', 'what', 'how', 'can', 'you'].includes(cleanWord);
      })
      .slice(0, 3);
    
    if (meaningfulWords.length > 0) {
      let title = meaningfulWords.join(' ');
      
      // Capitalize each word
      title = title.split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
      
      return title.length > 25 ? title.substring(0, 22) + '...' : title;
    }
    
    // Final fallback with timestamp for uniqueness
    return `Doubt ${Date.now().toString().slice(-4)}`;
  };

  const getDirectEducationalResponse = (message: string): string => {
    const lowerMessage = message.toLowerCase();
    
    // Merge sorting
    if (lowerMessage.includes('merge sort')) {
      return `# Merge Sort Algorithm

## What is Merge Sort?
Merge sort is a **divide-and-conquer** sorting algorithm that efficiently sorts arrays by splitting them into smaller parts and merging them back together in sorted order.

## How It Works:
1. **Divide**: Split the array into two halves
2. **Conquer**: Recursively sort each half  
3. **Combine**: Merge the sorted halves back together

## Algorithm Implementation:
\`\`\`python
def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    
    # Divide
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    
    # Conquer & Combine
    return merge(left, right)

def merge(left, right):
    result = []
    i, j = 0, 0
    
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    
    result.extend(left[i:])
    result.extend(right[j:])
    return result
\`\`\`

## Complexity Analysis:
- **Time Complexity**: O(n log n) in all cases
- **Space Complexity**: O(n) for temporary arrays

## Key Advantages:
- ✅ **Stable**: Maintains relative order of equal elements
- ✅ **Predictable**: Always O(n log n) performance  
- ✅ **Efficient**: Excellent for large datasets

**This tab is dedicated to merge sort discussions. Ask follow-up questions here!**`;
    }
    
    // Quick Sort
    if (lowerMessage.includes('quick sort')) {
      return `# Quick Sort Algorithm

## What is Quick Sort?
Quick sort is a **divide-and-conquer** sorting algorithm that works by selecting a 'pivot' element and partitioning the array around it.

## Algorithm Steps:
1. **Choose Pivot**: Select an element as the pivot
2. **Partition**: Rearrange array so smaller elements come before pivot, larger after
3. **Recursively Sort**: Apply quick sort to sub-arrays

## Implementation:
\`\`\`python
def quick_sort(arr, low=0, high=None):
    if high is None:
        high = len(arr) - 1
    
    if low < high:
        # Partition and get pivot index
        pivot_index = partition(arr, low, high)
        
        # Recursively sort elements before and after partition
        quick_sort(arr, low, pivot_index - 1)
        quick_sort(arr, pivot_index + 1, high)

def partition(arr, low, high):
    pivot = arr[high]  # Choose last element as pivot
    i = low - 1  # Index of smaller element
    
    for j in range(low, high):
        if arr[j] <= pivot:
            i += 1
            arr[i], arr[j] = arr[j], arr[i]
    
    arr[i + 1], arr[high] = arr[high], arr[i + 1]
    return i + 1
\`\`\`

## Complexity Analysis:
- **Best Case**: O(n log n)
- **Average Case**: O(n log n)
- **Worst Case**: O(n²) - when pivot is always smallest/largest

**This tab focuses on quick sort. Continue the discussion here!**`;
    }
    
    // Recursion
    if (lowerMessage.includes('recursion')) {
      return `# Recursion in Programming

## What is Recursion?
Recursion is when a **function calls itself** to solve a smaller version of the same problem.

## Essential Components:
1. **Base Case**: Condition that stops the recursion
2. **Recursive Case**: Function calls itself with modified parameters

## Classic Example - Factorial:
\`\`\`python
def factorial(n):
    # Base case - stops recursion
    if n <= 1:
        return 1
    
    # Recursive case - calls itself
    return n * factorial(n - 1)

# factorial(5) = 5 * 4 * 3 * 2 * 1 = 120
\`\`\`

## Visualization:
\`\`\`
factorial(5)
└─ 5 * factorial(4)
   └─ 4 * factorial(3)
      └─ 3 * factorial(2)
         └─ 2 * factorial(1)
            └─ 1 (base case reached)
\`\`\`

## Common Recursive Patterns:
- **Tree Traversal**: Navigate hierarchical structures
- **Divide & Conquer**: Break problems into smaller parts
- **Mathematical Sequences**: Fibonacci, factorials, powers
- **Backtracking**: Solve puzzles by trying possibilities

**This tab is for recursion discussions. Ask about specific recursive problems!**`;
    }
    
    // Arrays and Data Structures
    if (lowerMessage.includes('array') || lowerMessage.includes('data structure')) {
      return `# Arrays and Data Structures

## What are Arrays?
Arrays are **ordered collections** of elements stored in contiguous memory locations, accessed by index.

## Array Operations:
\`\`\`python
# Creating arrays
numbers = [1, 2, 3, 4, 5]
names = ["Alice", "Bob", "Charlie"]

# Accessing elements
first = numbers[0]      # O(1) - constant time
last = numbers[-1]      # O(1) - constant time

# Modifying elements
numbers[2] = 10         # O(1) - constant time
numbers.append(6)       # O(1) - amortized

# Searching
index = numbers.index(3)  # O(n) - linear search
\`\`\`

## Time Complexities:
| Operation | Time Complexity |
|-----------|----------------|
| **Access** | O(1) |
| **Search** | O(n) |
| **Insert (end)** | O(1) amortized |
| **Insert (middle)** | O(n) |
| **Delete (end)** | O(1) |
| **Delete (middle)** | O(n) |

## Related Data Structures:
- **Dynamic Arrays**: Python lists, JavaScript arrays
- **Linked Lists**: Better for frequent insertions
- **Stacks**: LIFO (Last In, First Out)
- **Queues**: FIFO (First In, First Out)

**This tab covers arrays and data structures. Ask about specific structures!**`;
    }
    
    // Default response
    return `# ${generateTabTitle(message)}

## Welcome to your new doubt tab! 🎓

I can help explain programming concepts, algorithms, and computer science topics in this dedicated space.

## What I can cover:
- **Algorithms**: Sorting, searching, graph algorithms
- **Data Structures**: Arrays, trees, hash tables, graphs
- **Programming**: Loops, recursion, OOP, design patterns
- **Computer Science**: Complexity analysis, system design

## Tab Benefits:
- **Organized**: Each doubt gets its own tab
- **Focused**: No scrolling through mixed topics
- **Persistent**: Tab memory is maintained
- **Searchable**: Find tabs by keywords

**Ask your question and I'll provide a detailed explanation in this tab!**`;
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleCopyMessage = async (content: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const adjustZoom = (direction: 'in' | 'out') => {
    setZoomLevel(prev => {
      const newLevel = direction === 'in' ? prev + 10 : prev - 10;
      return Math.max(50, Math.min(200, newLevel));
    });
  };

  const getActiveTab = () => chatTabs.find(tab => tab.isActive);
  const activeTab = getActiveTab();

  const filteredTabs = chatTabs.filter(tab =>
    searchQuery === '' || 
    tab.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tab.doubtKeywords.some(keyword => keyword.includes(searchQuery.toLowerCase()))
  );

  if (!currentTopic) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400">
        <div className="text-center">
          <Bot className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Select a topic to start your tabbed learning experience</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-900" style={{ fontSize: `${zoomLevel}%` }}>
      
      {/* Tab Bar */}
      <div className="bg-gray-800 border-b border-gray-700 p-2">
        <div className="flex items-center gap-2 mb-2">
          {/* Search Tabs */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search tabs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => adjustZoom('out')}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs text-gray-400 px-2">{zoomLevel}%</span>
            <button
              onClick={() => adjustZoom('in')}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          {/* New Tab Button */}
          <button
            onClick={() => createNewTab('New Doubt')}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            title="New Tab"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto gap-1 pb-1" style={{ scrollbarWidth: 'thin' }}>
          {filteredTabs.map((tab, index) => (
            <div
              key={tab.id}
              className={`
                flex items-center gap-2 px-4 py-2.5 rounded-lg cursor-pointer transition-all flex-shrink-0
                ${tab.isActive 
                  ? 'bg-primary-600 text-white shadow-lg border border-primary-500' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white border border-gray-600 hover:border-gray-500'
                }
                min-w-fit max-w-48 group relative
              `}
              onClick={() => switchTab(tab.id)}
              title={`Tab ${index + 1}: ${tab.title} (${tab.messages.length} messages)`}
            >
              {/* Tab Number Badge */}
              <span className={`
                flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold flex-shrink-0
                ${tab.isActive ? 'bg-white/20 text-white' : 'bg-black/20 text-gray-400'}
              `}>
                {index + 1}
              </span>
              
              {/* Tab Title */}
              <span className="truncate flex-1 text-sm font-medium min-w-0">
                {tab.title}
              </span>
              
              {/* Message Count Badge */}
              <span className={`
                text-xs px-2 py-1 rounded-full flex-shrink-0 font-medium
                ${tab.isActive 
                  ? 'bg-white/20 text-white' 
                  : 'bg-black/20 text-gray-400'
                }
              `}>
                {tab.messages.length}
              </span>
              
              {/* Close Button */}
              <button
                onClick={(e) => closeTab(tab.id, e)}
                className={`
                  opacity-0 group-hover:opacity-100 rounded p-1 transition-all ml-1 flex-shrink-0
                  ${tab.isActive 
                    ? 'hover:bg-white/20' 
                    : 'hover:bg-black/30'
                  }
                `}
                title="Close Tab"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          
          {/* Add Tab Button */}
          <button
            onClick={() => createNewTab('New Doubt')}
            className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-all border-2 border-dashed border-gray-600 hover:border-gray-500 min-w-fit"
            title="Create New Tab"
          >
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium">New Tab</span>
          </button>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {!activeTab ? (
          <div className="text-center py-12">
            <Bot className="w-16 h-16 mx-auto mb-6 text-gray-500" />
            <h3 className="text-xl font-semibold text-white mb-2">
              Welcome to Tabbed Learning! 🎓
            </h3>
            <p className="text-gray-400 max-w-md mx-auto mb-4">
              Each doubt gets its own tab. No more endless scrolling!
            </p>
            <button
              onClick={() => createNewTab('My First Doubt')}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
            >
              Create Your First Tab
            </button>
          </div>
        ) : activeTab.messages.length === 0 ? (
          <div className="text-center py-12">
            <Bot className="w-16 h-16 mx-auto mb-6 text-gray-500" />
            <h3 className="text-xl font-semibold text-white mb-2">
              Tab: {activeTab.title}
            </h3>
            <p className="text-gray-400 max-w-md mx-auto">
              This tab is dedicated to your doubt about "{activeTab.title}". 
              Ask questions and get focused explanations!
            </p>
          </div>
        ) : (
          activeTab.messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start space-x-4 ${
                message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
              }`}
            >
              {/* Avatar */}
              <div className={`
                flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                ${message.role === 'user' 
                  ? 'bg-primary-600 text-white' 
                  : 'bg-gray-700 text-gray-300'
                }
              `}>
                {message.role === 'user' ? (
                  <User className="w-4 h-4" />
                ) : (
                  <Bot className="w-4 h-4" />
                )}
              </div>

              {/* Message */}
              <div className={`
                flex-1 max-w-4xl
                ${message.role === 'user' ? 'text-right' : ''}
              `}>
                <div className={`
                  inline-block px-4 py-3 rounded-2xl relative group
                  ${message.role === 'user'
                    ? 'bg-primary-600 text-white ml-auto'
                    : 'bg-gray-800 text-gray-100 mr-auto'
                  }
                `}>
                  {message.role === 'assistant' ? (
                    <div className="markdown">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code({ className, children, ...props }: any) {
                            const match = /language-(\w+)/.exec(className || '');
                            const isInline = !match;
                            
                            return !isInline && match ? (
                              <SyntaxHighlighter
                                style={oneDark as any}
                                language={match[1]}
                                PreTag="div"
                                className="rounded-lg !mt-2 !mb-2"
                                {...props}
                              >
                                {String(children).replace(/\n$/, '')}
                              </SyntaxHighlighter>
                            ) : (
                              <code className="bg-gray-700 px-1.5 py-0.5 rounded text-sm" {...props}>
                                {children}
                              </code>
                            );
                          },
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  )}

                  {/* Copy button */}
                  <button
                    onClick={() => handleCopyMessage(message.content, message.id)}
                    className="absolute -top-2 -right-2 p-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200"
                    title="Copy message"
                  >
                    {copiedMessageId === message.id ? (
                      <Check className="w-3 h-3 text-green-400" />
                    ) : (
                      <Copy className="w-3 h-3 text-gray-300" />
                    )}
                  </button>
                </div>

                {/* Timestamp */}
                <div className={`
                  text-xs text-gray-500 mt-1 px-1
                  ${message.role === 'user' ? 'text-right' : 'text-left'}
                `}>
                  {new Date(message.timestamp).toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))
        )}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
              <Bot className="w-4 h-4 text-gray-300" />
            </div>
            <div className="bg-gray-800 px-4 py-3 rounded-2xl">
              <div className="flex items-center space-x-2 text-gray-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Thinking...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-700 p-6">
        <form onSubmit={handleSubmit} className="flex items-end space-x-4">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={activeTab ? `Ask about ${activeTab.title}...` : 'Type your doubt to create a new tab...'}
              className="w-full resize-none bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              rows={Math.min(Math.max(1, input.split('\n').length), 4)}
              disabled={isLoading}
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-3 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-colors"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </form>

        <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
          <span>
            {activeTab 
              ? `Tab: ${activeTab.title} • ${activeTab.messages.length} messages`
              : 'Type to create new tab'
            }
          </span>
          <span>Press Enter to send, Shift+Enter for new line</span>
          <span>{input.length}/2000</span>
        </div>
      </div>
    </div>
  );
}