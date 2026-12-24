# 🚀 Run Frontend & Backend on Different Port

## Commands to Run (Copy & Paste)

### **Step 1: Navigate to Project**
```bash
cd "C:\Users\maddili ramana\Desktop\classroom helper CSI\doubttree-web"
```

### **Step 2: Install Dependencies (First Time Only)**
```bash
npm install
```

### **Step 3: Start on Port 3001**
```bash
npm run dev -- -p 3001
```

**✅ Your app will run at: http://localhost:3001**

---

## Alternative Ports

### **Port 3002:**
```bash
npm run dev -- -p 3002
```

### **Port 4000:**
```bash
npm run dev -- -p 4000
```

### **Port 5000:**
```bash
npm run dev -- -p 5000
```

---

## Update Browser Extension (Important!)

Since you're using a different port, update the extension to connect to the new port:

### **Option 1: Quick Update**
1. Open file: `sidebar.js`
2. Find line 269: `fetch('http://localhost:3000')`
3. Change to: `fetch('http://localhost:3001')`
4. Find line 273: `window.open('http://localhost:3000', '_blank');`
5. Change to: `window.open('http://localhost:3001', '_blank');`

### **Option 2: I'll Update It For You**
Let me know which port you choose (3001, 3002, 4000, etc.) and I'll update all the files automatically.

---

## Complete Commands Summary

**Copy these 3 commands and paste them one by one:**

```bash
# 1. Navigate to project
cd "C:\Users\maddili ramana\Desktop\classroom helper CSI\doubttree-web"

# 2. Install dependencies (first time only)
npm install

# 3. Start on port 3001
npm run dev -- -p 3001
```

**Then open browser to: http://localhost:3001**

---

## What You'll See

After running the commands, you should see:
```
▲ Next.js 14.2.35
- Local:        http://localhost:3001
✓ Ready in 5.8s
```

**✅ Frontend + Backend both running on the new port!**