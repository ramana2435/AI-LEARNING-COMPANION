# Phase 6 Testing Checklist

## 🎯 Test Objective
Verify that Phase 6 (Groq AI Note Generation) generates structured educational notes in Telugu with preserved technical content.

---

## 📋 Pre-Test Setup

### 1. Extension Reload
- [ ] Go to `chrome://extensions`
- [ ] Find "DoubtTree AI" extension
- [ ] Click reload button (↻)
- [ ] Verify no errors in extension console

### 2. Open Test Page
- [ ] Open `test-phase6-telugu.html` in Chrome
- [ ] Open Chrome DevTools (F12)
- [ ] Copy contents of `debug-phase6.js` into Console
- [ ] Run `checkExtension()` to verify extension loaded

---

## 🧪 Test 1: Basic Telugu Generation

### Steps:
1. [ ] Open DoubtTree extension sidebar
2. [ ] Navigate to "Class Notes" tab
3. [ ] Click "Start Class Session" button
4. [ ] Select language: **తెలుగు (Telugu)**
5. [ ] Verify recording indicators appear (red dot, timer)
6. [ ] Wait 30-45 seconds (let speech recognition capture content)
7. [ ] Take 2 screenshots of code blocks
8. [ ] Click "End Class & Generate Notes"
9. [ ] Wait for Groq generation (loading spinner should appear)

### Expected Results:
- [ ] Loading spinner appears with "Generating AI notes..."
- [ ] Notes appear within 10-20 seconds
- [ ] No error messages displayed

### Success Criteria:
- [ ] **Title is in Telugu**: Contains Telugu script (తెలుగు అక్షరాలు)
- [ ] **Overview paragraph is in Telugu**: Full explanatory text in Telugu
- [ ] **Learning objectives are in Telugu**: Bullet points with Telugu content
- [ ] **Section content is in Telugu**: Main explanations in Telugu script
- [ ] **Key points are in Telugu**: List items with Telugu explanations

### Technical Content Preservation:
- [ ] Code blocks preserved exactly: `const numbers = [1, 2, 3, 4, 5];`
- [ ] Function names unchanged: `map()`, `filter()`, `reduce()`, `console.log()`
- [ ] Technical terms unchanged: `JavaScript`, `Array`, `API`, `fetch`, `Promise.all`
- [ ] Formulas unchanged: `O(1)`, `O(n)`
- [ ] URLs unchanged: `'api/users'`, `'api/posts'`

### Visual Inspection:
```
Expected output structure:

📝 జావాస్క్రిప్ట్ Array Methods Notes
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Overview:
ఈ రోజు మనం JavaScript array methods గురించి నేర్చుకుంటాము. Arrays అనేవి 
JavaScript లో ఒక ముఖ్యమైన data structure... [Telugu paragraph continues]

Learning Objectives:
• map method యొక్క functionality అర్థం చేసుకోవడం
• filter method ఉపయోగించి data filtering నేర్చుకోవడం

Section 1: Array Methods యొక్క ప్రాముఖ్యత
JavaScript లో arrays చాలా ముఖ్యమైనవి... [Telugu explanation]

Key Points:
• map method కొత్త array create చేస్తుంది
• filter method conditions ఆధారంగా elements select చేస్తుంది

Code Example:
```javascript
const numbers = [1, 2, 3, 4, 5];
const doubled = numbers.map(num => num * 2);
```
```

---

## 🧪 Test 2: Technical Term Validation

### Check these specific terms are NOT translated:

#### Programming Terms:
- [ ] `JavaScript` (NOT: జావాస్క్రిప్ట్)
- [ ] `const` (NOT: కాన్స్ట్)
- [ ] `map` (NOT: మ్యాప్)
- [ ] `filter` (NOT: ఫిల్టర్)
- [ ] `reduce` (NOT: రిడ్యూస్)
- [ ] `forEach` (NOT: ఫర్ ఈచ్)
- [ ] `console.log()` (exact)
- [ ] `Promise.all` (exact)
- [ ] `fetch` (NOT: ఫెచ్)
- [ ] `API` (NOT: ఏపీఐ)

#### Code Syntax:
- [ ] `=>` arrow function preserved
- [ ] `[]` brackets preserved
- [ ] `()` parentheses preserved
- [ ] `{}` curly braces preserved
- [ ] Variable names: `numbers`, `doubled`, `ages`, `adults`, `prices`, `total`

#### Mathematical Notation:
- [ ] `O(1)` (NOT: ఓ(1) or O(ఒకటి))
- [ ] `O(n)` (NOT: ఓ(న్) or O(ఎన్))
- [ ] `>=` operator preserved
- [ ] `* 2` multiplication preserved

---

## 🧪 Test 3: Error Handling

### Test 3A: Retry Functionality
1. [ ] If generation fails, error message should appear
2. [ ] "Retry Generation" button should be visible
3. [ ] Click "Retry Generation"
4. [ ] Verify it reuses context (no recapture needed)
5. [ ] Verify notes generate successfully on retry

### Test 3B: Short Context
1. [ ] Start new session
2. [ ] Let it capture only 5 seconds
3. [ ] End class & generate notes
4. [ ] Verify: Either generates notes OR shows clear error

