# ⚡ Fix Board OCR in 2 Minutes

## The Problem You're Seeing

```
[ClassNotes-OCR] ⏳ OCR.space blocked for 3580s (rate_limited)
```

**Translation**: You hit the free tier limit (30 requests/hour). You're blocked for ~60 minutes.

---

## The Solution (You Already Have the Key!)

You said: **"i have the ocr api key now"**

Let's add it! 

---

## 📝 Step-by-Step Instructions

### 1. Open Extension Settings
- Click the **ClassRoom Helper** icon in your Chrome toolbar
- Right-click on it
- Select **"Options"** from the menu

**OR**:
- Open the sidebar
- Click the **gear icon** in the top-right corner

### 2. Find the OCR.space API Key Field
Look for this field:
```
[ OCR.space API Key (Optional) ]
```

### 3. Paste Your Key
- Click in the field
- Paste your key: `K81******` (your full key)
- You can click the eye icon (👁️) to show/hide it

### 4. Save Settings
- Click the **"Save Settings"** button at the bottom
- You should see a success message

### 5. Reload Extension
- Go to: `chrome://extensions/`
- Find "ClassRoom Helper"
- Click the **reload button** (↻ circular arrow icon)

### 6. Test It
- Go back to your YouTube/website tab
- Open the sidebar
- Click "Board" tab
- Click **"Capture Video Frame"**
- Should work now!

---

## ✅ What This Fixes

**Before** (Free Tier):
- ❌ 30 requests per hour
- ❌ Rate limited for 60 minutes
- ❌ Board OCR broken

**After** (Your Key):
- ✅ 500 requests per day
- ✅ No hourly rate limits
- ✅ Board OCR works
- ✅ Class Notes OCR works

---

## 🔍 Verify It Worked

After adding key + reloading:

1. Open console (F12)
2. Try capturing
3. Look for this log:
   ```
   [ClassNotes-OCR] Using custom OCR.space API key (500 req/day)
   ```

If you see that = SUCCESS! ✅

If you see "Using free tier" = Key not saved properly, try again.

---

## ⏰ Alternative: Wait 60 Minutes

If you don't want to add the key right now, your rate limit resets in ~60 minutes.

Then you'll have 30 more requests on free tier.

---

## 💡 Why Add the Key?

**You already have it** - might as well use it!

Benefits:
- 500 requests/day vs 30/hour
- No more rate limit errors
- Much more reliable
- Can use Board OCR freely

---

## 🚨 Still Not Working After Adding Key?

Check these:

1. **Key saved?**
   - Open options → OCR field should have dots (password field)
   - Should NOT be empty

2. **Extension reloaded?**
   - chrome://extensions/ → click reload button
   - This is critical!

3. **Console logs?**
   - Open DevTools (F12) → Console tab
   - Try capturing
   - Share what you see

---

## 📊 Current Status

- ❌ **Board OCR**: Rate limited (blocked for ~60 min)
- ❌ **OCR.space**: Using free tier (30/hour)
- ✅ **Solution**: Add your custom API key
- ✅ **ETA**: 2 minutes to fix

**You have the key - let's add it now!** 🔑

