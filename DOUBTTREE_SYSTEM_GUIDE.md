# DoubtTree Complete System Guide

## 🎯 System Architecture

Your DoubtTree project is a **Next.js Full-Stack Application** - this means:
- **No separate backend server needed!**
- Frontend and backend run together on one port
- All API endpoints are served by Next.js

---

## 🏗️ Project Structure

```
doubttree-web/
├── src/
│   ├── app/
│   │   ├── page.tsx           ← Frontend Home Page
│   │   ├── api/               ← Backend API Routes
│   │   │   └── chat/
│   │   │       └── route.ts   ← Chat API Endpoint
│   │   └── topic/
│   │       └── page.tsx       ← Topic Page
│   ├── components/            ← React Components
│   │   └── views/
│   │       └── EnhancedQuizView.tsx  ← Quiz System
│   ├── store/                 ← State Management (Zustand)
│   └── types/                 ← TypeScript Types
└── package.json               ← Dependencies & Scripts
```

---

## 🚀 How to Run the Complete System

### Method 1: Double-Click Bat File (Easiest)
1. Find `START_COMPLETE_DOUBTTREE.bat` in your project folder
2. Double-click it
3. Wait for: `✓ Ready on http://localhost:3000`
4. Open browser to `http://localhost:3000`

### Method 2: Command Line
```bash
cd "c:\Users\maddili ramana\Desktop\classroom helper CSI\doubttree-web"
npm run dev
```

### Method 3: Production Build (For Deployment)
```bash
cd doubttree-web
npm run build
npm start
```

---

## 🌐 Available Endpoints

Once running on `http://localhost:3000`:

### Frontend Routes
- `/` - Home page
- `/topic` - Topic-specific view
- All interactive UI (Chat, Quiz, Notes, etc.)

### Backend API Routes
- `/api/chat` - POST - AI chat completions (Groq)
- `/api/sync/receive` - GET - Sync data from extension
- Add more as needed in `src/app/api/`

---

## 🔑 Environment Setup

Your `.env.local` file should contain:
```env
GROQ_API_KEY=your_groq_api_key_here
```

To set up:
1. Get API key from https://console.groq.com
2. Create/edit `doubttree-web/.env.local`
3. Add: `GROQ_API_KEY=gsk_...your_key...`
4. Restart the server

---

## 📦 What's Included

### Frontend Features
- ✅ AI Chat Interface
- ✅ Note Taking System
- ✅ Flashcards
- ✅ **Enhanced Quiz System** (with question count selector)
- ✅ Knowledge Graph Visualization
- ✅ Analytics Dashboard
- ✅ Search Functionality
- ✅ Topic Management

### Backend Features
- ✅ Groq AI Integration (Chat API)
- ✅ Data Persistence (Browser Storage)
- ✅ Sync with Browser Extension
- ✅ State Management (Zustand)

---

## 🔧 Available Commands

From the `doubttree-web` folder:

```bash
npm run dev        # Start development server (port 3000)
npm run build      # Build for production
npm start          # Run production build
npm run lint       # Check code quality
npm run type-check # TypeScript type checking
```

---

## 🐛 Troubleshooting

### Port 3000 Already in Use
```bash
# Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <process_id> /F

# Or use alternative port
set PORT=3001 && npm run dev
```

### Dependencies Issues
```bash
cd doubttree-web
rm -rf node_modules
rm package-lock.json
npm install
```

### API Key Issues
1. Check `.env.local` exists in `doubttree-web/`
2. Verify `GROQ_API_KEY=gsk_...` format
3. Restart server after adding key

### Build Errors
```bash
cd doubttree-web
npm run type-check  # Check TypeScript errors
npm run lint        # Check linting errors
```

---

## 🎓 How the Backend Works

### API Route Example
File: `src/app/api/chat/route.ts`

```typescript
export async function POST(req: Request) {
  // This is your backend endpoint!
  const { messages } = await req.json();
  
  // Call Groq API
  const response = await fetch('https://api.groq.com/...', {
    headers: { 'Authorization': `Bearer ${process.env.GROQ_API_KEY}` }
  });
  
  return new Response(response.body);
}
```

Accessed from frontend as:
```typescript
fetch('/api/chat', {
  method: 'POST',
  body: JSON.stringify({ messages })
});
```

---

## 📊 System Status Check

### Is Everything Running?
1. Open `http://localhost:3000` - Should see DoubtTree UI
2. Open browser console (F12)
3. Check for errors
4. Navigate to Quiz section
5. Try generating a quiz

### API Health Check
Open browser console and run:
```javascript
fetch('/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    messages: [{ role: 'user', content: 'test' }]
  })
}).then(r => console.log('API Status:', r.status));
```

Should return: `API Status: 200`

---

## 🚦 Current Status

- ✅ Next.js server runs on port 3000
- ✅ Frontend and backend integrated
- ✅ AI chat endpoint working
- ✅ Quiz system enhanced with:
  - Question count selector (5/10/15/20)
  - Dynamic timer (1 min per question)
  - Scrollable interface
- ✅ Groq AI integration active
- ✅ State persistence working

---

## 📝 Quick Reference

| What | Command | Port |
|------|---------|------|
| Start Dev Server | `npm run dev` | 3000 |
| Access Frontend | Browser → `http://localhost:3000` | 3000 |
| Access API | `http://localhost:3000/api/*` | 3000 |
| Stop Server | Press `Ctrl+C` in terminal | - |

---

## 🎯 Next Steps

1. **Start the server**: Double-click `START_COMPLETE_DOUBTTREE.bat`
2. **Open browser**: Go to `http://localhost:3000`
3. **Test Quiz**: Click Quiz → Select question count → Generate
4. **Check API**: Open browser console, verify no errors

---

**Remember:** When you run `npm run dev`, you're running the ENTIRE system - frontend, backend, and all APIs together! 🚀
