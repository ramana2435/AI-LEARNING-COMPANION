'use client';

import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '@/store/app-store';
import { Send, Bot, User, Loader2, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

export function ChatView() {
  const { currentTopic, addMessage, updateMessage } = useAppStore();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentTopic?.chatHistory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !currentTopic || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setIsLoading(true);

    // Add user message
    addMessage(currentTopic.id, {
      role: 'user',
      content: userMessage,
    });

    try {
      // Get educational response immediately
      console.log('ChatView: Getting response for:', userMessage);
      const response = getDirectEducationalResponse(userMessage);
      
      // Add assistant message with actual response
      addMessage(currentTopic.id, {
        role: 'assistant',
        content: response,
      });
      
      console.log('ChatView: Response added successfully');
    } catch (error) {
      console.error('Chat error:', error);
      addMessage(currentTopic.id, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getDirectEducationalResponse = (message: string): string => {
    const lowerMessage = message.toLowerCase();
    
    console.log('ChatView: Generating response for:', lowerMessage);
    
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

## Real-World Example:
Think of sorting two sorted decks of cards by repeatedly comparing the top cards and taking the smaller one.

**Would you like me to explain the merge step in more detail or show you how it compares to other sorting algorithms?**`;
    }
    
    // General sorting
    if (lowerMessage.includes('sort')) {
      return `# Sorting Algorithms Overview

## Common Sorting Algorithms:

### 1. **Bubble Sort**
- **Time**: O(n²)
- **Method**: Compare adjacent elements and swap if needed
- **Best for**: Educational purposes, very small datasets

### 2. **Quick Sort**
- **Time**: O(n log n) average, O(n²) worst case
- **Method**: Partition around a pivot element
- **Best for**: General-purpose sorting, good average performance

### 3. **Merge Sort**
- **Time**: O(n log n) guaranteed
- **Method**: Divide-and-conquer approach
- **Best for**: Large datasets, when stability is needed

### 4. **Heap Sort**
- **Time**: O(n log n)
- **Method**: Build heap, repeatedly extract maximum
- **Best for**: When consistent performance is crucial

## Quick Comparison Table:
| Algorithm | Time (Avg) | Space | Stable | In-Place |
|-----------|------------|-------|---------|----------|
| Bubble    | O(n²)      | O(1)  | Yes     | Yes      |
| Quick     | O(n log n) | O(log n) | No   | Yes      |
| Merge     | O(n log n) | O(n)  | Yes     | No       |
| Heap      | O(n log n) | O(1)  | No      | Yes      |

**Which sorting algorithm would you like me to explain in detail?**`;
    }
    
    // Data structures
    if (lowerMessage.includes('data structure') || lowerMessage.includes('array')) {
      return `# Data Structures Overview

## What are Data Structures?
Data structures are ways to organize and store data so it can be accessed and modified efficiently.

## Common Data Structures:

### **Arrays**
- **Access**: O(1) by index
- **Search**: O(n) linear search
- **Insert/Delete**: O(n) in middle, O(1) at end
- **Use cases**: When you need indexed access

### **Linked Lists**
- **Access**: O(n) traversal needed
- **Insert/Delete**: O(1) if you have the node
- **Use cases**: Frequent insertions/deletions

### **Stacks** (LIFO - Last In, First Out)
- **Operations**: Push, Pop, Peek
- **Use cases**: Function calls, undo operations, expression evaluation

### **Queues** (FIFO - First In, First Out)  
- **Operations**: Enqueue, Dequeue, Front
- **Use cases**: Task scheduling, breadth-first search

### **Trees**
- **Binary Search Trees**: O(log n) search, insert, delete (balanced)
- **Use cases**: Hierarchical data, searching, sorting

### **Hash Tables**
- **Average**: O(1) insert, delete, search
- **Use cases**: Fast lookups, caches, databases

**Which data structure would you like me to explain in more detail?**`;
    }
    
    // Recursion
    if (lowerMessage.includes('recursion')) {
      return `# Recursion in Programming

## What is Recursion?
Recursion is when a **function calls itself** to solve a smaller version of the same problem.

## Key Components:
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

## How Recursion Works:
\`\`\`
factorial(5)
└─ 5 * factorial(4)
   └─ 4 * factorial(3)
      └─ 3 * factorial(2)
         └─ 2 * factorial(1)
            └─ 1 (base case reached)
\`\`\`

## Common Recursive Problems:
- **Mathematical**: Factorial, Fibonacci, power calculations
- **Data Structures**: Tree traversals, graph searches
- **Algorithms**: Merge sort, quick sort, binary search
- **Problem Solving**: Tower of Hanoi, maze solving

## Recursion vs Iteration:
| Aspect | Recursion | Iteration |
|--------|-----------|-----------|
| **Readability** | Often cleaner | More verbose |
| **Memory Usage** | Higher (call stack) | Lower |
| **Performance** | Can be slower | Usually faster |
| **Problem Types** | Tree-like problems | Sequential problems |

**Would you like to see more recursive examples or learn about tail recursion optimization?**`;
    }
    
    // Default response
    return `# Learning About: "${message}"

## I'm your AI tutor! 🎓

I can help explain programming concepts, algorithms, and computer science topics.

## Popular Topics I Cover:
- **Sorting Algorithms**: Merge sort, quick sort, bubble sort
- **Data Structures**: Arrays, linked lists, trees, hash tables
- **Programming Concepts**: Recursion, loops, functions
- **Algorithm Analysis**: Time complexity, space complexity

## Try asking me:
- "Explain merge sort algorithm"
- "What is recursion?"
- "How do arrays work?"
- "Compare sorting algorithms"

**What programming concept would you like to learn about?**`;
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

  if (!currentTopic) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400">
        <div className="text-center">
          <Bot className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Select a topic to start chatting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-900">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {currentTopic.chatHistory.length === 0 ? (
          <div className="text-center py-12">
            <Bot className="w-16 h-16 mx-auto mb-6 text-gray-500" />
            <h3 className="text-xl font-semibold text-white mb-2">
              Welcome to {currentTopic.name}!
            </h3>
            <p className="text-gray-400 max-w-md mx-auto">
              I'm here to help you learn about {currentTopic.name}. 
              Ask me anything - explanations, examples, or clarifications!
            </p>
          </div>
        ) : (
          currentTopic.chatHistory.map((message) => (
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
              placeholder={`Ask me anything about ${currentTopic.name}...`}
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
          <span>Press Enter to send, Shift+Enter for new line</span>
          <span>{input.length}/2000</span>
        </div>
      </div>
    </div>
  );
}