# 🎓 CLASS NOTES MODE - Implementation Plan

## ⚠️ CRITICAL REQUIREMENTS

### 1. **DO NOT BREAK EXISTING FEATURES**
- Keep all existing extension functionality intact
- Floating button, sidebar, OCR, explanations must continue working
- Existing DoubtTree sync must remain functional
- No removal of existing code without careful analysis

### 2. **MANDATORY LANGUAGE SUPPORT**
- User MUST select output language before generation
- Notes MUST be generated in the selected language
- Technical terms, formulas, code preserved
- Support: English, Telugu, Hindi, Tamil, Kannada, Malayalam

### 3. **FREE/OPEN-SOURCE PRIORITY**
- Use existing Groq integration
- Browser-native APIs where possible
- No expensive paid services
- Keep API keys server-side only

## 📋 ARCHITECTURE ANALYSIS

### Current Project Structure

**Browser Extension:**
- `manifest.json` - Chrome Extension v3
- `content.js` - Page interaction, floating button
- `sidebar.js` - Sidebar UI logic
- `sidebar.html` - Sidebar HTML
- `background.js` - Service worker
- Uses: Chrome Storage, Runtime messaging

**Web Application:**
- Next.js 14 + React + TypeScript
- Zustand for state management
- IndexedDB for local storage
- Groq API integration (server-side)
- Existing features: Chat, Notes, Flashcards, Quiz, Knowledge Graph

### Existing Features to Preserve
✅ Floating DoubtTree button (draggable)
✅ Sidebar (tabs: Board, Chat, Notes)
✅ OCR functionality  
✅ Text explanation
✅ Ask Doubt workflow
✅ DoubtTree sync
✅ Groq AI integration
✅ All existing UI components

## 🎯 IMPLEMENTATION PHASES

### **PHASE 1: Foundation (Current Status Check)**
**Status:** ✅ COMPLETED

Tasks:
- [x] Inspect existing architecture
- [x] Review manifest.json
- [x] Analyze content.js, sidebar.js
- [x] Review doubttree-web structure
- [x] Check Groq integration
- [x] Understand storage mechanisms

### **PHASE 2: Extension UI Enhancement**
**Target:** Add Class Notes tab to sidebar without breaking existing tabs

**Tasks:**
1. Add new tab button to sidebar.html
2. Create Class Notes tab pane HTML
3. Add language selector dropdown
4. Add Start/Stop Class Notes buttons
5. Create active session UI
6. Add progress indicators
7. Maintain existing tab switching logic

**Files to Modify:**
- `sidebar.html` - Add new tab
- `sidebar.css` - Style Class Notes section
- `sidebar.js` - Add tab switching, button handlers

**Safety Checks:**
- Test all existing tabs still work
- Verify OCR still functions
- Confirm chat history persists
- Check explanation feature

### **PHASE 3: Class Session Management (Extension)**
**Target:** Capture lecture context during active session

**Tasks:**
1. Create ClassSession data structure
2. Implement session start/stop logic
3. Add speech capture hooks (browser-supported only)
4. Implement frame capture for slides/boards
5. Add OCR processing for captured frames
6. Track selected text during session
7. Store chunks in IndexedDB
8. Send data to backend when session ends

**New Files:**
- `class-session-manager.js` - Session state management
- `lecture-capture.js` - Speech/frame capture logic

**Files to Modify:**
- `sidebar.js` - Session control integration
- `content.js` - Frame capture integration
- `extension-storage.js` - Add ClassSession storage

**Safety Checks:**
- Existing OCR continues working
- Storage doesn't interfere with existing data
- No performance impact when Class Notes inactive

### **PHASE 4: Backend API (DoubtTree Web)**
**Target:** Process lecture data and generate notes

**Tasks:**
1. Create ClassSession database model
2. Add API routes for session management
3. Implement speech transcription (free-tier)
4. Implement frame OCR processing
5. Create lecture context merger
6. Implement AI note generation with language support
7. Add PDF generation
8. Create quiz/revision generation

**New Files:**
- `src/app/api/class-sessions/route.ts` - CRUD operations
- `src/app/api/class-sessions/[id]/generate-notes/route.ts`
- `src/app/api/class-sessions/[id]/pdf/route.ts`
- `src/lib/lecture-processor.ts` - Core processing logic
- `src/lib/speech-transcription.ts` - Speech-to-text
- `src/lib/frame-ocr.ts` - Visual text extraction
- `src/types/class-session.ts` - TypeScript types

