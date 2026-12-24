# 🌳 DoubtTree AI - Web Application

A modern Next.js web application that receives and processes learning data from the ClassRoom Helper browser extension, creating organized knowledge trees with AI-powered assistance.

## 🎯 **Project Overview**

DoubtTree AI is the web counterpart to the ClassRoom Helper browser extension. When students highlight text in educational content and click "Open in DoubtTree," this application:

1. **Receives transfer data** via deep linking with unique transfer IDs
2. **Creates organized topics** with parent-child hierarchy
3. **Provides AI chat assistance** for deeper learning
4. **Manages notes, flashcards, and quizzes** for comprehensive study
5. **Offers offline-first storage** with IndexedDB persistence

## 🚀 **Quick Start**

### Prerequisites
- Node.js 18+ and npm/yarn
- Modern web browser

### Installation
```bash
cd doubttree-web
npm install
npm run dev
```

The application will be available at `http://localhost:3000`

### Production Build
```bash
npm run build
npm start
```

## 🏗️ **Architecture**

### **Tech Stack**
- **Framework:** Next.js 14 with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State Management:** Zustand with IndexedDB persistence
- **UI Components:** Custom components with Lucide icons
- **Markdown:** React Markdown with syntax highlighting
- **Storage:** IndexedDB for offline-first functionality

### **Project Structure**
```
doubttree-web/
├── src/
│   ├── app/                 # Next.js App Router pages
│   │   ├── layout.tsx       # Root layout with metadata
│   │   ├── page.tsx         # Home page with transfer handling
│   │   └── topic/page.tsx   # Deep link topic handler
│   ├── components/
│   │   ├── layout/          # Layout components
│   │   │   ├── MainLayout.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── TopBar.tsx
│   │   ├── views/           # Main application views
│   │   │   ├── ChatView.tsx
│   │   │   ├── NotesView.tsx
│   │   │   ├── FlashcardsView.tsx
│   │   │   ├── QuizView.tsx
│   │   │   ├── GraphView.tsx
│   │   │   └── SearchView.tsx
│   │   ├── WelcomeScreen.tsx
│   │   ├── LoadingScreen.tsx
│   │   └── ErrorScreen.tsx
│   ├── store/
│   │   └── app-store.ts     # Zustand store with IndexedDB
│   ├── types/
│   │   └── index.ts         # TypeScript type definitions
│   └── lib/                 # Utility functions
├── public/                  # Static assets
└── config files             # Next.js, Tailwind, TypeScript configs
```

## 🔗 **Browser Extension Integration**

### **Deep Link Format**
The application handles deep links from the browser extension:

```
https://doubttree.ai/topic/{parentTopic}/{childTopic}?source=extension&transferId={id}&timestamp={time}&platform={platform}
```

**Example:**
```
https://doubttree.ai/topic/Algorithms/Priority%20Queue?source=extension&transferId=dt_1703123456789_abc123&timestamp=1703123456789&platform=YouTube
```

### **Transfer Data Structure**
When the extension sends data, it includes:

```typescript
interface DoubtTreeTransfer {
  transferId: string;
  parentTopic: string;
  childTopic: string;
  selectedText: string;
  boardContent?: string;
  chatHistory?: ChatMessage[];
  source: {
    url: string;
    title: string;
    platform: string;
    videoContext?: {
      currentTime: number;
      duration: number;
      videoId?: string;
    };
  };
  validation: {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  };
}
```

### **Data Flow**
1. **Extension Transfer:** Browser extension prepares comprehensive transfer package
2. **Deep Link:** Opens web app with encoded topic hierarchy and transfer ID
3. **Data Retrieval:** Web app fetches transfer data using transfer ID
4. **Topic Creation:** Automatically creates topic with full context
5. **AI Integration:** Initializes independent AI memory for the topic

## 🎮 **Core Features**

### **1. Intelligent Topic Management**
- **Hierarchical Organization:** Parent-child topic relationships
- **Auto-Creation:** Topics created automatically from extension transfers
- **Context Preservation:** Full source context (video timestamps, platform info)
- **Independent Memory:** Each topic has isolated AI conversation history

### **2. AI Chat Assistant**
- **Context-Aware:** Uses board content and transfer context for responses
- **Markdown Support:** Rich text formatting with code highlighting
- **Message History:** Persistent conversation per topic
- **Copy Functionality:** Easy copying of AI responses

### **3. Smart Notes System**
- **Multiple Types:** Summary, Definition, Example, Question, Insight
- **Markdown Editor:** Rich text editing with live preview
- **Search & Filter:** Find notes by content and type
- **Auto-Organization:** Categorized storage and retrieval

### **4. Flashcard Learning**
- **Spaced Repetition:** Track review frequency and accuracy
- **Study Modes:** Grid view for management, study mode for learning
- **Progress Tracking:** Performance analytics and success rates
- **Instant Creation:** Generate cards from notes or chat content

### **5. Global Search**
- **Universal Search:** Find content across all topics
- **Multiple Types:** Search notes, messages, flashcards, topic names
- **Smart Filtering:** Filter by content type and sort by relevance/date
- **Quick Navigation:** Click results to jump to source topic

### **6. Offline-First Storage**
- **IndexedDB Backend:** Persistent local storage without server dependency
- **Automatic Sync:** Changes saved immediately to local database
- **Export/Import:** Topic packs for peer sharing
- **Data Persistence:** No data loss between sessions