### Test 3C: Very Long Context
1. [ ] Start new session
2. [ ] Let it capture for 5+ minutes
3. [ ] End class & generate notes
4. [ ] Verify: Either generates notes OR shows "context too large" warning

---

## 🧪 Test 4: Session Persistence

### Test 4A: Page Reload
1. [ ] Generate notes successfully
2. [ ] Reload the page (F5)
3. [ ] Open DoubtTree sidebar
4. [ ] Go to "Class Notes" tab
5. [ ] Verify notes are still displayed
6. [ ] Verify all sections are intact

### Test 4B: Start New Class
1. [ ] From completed notes view, click "Start New Class"
2. [ ] Verify: Returns to idle view
3. [ ] Verify: Previous notes are cleared
4. [ ] Verify: Can start a new session

---

## 🧪 Test 5: Regression Testing

### Verify Existing Features Still Work:

#### Board Mode:
1. [ ] Switch to "Board" tab
2. [ ] Can capture screenshot
3. [ ] Can trigger doubt from screenshot
4. [ ] No errors in console

#### Chat Mode:
1. [ ] Switch to "Chat" tab
2. [ ] Can send a message
3. [ ] Groq chatbot responds correctly
4. [ ] No errors in console

#### Doubts Mode:
1. [ ] Switch to "Doubts" tab
2. [ ] Existing doubts display correctly
3. [ ] Can create new doubt
4. [ ] No errors in console

---

## 🐛 Debug Commands

Run these in DevTools Console if issues occur:

```javascript
// Check current state
checkStorage()

// Validate generated notes
chrome.storage.local.get(['classSessionState'], result => {
    validateTeluguOutput(result.classSessionState.generatedNotes)
});

// Export session for inspection
exportSession()

// Monitor generation in real-time
monitorNoteGeneration()

// Clear and restart
clearSession()
```

---

## ✅ Final Acceptance Criteria

Phase 6 is **SUCCESSFUL** only if ALL these are true:

### Language Output:
- [ ] Overview, sections, key points, summary are in **Telugu script**
- [ ] Technical terms remain in **English**
- [ ] NOT just title translated - **full content** in Telugu

### Technical Preservation:
- [ ] All code blocks preserved exactly
- [ ] All formulas preserved exactly
- [ ] All technical terms preserved exactly
- [ ] No corrupted syntax

### Structure:
- [ ] Has title, overview, learning objectives
- [ ] Has multiple sections with headings
- [ ] Has key points per section
- [ ] Has summary at end

### Functionality:
- [ ] Notes display correctly in UI
- [ ] "Start New Class" button works
- [ ] Session persists on page reload
- [ ] Error handling works (retry button)

### Regression:
- [ ] Board mode still works
- [ ] Chat mode still works
- [ ] Doubts mode still works
- [ ] No console errors

---

## 📊 Test Results Template

Copy this and fill it out:

```
=== PHASE 6 TEST RESULTS ===
Date: ___________
Tester: ___________

TEST 1: Basic Telugu Generation
Status: [ PASS / FAIL ]
Notes: _______________________________

TEST 2: Technical Term Validation
Status: [ PASS / FAIL ]
Failed terms: _______________________________

TEST 3: Error Handling
Status: [ PASS / FAIL ]
Issues: _______________________________

TEST 4: Session Persistence
Status: [ PASS / FAIL ]
Issues: _______________________________

TEST 5: Regression Testing
Status: [ PASS / FAIL ]
Broken features: _______________________________

OVERALL RESULT: [ ✅ PASS / ❌ FAIL ]

Critical Issues:
1. _______________________________
2. _______________________________

Notes for Developer:
_______________________________
_______________________________
```

---

## 🚨 Common Failure Patterns

### If entire output is in English:
- Check: Language selection was actually Telugu (te)
- Check: Groq system prompt received language parameter
- Debug: Run `checkStorage()` and verify `languageName: 'తెలుగు'`

### If only title is in Telugu:
- **This is a FAILURE** - content must be in Telugu too
- Check: System prompt has strong language instruction
- Debug: Check Groq API response in background.js console

### If technical terms are corrupted:
- Check: Code blocks are wrapped in ``` properly
- Check: Technical terms are NOT in code blocks
- Debug: Verify prompt includes technical term preservation rules

### If code is broken:
- Check: OCR captured code correctly
- Check: Groq response has code in ``` blocks
- Debug: Check `lectureContext.visualCaptures` in storage

### If no notes generate:
- Check: Groq API key is configured
- Check: Context is not empty
- Debug: Check browser console for errors
- Debug: Check background.js console for Groq API errors

---

## 📞 Next Steps After Testing

### If ALL TESTS PASS:
1. Document successful test results
2. Create Phase 6 completion report
3. Proceed to Phase 7 planning (PDF Export)

### If ANY TESTS FAIL:
1. Document exact failure mode
2. Run debug commands to capture state
3. Export session JSON for analysis
4. Report findings with:
   - What you tested
   - What you expected
   - What actually happened
   - Console errors
   - Exported session file

---

## 🎬 Ready to Test!

**Quick Start Command:**
```javascript
// Run this in DevTools Console on test page
runCompleteTest()
```

Then follow the prompts to complete manual testing.

**Good luck! 🚀**
