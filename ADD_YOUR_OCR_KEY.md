# 🎉 Add Your OCR.space API Key

## Quick Setup (1 minute)

### Step 1: Open Extension Options
1. Click the **ClassRoom Helper** extension icon in Chrome toolbar
2. Right-click → **Options** (or click the gear icon)

### Step 2: Add Your API Key
1. Find the **"OCR.space API Key"** field
2. Paste your API key: `K81******` (your full key)
3. Click **"Save Settings"** button
4. You should see a success message

### Step 3: Test It!
1. Open any webpage or video with text
2. Click the extension icon
3. Click **"📸 Capture Video Frame"** or **"📝 Capture Selection"**
4. Check the **Board** tab - text should appear!

---

## What Changed?

✅ **background.js** now reads your custom OCR.space API key from storage
✅ **Options page** has a field to save your API key securely
✅ **500 requests/day** with your key (vs 30/hour on free tier)

## API Keys in Your Extension

### Your Setup:
- **OCR.space API Key** → For text extraction from images (500/day)
- **Groq API Key** → For AI chat/tutor features (stays the same)

### Why Two Keys?
- Groq removed ALL vision models permanently
- OCR.space handles image text extraction
- Groq handles conversational AI responses
- Each service does what it's best at!

---

## Troubleshooting

### "Still getting rate limit errors"
- Make sure you clicked **Save Settings** after pasting the key
- Reload the extension: `chrome://extensions/` → click reload icon
- Check console logs: should say "Using custom OCR.space API key"

### "Board tab still empty"
- Open Chrome DevTools (F12) → Console tab
- Look for `[ClassNotes-OCR]` logs
- Should see "✅ OCR.space extraction SUCCESS"
- If you see errors, share them with me

### "How do I know it's using my key?"
- Open console during OCR capture
- Look for: `[ClassNotes-OCR] Using custom OCR.space API key (500 req/day)`
- If it says "free tier" instead, the key wasn't saved properly

---

## Next Steps

1. Add your OCR key via Options page
2. Test a capture
3. Let me know if board content appears!

The OCR system is now ready to use your personal API key. 🚀
