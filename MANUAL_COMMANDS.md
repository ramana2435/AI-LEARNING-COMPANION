# 🌳 DoubtTree Manual Commands Guide

## Quick Start (Recommended)
Just double-click: `START_DOUBTTREE.bat`

## Manual Commands

### 1. Navigate to Project Directory
```cmd
cd "c:\Users\maddili ramana\Desktop\classroom helper CSI\doubttree-web"
```

### 2. Install Dependencies (First time only)
```cmd
npm install
```

### 3. Start Development Server

**Default Port 4000 (Extension Compatible):**
```cmd
npm run dev -- -p 4000
```

**Alternative Ports (if 4000 is busy):**
```cmd
npm run dev -- -p 3001
npm run dev -- -p 3002  
npm run dev -- -p 5000
npm run dev -- -p 8080
```

**Default Port 3000:**
```cmd
npm run dev
```

### 4. Access the Application
- **Port 4000**: http://localhost:4000
- **Port 3001**: http://localhost:3001
- **etc.**

## Important Notes

### ⚠️ Extension Configuration
The browser extension is currently configured to connect to **port 4000**. If you use a different port:

1. The extension will show connection errors
2. You'll need to update the extension's port in `sidebar.js`
3. Or use port 4000 for seamless integration

### 🔧 If Port 4000 is Busy
1. Use `ALTERNATIVE_PORTS.bat` to choose different port
2. Or find what's using port 4000:
   ```cmd
   netstat -ano | findstr :4000
   ```
3. Kill the process or use alternative port

### 🚀 Production Build
```cmd
npm run build
npm start
```

### 🧹 Clean Install (if issues)
```cmd
rmdir /s node_modules
del package-lock.json
npm install
```

## Troubleshooting

### Node.js Not Found
- Install from: https://nodejs.org/
- Restart command prompt after installation

### Port Already in Use
- Use alternative port with: `npm run dev -- -p 3001`
- Or kill existing process

### Dependencies Issues
- Delete `node_modules` folder
- Run `npm install` again

### Browser Extension Not Connecting
- Ensure DoubtTree runs on port 4000
- Or update extension's port in `sidebar.js`