**Files to Modify:**
- `src/store/app-store.ts` - Add ClassSession state
- `src/types/index.ts` - Add new types

**Safety Checks:**
- Existing API routes still functional
- Groq integration doesn't interfere with existing features
- Database migrations don't break existing data

### **PHASE 5: Web UI (DoubtTree Web)**
**Target:** Display class notes beautifully

**Tasks:**
1. Create ClassSessionsView component
2. Create ClassNoteView component (display generated notes)
3. Add language display/filtering
4. Integrate with existing sidebar navigation
5. Add PDF download UI
6. Add quiz/revision generation buttons
7. Mobile responsive design

**New Files:**
- `src/components/views/ClassSessionsView.tsx`
- `src/components/views/ClassNoteView.tsx`
- `src/components/ClassSessionCard.tsx`

**Files to Modify:**
- `src/components/layout/Sidebar.tsx` - Add Class Sessions link
- `src/app/page.tsx` - Add Class Sessions to view switcher

**Safety Checks:**
- Existing views (Chat, Notes, Quiz, etc.) still functional
- Navigation doesn't break
- Mobile layout intact

### **PHASE 6: Language Implementation**
**Target:** Ensure multi-language support works correctly

**Tasks:**
1. Create language configuration
2. Update AI prompts with language instructions
3. Test note generation in each language
4. Verify technical term preservation
5. Test PDF generation in multiple languages

**New Files:**
- `src/lib/language-config.ts` - Language definitions

**Testing Matrix:**
- [ ] English → English notes
- [ ] English → Telugu notes
- [ ] English → Hindi notes
- [ ] English → Tamil notes
- [ ] Verify formulas preserved
- [ ] Verify code preserved
- [ ] Verify technical terms handled correctly

### **PHASE 7: Integration & Sync**
**Target:** Connect extension with backend seamlessly

**Tasks:**
1. Implement session sync from extension to backend
2. Add offline support with retry queue
3. Implement duplicate prevention
4. Add progress tracking
5. Handle errors gracefully

**Files to Modify:**
- `extension-sync-manager.js` - Add ClassSession sync
- Backend API routes - Add idempotent operations

**Safety Checks:**
- Existing DoubtTree sync still works
- Existing doubts still sync
- No duplicate data creation

### **PHASE 8: Testing & Validation**
**Target:** Comprehensive testing of all functionality

**Test Scenarios:**
1. Start Class Notes without breaking existing features
2. Capture lecture content (speech + OCR)
3. End session and generate notes
4. Verify language selection works
5. Test with different lecture sources
6. Test offline behavior
7. Test error handling
8. Test existing doubt workflow during active session
9. Test PDF download
10. Test quiz generation

**Files to Create:**
- `CLASS_NOTES_TEST_GUIDE.md`
- Test HTML files for various scenarios

### **PHASE 9: Documentation**
**Target:** Complete user and developer documentation

**Documents to Create:**
1. `CLASS_NOTES_USER_GUIDE.md` - How to use the feature
2. `CLASS_NOTES_API_DOCS.md` - API documentation
3. `CLASS_NOTES_ARCHITECTURE.md` - Technical architecture
4. `LANGUAGE_SUPPORT_GUIDE.md` - Language implementation details

## 🔧 TECHNICAL SPECIFICATIONS

### Data Structures

**ClassSession:**
```typescript
interface ClassSession {
  localSessionId: string;        // Client-generated UUID
  backendSessionId?: string;     // Server-assigned ID
  workspaceId?: string;
  topicId?: string;
  title: string;
  sourceUrl: string;
  videoTitle?: string;
  sourceType: 'youtube' | 'lms' | 'recorded' | 'live' | 'other';
  selectedLanguage: string;      // 'en', 'te', 'hi', 'ta', 'kn', 'ml'
  languageName: string;          // 'English', 'Telugu', etc.
  startedAt: number;
  endedAt?: number;
  duration?: number;
  speechChunks: SpeechChunk[];
  ocrChunks: OCRChunk[];
  selectedTextChunks: SelectedTextChunk[];
  structuredNotes?: StructuredNotes;
  topics?: string[];
  status: 'active' | 'processing' | 'completed' | 'failed';
  syncStatus: 'pending' | 'syncing' | 'synced' | 'failed';
  createdAt: number;
  updatedAt: number;
}

interface SpeechChunk {
  timestamp: number;
  source: 'speech';
  text: string;
}

interface OCRChunk {
  timestamp: number;
  source: 'ocr';
  text: string;
  confidence?: number;
  frameReference?: string;
}

interface SelectedTextChunk {
  timestamp: number;
  source: 'selected_text';
  text: string;
}

interface StructuredNotes {
  overview: string;
  topics: TopicNote[];
  keyTakeaways: string[];
  quickRevision: string;
  importantQuestions: string[];
  practiceQuestions: Question[];
  suggestedRevision: string[];
}

interface TopicNote {
  title: string;
  introduction: string;
  mainConcepts: string[];
  definitions: Record<string, string>;
  importantPoints: string[];
  explanation: string;
  examples: string[];
  formulas: string[];
  code: string[];
  terminology: Record<string, string>;
  commonConfusions: string[];
  summary: string;
}
```

