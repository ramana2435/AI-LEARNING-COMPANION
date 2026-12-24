# 🚀 How to Run ClassRoom Helper Project

## Project Architecture
This project has **2 main components**:

### 1. **DoubtTree Web App** (Frontend + Backend)
- **Frontend**: Next.js React app at `doubttree-web/`
- **Backend**: Built-in Next.js API routes (`/api/chat`)
- **Port**: http://localhost:3000

### 2. **Browser Extension**
- **Files**: `manifest.json`, `content.js`, `background.js`, `sidebar.js`
- **Purpose**: Text selection, OCR, connects to web app

---

## 🎯 Method 1: Quick Start (Recommended)

### Run the startup script:
```bash
# Double-click this file:
START_COMPLETE_PROJECT.bat
```

**This will:**
- ✅ Install dependencies
- ✅ Start DoubtTree web app at localhost:3000
- ✅ Show extension setup instructions
- ✅ Open browser automatically

---

## 🛠️ Method 2: Manual Step-by-Step

### Step 1: Start DoubtTree Web App

1. **Open Command Prompt/Terminal**
2. **Navigate to project:**
   ```bash
   cd "C:\Users\maddili ramana\Desktop\classroom helper CSI\doubttree-web"
   ```

3. **Install dependencies (first time only):**
   ```bash
   npm install
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

5. **Access web app:**
   - Open browser: http://localhost:3000
   - ✅ **Frontend + Backend now running!**

### Step 2: Load Browser Extension

1. **Open Chrome browser**
2. **Go to:** `chrome://extensions/`
3. **Enable "Developer mode"** (toggle in top-right)
4. **Click "Load unpacked"**
5. **Select folder:** `C:\Users\maddili ramana\Desktop\classroom helper CSI`
6. **Extension loads** with manifest.json
7. ✅ **Extension now active!**

---

## 🧪 Testing Your Setup

### DoubtTree Web App Test:
1. **Go to:** http://localhost:3000
2. **Click "Chat"** in sidebar
3. **Test tabbed chat:**
   - Type: `"merge sorting"` → Creates "Merge Sort" tab
   - Type: `"explain oops"` → Creates "OOP Concepts" tab  
   - Type: `"complexity"` → Creates "Complexity Analysis" tab
4. **✅ Each question should create a new tab!**

### Browser Extension Test:
1. **Visit any webpage**
2. **Select some text**
3. **Look for DoubtTree popup**
4. **Use sidebar features:**
   - OCR for images
   - Chat functionality
   - "Open DoubtTree App" button
5. **✅ Extension should connect to web app**

---

## 📁 Project Structure

```
classroom helper CSI/
├── 📱 doubttree-web/          # Web Application
│   ├── src/app/api/chat/      # Backend API routes
│   ├── src/components/        # React components  
│   ├── src/lib/              # Utilities
│   ├── package.json          # Dependencies
│   └── .env.local            # Environment config
├── 🌐 Browser Extension Files:
│   ├── manifest.json         # Extension config
│   ├── content.js           # Page interaction
│   ├── background.js        # Background tasks
│   ├── sidebar.js           # Sidebar functionality
│   └── sidebar.html         # Extension UI
└── 🚀 START_COMPLETE_PROJECT.bat  # Quick startup script
```

---

## 🔧 Backend Details

**Note**: This project uses **Next.js Full-Stack** approach:
- **Frontend**: React components in `/src/components`
- **Backend**: API routes in `/src/app/api/`
- **No separate backend server needed!**

### API Endpoints:
- **Chat API**: `http://localhost:3000/api/chat`
- **Built-in**: Educational responses with programming concepts
- **No external dependencies**: Works offline

---

## ⚡ Quick Commands Reference

```bash
# Start web app
cd doubttree-web
npm run dev

# Check if running
curl http://localhost:3000

# Stop server (Ctrl+C in terminal)

# Reinstall dependencies (if needed)
npm install
```

---

## 🎉 Success Indicators

### ✅ **Everything Working When:**

**Web App:**
- ✅ Accessible at http://localhost:3000
- ✅ Chat creates new tab for each question
- ✅ No console errors (F12 to check)

**Extension:**
- ✅ Shows in chrome://extensions/
- ✅ Text selection shows DoubtTree popup
- ✅ Sidebar opens and functions work
- ✅ "Open DoubtTree App" connects to localhost:3000

**Integration:**
- ✅ Extension can transfer data to web app
- ✅ OCR functionality works
- ✅ Chat responses are educational and helpful

---

## 🔥 Ready to Go!

**Your improved tabbed chat system is now ready for testing with aggressive tab creation - every question gets its own tab! 🚀**