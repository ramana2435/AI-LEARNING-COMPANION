# 🚀 ClassRoom Helper - Quick Start

## 1️⃣ Add Your OCR Key (30 seconds)

1. Click **ClassRoom Helper** icon in Chrome toolbar
2. Right-click → **Options**
3. Paste your OCR.space API key in the field
4. Click **Save Settings**

---

## 2️⃣ Reload Extension (5 seconds)

1. Go to `chrome://extensions/`
2. Find **ClassRoom Helper**
3. Click the **reload icon** (↻)

---

## 3️⃣ Test OCR (10 seconds)

1. Open any webpage with text
2. Click extension icon
3. Click **📸 Capture Video Frame**
4. Check **Board tab** - text should appear!

---

## ✅ Success Checklist

- [ ] OCR key added and saved
- [ ] Extension reloaded
- [ ] Test capture completed
- [ ] Board shows extracted text
- [ ] Console shows "Using custom API key"

---

## 🔧 Troubleshooting

**Board is empty?**
- Press F12 → Console tab
- Look for `[ClassNotes-OCR]` logs
- Share any error messages

**Still rate limited?**
- Verify key is saved (Options page)
- Reload extension again
- Console should say "500 req/day" not "30 req/hour"

---

## 📊 Your Setup

| Feature | Service | Status |
|---------|---------|--------|
| **OCR (Images)** | OCR.space | ✅ 500/day with your key |
| **AI Chat** | Groq | ✅ Using your Groq key |
| **Offline OCR** | Tesseract.js | ✅ Unlimited fallback |

---

## 📝 What Changed?

- ✅ Extension now uses YOUR OCR.space API key
- ✅ Groq Vision disabled (all models removed by Groq)
- ✅ OCR.space as primary method (500 requests/day)
- ✅ Tesseract.js as automatic fallback (offline, unlimited)
- ✅ Groq still used for chat/tutor features

---

## 🎯 Next Steps

1. Add your OCR key via Options
2. Test a capture
3. Let me know if board content appears!

For detailed info, see: `OCR_SYSTEM_UPDATED.md`