### Storage Schema

**IndexedDB (Extension):**
- Store: `classSessions`
- Key: `localSessionId`
- Indexes: `startedAt`, `status`, `syncStatus`

**Backend Database:**
- Table/Collection: `class_sessions`
- Fields: All ClassSession fields
- Relations: Links to `topics`, `workspaces`, `doubts`

### API Routes

```typescript
POST   /api/class-sessions
POST   /api/class-sessions/:id/chunks
POST   /api/class-sessions/:id/end
GET    /api/class-sessions/:id
GET    /api/class-sessions/:id/status
POST   /api/class-sessions/:id/generate-notes
POST   /api/class-sessions/:id/sync
GET    /api/class-sessions/:id/pdf
POST   /api/class-sessions/:id/quiz
POST   /api/class-sessions/:id/revision
```

### AI Prompt Template

```
You are an expert educational assistant generating structured class notes.

CRITICAL INSTRUCTIONS:
1. Generate ALL explanatory content in {{selectedLanguage}}
2. Preserve technical terminology, formulas, mathematical notation, code, algorithms
3. Do not translate programming syntax or mathematical expressions
4. Use only the provided lecture context - do not invent information
5. If information is insufficient, explicitly state that

Lecture Context:
{{combinedContext}}

Selected Output Language: {{languageName}} ({{languageCode}})

Generate structured educational notes following this format:
[Structure specification...]
```

## 🎨 UI/UX Design

### Sidebar - Class Notes Tab

```
┌──────────────────────────────────┐
│ [Board] [Chat] [Notes] [Class]  │ ← New tab
├──────────────────────────────────┤
│                                  │
│  📚 CLASS NOTES MODE             │
│                                  │
│  Output Language:                │
│  ┌────────────────────────────┐ │
│  │ Telugu ▼                   │ │
│  └────────────────────────────┘ │
│                                  │
│  ┌────────────────────────────┐ │
│  │  ▶ Start Class Notes       │ │
│  └────────────────────────────┘ │
│                                  │
│  Recent Sessions:                │
│  • Data Structures (2h ago)      │
│  • Machine Learning (1d ago)     │
│                                  │
└──────────────────────────────────┘
```

### Active Session UI

```
┌──────────────────────────────────┐
│ 🔴 CLASS NOTES ACTIVE            │
│                                  │
│ Speech: ✓ Active                 │
│ Visual: ✓ Capturing              │
│ OCR: ✓ Processing                │
│ Language: Telugu                 │
│ Duration: 00:32:15               │
│                                  │
│ Captured:                        │
│ • 45 speech segments             │
│ • 12 slides extracted            │
│ • 3 manually selected texts      │
│                                  │
│ ┌────────────────────────────┐  │
│ │ ⏹ End Class & Generate Notes││
│ └────────────────────────────┘  │
└──────────────────────────────────┘
```

## 🚀 IMPLEMENTATION STATUS

### Current Phase: PHASE 1 - COMPLETED ✅

**Next Steps:**
1. Begin PHASE 2 - Extension UI Enhancement
2. Add Class Notes tab to sidebar
3. Test existing functionality remains intact

## ⚠️ CRITICAL WARNINGS

1. **DO NOT proceed to next phase until current phase is tested**
2. **ALWAYS test existing features after each change**
3. **NEVER remove existing code without understanding its purpose**
4. **KEEP API keys server-side only**
5. **TEST language generation thoroughly - this is mandatory**

## 📝 NOTES

- This is an ADDITIVE feature - existing code must remain functional
- Language support is COMPULSORY - not optional
- Use existing Groq integration - don't add new AI providers
- Free/open-source priority for all new dependencies
- Test incrementally after each phase

---

**Implementation Start Date:** [Current Date]
**Expected Completion:** Phased rollout, test each phase before proceeding
**Risk Level:** HIGH (major feature, must not break existing functionality)
