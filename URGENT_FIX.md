# 🚨 URGENT FIX: "No vision models available" Error

## ❌ Current Error
```
Capture Failed
No vision models available. Cannot process images.
```

## 🎯 Root Cause Analysis
The error occurs because:
1. **API Key Issue**: Not configured or invalid
2. **Plan Limitations**: Groq free plan may not include vision models
3. **Model Availability**: Vision models might be restricted

## ⚡ IMMEDIATE FIX STEPS

### Step 1: Check API Key Setup
```
1. Open: api-setup-checker.html
2. Enter your Groq API key
3. Click "Test API Key"
4. Follow the results
```

### Step 2: If No API Key
```
1. Go to: https://console.groq.com/
2. Sign up for free account
3. Create API key
4. Copy key (starts with gsk_)
5. Paste in extension settings
```

### Step 3: Test Vision Models
```
1. In api-setup-checker.html
2. Click "Check Available Models"
3. See which vision models work
```

## 🔧 Potential Solutions

### Solution A: Free Plan Limitations
**If you're on Groq's free plan:**
- Vision models might not be available
- **Workaround**: Extension still works for chat features
- **Upgrade**: Consider Groq Pro plan ($0.05/1M tokens)

### Solution B: API Key Issues
**If API key test fails:**
```javascript
// Test your key manually:
fetch('https://api.groq.com/openai/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY_HERE',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    model: 'llama-3.1-8b-instant',
    messages: [{ role: 'user', content: 'Hello' }],
    max_tokens: 5
  })
})
```

### Solution C: Model Access Issues
**If basic API works but vision fails:**
- Your plan may not include vision models
- Try different model names
- Check Groq console for plan details

## 🚀 Quick Test Commands

### Test Extension Status:
```javascript
// In browser console (F12)
window.classroomHelperDebug.getState()
```

### Test API Key:
```javascript
// Check stored API key
chrome.storage.local.get(['groqApiKey'], console.log)
```

### Manual Sidebar Open:
```javascript
// Force open sidebar
window.classroomHelperDebug.openSidebar()
```

## 📋 Troubleshooting Checklist

- [ ] ✅ API key starts with `gsk_`
- [ ] ✅ API key saved in extension settings  
- [ ] ✅ Text models work (chat functionality)
- [ ] ✅ Vision models work (OCR functionality)
- [ ] ✅ Network connection stable
- [ ] ✅ Extension properly loaded

## 🎯 Expected Results After Fix

### ✅ Working State:
```
Console logs should show:
"ClassRoom Helper: API key is valid"
"ClassRoom Helper: OCR succeeded with model 'llava-v1.5-7b-4096-preview'"
"ClassRoom Helper: Sidebar should now be open"
```

### ✅ Sidebar Behavior:
- Purple button appears (bottom-right)
- Click opens sidebar smoothly
- OCR extracts text from screen
- Chat responds to questions

## 🔥 EMERGENCY WORKAROUND

If vision models completely fail, you can still use the extension for chat:

1. **Skip OCR**: Don't click capture, just open sidebar
2. **Manual Text**: Type or paste board content into chat
3. **Ask Questions**: Chat will work with text models
4. **Double-click Explanations**: Still work without vision

## 📞 Next Steps

1. **Run `api-setup-checker.html`** - This will diagnose your exact issue
2. **Check results** - Follow the specific recommendations  
3. **Test with `quick-test.html`** - Verify the fix works
4. **Report back** - Let me know which solution worked

## 🎁 Bonus: Alternative Vision Services

If Groq vision continues to fail, I can help you integrate:
- **OpenAI GPT-4 Vision** (more reliable, paid)
- **Local OCR** (Tesseract.js, free but less accurate)
- **Google Cloud Vision** (very accurate, pay-per-use)

---

**🚨 START HERE:** Open `api-setup-checker.html` and follow the step-by-step diagnosis!