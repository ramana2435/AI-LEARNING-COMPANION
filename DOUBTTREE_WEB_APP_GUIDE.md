# 🌐 DoubtTree Web App Setup Guide

## 🎯 Issue Resolved
**Problem**: "localhost refused to connect" when clicking DoubtTree button  
**Cause**: DoubtTree web application was not running  
**Solution**: Start the web app server before using DoubtTree features

## ✅ Current Status
✅ **DoubtTree web app is now running** on http://localhost:3000  
✅ **Extension button will work** - try clicking it now!  
✅ **Auto-start script created** for easy future use

## 🚀 How to Start DoubtTree Web App

### **Method 1: Quick Start (Recommended)**
```
1. Double-click "START_DOUBTTREE.bat" in your extension folder
2. Wait for "Ready in X.Xs" message  
3. Keep the window open (don't close it!)
4. DoubtTree is now available at http://localhost:3000
```

### **Method 2: Manual Start**
```
1. Open Command Prompt or Terminal
2. Navigate to: doubttree-web folder
3. Run: npm run dev
4. Wait for server to start
5. Look for "Ready" message
```

### **Method 3: From Kiro (Current)**
The web app is already running via Kiro's process management.

## 📋 Understanding the Setup

### **What DoubtTree Web App Provides:**
- **Structured Learning Platform** - Organized topic hierarchy
- **Parent-Child Topics** - Logical learning progression  
- **AI-Powered Insights** - Enhanced learning analytics
- **Knowledge Graphs** - Visual learning connections
- **Study Management** - Notes, flashcards, and progress tracking

### **How Extension Connects:**
```
Browser Extension → localhost:3000 → DoubtTree Web App

Extension Features:
├── 🌳 Quick Access Button → Opens web app directly
├── 📝 Text Selection → Creates structured topics  
├── 🔗 Data Transfer → Sends selected content
└── 🎯 Context Sharing → Provides learning context
```

## 🔧 Technical Details

### **Web App Requirements:**
- **Node.js** - JavaScript runtime (already installed)
- **Next.js** - React framework for the web app
- **Port 3000** - Default development server port
- **NPM** - Package manager for dependencies

### **Extension Integration:**
- **Smart Detection** - Checks if web app is running
- **Helpful Errors** - Shows setup instructions if not running
- **Automatic Opening** - Launches web app when ready
- **Data Transfer** - Sends learning context and selected content

## 🎮 Testing the Connection

### **Test 1: Direct Access**
1. **Open browser** and go to http://localhost:3000
2. **Should see** DoubtTree web application homepage
3. **If working** → Extension integration will work

### **Test 2: Extension Button**
1. **Click violet button** → Open extension sidebar
2. **Click "🌳 Open DoubtTree App"** → Should open web app
3. **If error appears** → Follow the instructions shown

### **Test 3: Text Selection Integration**
1. **Select text** on any webpage
2. **DoubtTree popup** should appear
3. **Enter topic names** and click "Open in DoubtTree"
4. **Web app opens** with structured learning session

## ⚠️ Important Notes

### **Keep Web App Running:**
- **Don't close** the command prompt/terminal window
- **Web app stops** when you close the window  
- **Extension features** won't work if web app is stopped
- **Restart anytime** using START_DOUBTTREE.bat

### **Port 3000 Usage:**
- **Make sure** no other apps are using port 3000
- **If port busy** → Close other apps or restart computer
- **Check by visiting** http://localhost:3000 in browser

### **Network Requirements:**
- **Local only** → No internet required for basic use
- **Groq API** → Needed for AI features (you have API key)
- **Browser permissions** → Allow localhost connections

## 🔄 Stopping and Restarting

### **To Stop DoubtTree Web App:**
```
Method 1: Close the command prompt window
Method 2: Press Ctrl+C in the terminal
Method 3: Stop the Kiro process (if using Kiro)
```

### **To Restart DoubtTree Web App:**
```
Method 1: Double-click START_DOUBTTREE.bat again
Method 2: Run "npm run dev" in doubttree-web folder
Method 3: Start new process in Kiro
```

## 🆘 Troubleshooting

### **"Port 3000 already in use":**
```
1. Close any other applications using port 3000
2. Restart your computer if needed
3. Try starting DoubtTree again
```

### **"Module not found" errors:**
```
1. Open command prompt in doubttree-web folder
2. Run: npm install
3. Wait for installation to complete
4. Then run: npm run dev
```

### **Extension button still shows error:**
```
1. Verify web app is actually running (visit localhost:3000)
2. Refresh the webpage with your extension
3. Try clicking the DoubtTree button again
```

### **Web app loads but integration doesn't work:**
```
1. Check browser console for JavaScript errors (F12)
2. Make sure extension is properly loaded
3. Try reloading the extension in chrome://extensions/
```

## 🎯 Success Checklist

**DoubtTree is working correctly when:**
- [ ] http://localhost:3000 opens DoubtTree web app
- [ ] Extension DoubtTree button opens web app without errors
- [ ] Text selection creates DoubtTree popup  
- [ ] Popup successfully creates topics in web app
- [ ] Selected text and context transfer properly
- [ ] Learning sessions work in structured hierarchy

---

## 🚀 Quick Summary

**Current Status**: ✅ DoubtTree web app is running and ready!

**To Use**: Click the "🌳 Open DoubtTree App" button in your extension sidebar

**To Restart Later**: Double-click "START_DOUBTTREE.bat" 

**Your complete learning platform is now fully functional with seamless extension integration!** 🌳📚