# 🚀 DoubtTree AI - Quick Start Guide

## 🎯 Fastest Way to Run DoubtTree

### Option 1: One-Click Start (Windows)
1. **Double-click** `start-doubttree.bat` in this folder
2. **Wait** for installation and startup
3. **Open browser** to `http://localhost:3000`

### Option 2: Manual Start
```bash
# 1. Open terminal in this folder
# 2. Install dependencies (first time only)
npm install

# 3. Start the application
npm run dev
```

### Option 3: Command Line (All Platforms)
```bash
# Navigate to project
cd "doubttree-web"

# Start DoubtTree
npm run dev
```

## 🎮 What to Test First

### 1. Basic Functionality (2 minutes)
1. ✅ **Create Topic**: Click "+" → Add "Test Topic"
2. ✅ **Chat**: Type "Hello" and press Enter
3. ✅ **Notes**: Click "Notes" tab → Add a note
4. ✅ **Refresh**: Reload page → Verify data persists

### 2. Advanced Features (5 minutes)
1. ✅ **Flashcards**: Create a Q&A flashcard
2. ✅ **Knowledge Graph**: Explore visual connections
3. ✅ **Analytics**: View learning insights
4. ✅ **Export**: Export your topic as ZIP

### 3. Browser Extension (Optional)
1. ✅ **Load Extension**: Chrome → Extensions → Load unpacked
2. ✅ **Test Capture**: Select text on any website
3. ✅ **Transfer**: Create doubt and see it in app

## 🔧 If Something Goes Wrong

### Common Issues & Quick Fixes

**"Port 3000 is in use"**
- ✅ App will automatically use port 3001
- ✅ Or close other applications using port 3000

**"npm not found"**
- ❌ Install Node.js from https://nodejs.org/
- ✅ Restart terminal after installation

**"Module not found" errors**
```bash
# Delete and reinstall dependencies
rmdir /s node_modules
del package-lock.json
npm install
```

**TypeScript errors**
```bash
# Check for errors
npx tsc --noEmit

# Usually fixed by restarting dev server
```

## 📱 Access from Phone/Tablet

1. **Find your computer's IP address**:
   - Windows: Open cmd → type `ipconfig`
   - Look for "IPv4 Address" (usually 192.168.x.x)

2. **Open mobile browser** and go to:
   - `http://[YOUR_IP]:3000`
   - Example: `http://192.168.1.100:3000`

## 🌐 Browser Compatibility

### ✅ Fully Supported
- Chrome (recommended)
- Firefox
- Safari
- Edge

### ⚠️ Limited Support
- Internet Explorer (use modern browser instead)

## 📂 Project Structure
```
doubttree-web/
├── src/
│   ├── app/              # Next.js pages
│   ├── components/       # React components
│   ├── lib/             # Core functionality
│   ├── store/           # State management
│   └── types/           # TypeScript types
├── public/              # Static assets
└── start-doubttree.bat  # Quick start script
```

## 🎯 Success Indicators

### ✅ Everything is Working When:
1. **No red errors** in terminal
2. **Page loads** at localhost:3000
3. **Can create topics** and add content
4. **Data persists** after page refresh
5. **All navigation tabs** work correctly

### 🎉 Ready for Production When:
- All basic tests pass ✅
- Extension works with websites ✅
- Analytics show data ✅
- Export/import functions ✅

## 📞 Need Help?

### Documentation
- Full workflow: `../DOUBTTREE_TESTING_WORKFLOW.md`
- Implementation status: `../DOUBTTREE_IMPLEMENTATION_STATUS.md`
- Module details: `../DOUBTTREE_MODULE_*_COMPLETE.md`

### Quick Commands
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Check TypeScript
npx tsc --noEmit

# Install dependencies
npm install
```

---

**🌟 Welcome to the future of learning with DoubtTree AI!**