## 🎨 **UI/UX Design**

### **Design System**
- **Dark Theme:** Consistent with browser extension aesthetic
- **Glassmorphism:** Modern glass-card effects with backdrop blur
- **Purple Gradient:** Primary brand colors matching extension
- **Responsive Layout:** Mobile-first design with desktop optimization

### **Navigation**
- **Collapsible Sidebar:** Topic hierarchy and navigation
- **Tab System:** Chat, Notes, Flashcards, Quiz, Graph, Search
- **Breadcrumbs:** Topic hierarchy navigation in top bar
- **Quick Actions:** Keyboard shortcuts and contextual buttons

### **Animations**
- **Smooth Transitions:** 300ms cubic-bezier animations
- **Loading States:** Skeleton screens and progress indicators
- **Interactive Feedback:** Hover effects and click animations
- **Page Transitions:** Smooth view switching

## 🔧 **Development**

### **State Management**
The app uses Zustand for predictable state management:

```typescript
// Topic creation
const topic = addTopic({
  name: 'Machine Learning',
  description: 'Learning about ML concepts',
  parentTopicId: 'Computer Science',
});

// Add content
addMessage(topic.id, { role: 'user', content: 'What is ML?' });
addNote(topic.id, { title: 'ML Definition', content: '...', type: 'definition' });
addFlashcard(topic.id, { front: 'What is ML?', back: 'Machine Learning is...' });
```

### **Storage Persistence**
Data automatically persists to IndexedDB:

```typescript
// Automatic persistence via Zustand middleware
const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({ /* store implementation */ }),
    {
      name: 'doubttree-app-store',
      storage: createJSONStorage(() => indexedDBStorage),
    }
  )
);
```

### **Error Handling**
Comprehensive error boundaries and fallback states:

```typescript
// Transfer error handling with fallback
try {
  const topic = await processTransfer(transferId);
} catch (error) {
  // Create fallback topic without transfer data
  const fallbackTopic = addTopic({
    name: childTopic,
    description: `Topic created from extension (transfer failed)`,
    tags: ['extension-fallback'],
  });
}
```

## 🚀 **Deployment**

### **Vercel Deployment (Recommended)**
```bash
npm install -g vercel
vercel --prod
```

### **Custom Deployment**
```bash
npm run build
npm start
```

### **Environment Variables**
```bash
# Optional: Analytics and tracking
GOOGLE_VERIFICATION_ID=your_verification_id

# Optional: API endpoints for server features
NEXT_PUBLIC_API_URL=https://api.doubttree.ai
```

## 🔮 **Roadmap**

### **Phase 1: Core Foundation** ✅
- [x] Basic topic management
- [x] AI chat integration
- [x] Notes and flashcards
- [x] Browser extension integration
- [x] Offline storage

### **Phase 2: Advanced Features** 🚧
- [ ] Auto-generated quizzes with AI
- [ ] Interactive knowledge graph
- [ ] Advanced spaced repetition
- [ ] Collaboration features
- [ ] Mobile app integration

### **Phase 3: AI Enhancement** 🔮
- [ ] Custom AI model training
- [ ] Voice interaction support
- [ ] Image and document analysis
- [ ] Personalized learning paths
- [ ] Performance analytics

## 🤝 **Integration Points**

### **Browser Extension → Web App**
1. **Transfer Preparation:** Extension packages rich context data
2. **Deep Link Generation:** Creates URL with encoded topic hierarchy
3. **Data Persistence:** Stores transfer data with 24-hour expiration
4. **Topic Creation:** Web app processes transfer and creates topic
5. **Context Integration:** Full source context preserved in topic

### **Web App → Browser Extension**
1. **Original Source Links:** Click to return to source video/course
2. **Timestamp Navigation:** Jump to exact video timestamp
3. **Platform Integration:** Maintain connection to learning platform
4. **Progress Sync:** Share learning progress back to extension

## 📝 **API Reference**

### **Topic Management**
```typescript
// Create topic
addTopic(data: Omit<Topic, 'id' | 'createdAt' | 'updatedAt'>): Topic

// Update topic
updateTopic(id: string, updates: Partial<Topic>): void

// Delete topic
deleteTopic(id: string): void
```

### **Content Management**
```typescript
// Add message
addMessage(topicId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>): void

// Add note
addNote(topicId: string, note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Note

// Add flashcard
addFlashcard(topicId: string, card: Omit<Flashcard, 'id' | 'createdAt'>): Flashcard
```

### **Transfer Processing**
```typescript
// Process extension transfer
processTransfer(transferId: string): Promise<Topic | null>

// Set transfer data
setTransferData(data: DoubtTreeTransfer | undefined): void
```

## 🏆 **Status: Module 2A Complete**

The DoubtTree web application foundation is now complete with:

✅ **Full Next.js application structure**
✅ **Comprehensive TypeScript type system**
✅ **Modern UI with Tailwind CSS and glassmorphism**
✅ **Zustand state management with IndexedDB persistence**
✅ **Deep link handling for browser extension integration**
✅ **Complete view system (Chat, Notes, Flashcards, etc.)**
✅ **Error handling and loading states**
✅ **Responsive design and accessibility**
✅ **Production-ready configuration**

**Next:** Module 2B - Automatic Topic Creation and Advanced Features