# Educational Generator Testing Guide

## Quick Start Testing

### 1. Start the Development Server

```bash
cd doubttree-web
npm run dev
```

Server should start on `http://localhost:3000`

### 2. Navigate to Educational Generator

1. Open `http://localhost:3000` in browser
2. Look for sidebar on left
3. Find "🌍 Multilingual Education" section
4. Click "Content Generator"

### 3. Test Case 1: English Binary Search

**Input:**
- Subject: Computer Science
- Topic: Binary Search
- Content:
```
Binary search is an efficient algorithm for finding an item in a sorted array.
It works by repeatedly dividing the search interval in half.

Algorithm:
1. Compare target with middle element
2. If equal, return the index
3. If target is smaller, search left half
4. If target is larger, search right half  
5. Repeat until found or interval is empty

Time complexity: O(log n)

Code example:
def binary_search(arr, target):
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1
```

**Settings:**
- Language: English
- Learner Level: Intermediate
- Format: Detailed

**Expected Result:**
- Should generate structured educational content
- Should preserve "Binary Search", "O(log n)", "Array"
- Should preserve Python code exactly
- Should include: title, explanation, key points, code, examples

**Pass Criteria:**
- ✅ Generation completes without error
- ✅ Output is in English
- ✅ Code is preserved exactly
- ✅ Technical terms preserved
- ✅ Structured JSON output rendered properly

### 4. Test Case 2: Telugu Translation (CRITICAL TEST)

**Input:**
- Subject: Computer Science
- Topic: Binary Search
- Same content as above

**Settings:**
- Language: Telugu (తెలుగు)
- Learner Level: Beginner
- Format: Simple

**Expected Result:**
- Explanatory text MUST be in Telugu
- "Binary Search" preserved in English
- Code preserved exactly
- Simple language adapted for beginners

**Pass Criteria:**
- ✅ Telugu characters visible (తెలుగు script)
- ✅ Not just [Telugu Translation] label
- ✅ Actual Telugu sentences
- ✅ Technical term "Binary Search" in English
- ✅ Code unchanged

**Example Expected Telugu Output:**
```
Binary Search అనేది sorted array లో ఒక item ను కనుగొనడానికి సమర్థవంతమైన algorithm.
ఇది పునరావృతంగా search interval ను సగానికి విభజించడం ద్వారా పనిచేస్తుంది.
```

### 5. Test Case 3: Formula Preservation

**Input:**
- Subject: Mathematics
- Topic: Quadratic Equations
- Content:
```
A quadratic equation is a polynomial equation of degree 2.

Standard form: ax² + bx + c = 0

Quadratic formula:
x = (-b ± √(b² - 4ac)) / 2a

The discriminant Δ = b² - 4ac determines the nature of roots:
- Δ > 0: Two distinct real roots
- Δ = 0: One repeated real root
- Δ < 0: Two complex conjugate roots
```

**Settings:**
- Language: Hindi
- Learner Level: Intermediate
- Format: Detailed

**Expected Result:**
- Formulas preserved EXACTLY as written
- ax² + bx + c = 0 unchanged
- x = (-b ± √(b² - 4ac)) / 2a unchanged
- Explanations in Hindi

**Pass Criteria:**
- ✅ All formulas preserved exactly
- ✅ Hindi explanatory text
- ✅ Mathematical notation intact
- ✅ No translation of formulas

### 6. Test Case 4: Error Handling

**Test:** Empty content
- Leave content field empty
- Click generate
- Expected: Error message "Please enter educational content"

**Test:** Invalid API key
- If GROQ_API_KEY not set or invalid
- Expected: Clear error message about API configuration

**Test:** Network failure
- Disconnect internet
- Click generate
- Expected: Error message about network failure

## API Testing (Manual)

### Test Direct API Call

Open browser console on any page, paste:

```javascript
fetch('/api/educational/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    content: 'Binary search is an efficient algorithm',
    subject: 'Computer Science',
    topic: 'Binary Search',
    targetLanguage: 'en',
    learnerLevel: 'intermediate',
    format: 'simple',
    preserveTerms: ['Binary Search'],
    learningObjectives: []
  })
}).then(r => r.json()).then(console.log);
```

Expected response:
```json
{
  "success": true,
  "content": {
    "title": "Binary Search",
    "simpleExplanation": "...",
    "detailedExplanation": "...",
    ...
  },
  "metadata": {
    "model": "openai/gpt-oss-120b",
    ...
  }
}
```

### Test Telugu API Call

```javascript
fetch('/api/educational/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    content: 'Photosynthesis is the process by which plants convert light into energy',
    subject: 'Biology',
    topic: 'Photosynthesis',
    targetLanguage: 'te',
    learnerLevel: 'beginner',
    format: 'simple',
    preserveTerms: ['Photosynthesis'],
    learningObjectives: []
  })
}).then(r => r.json()).then(console.log);
```

Check response for Telugu characters in explanation.

## Verification Checklist

### Priority 1: Core Functionality
- [ ] Generator UI loads without errors
- [ ] Can enter content and configure settings
- [ ] Generate button works
- [ ] Loading state displays correctly
- [ ] Generated content renders properly

### Priority 2: Multilingual Support
- [ ] English generation works
- [ ] Telugu generation produces Telugu text (not just labels)
- [ ] Hindi generation works
- [ ] Tamil generation works
- [ ] Technical terms preserved across all languages

### Priority 3: Content Preservation
- [ ] Technical terms preserved (e.g., "Binary Search")
- [ ] Code snippets preserved exactly
- [ ] Mathematical formulas preserved exactly
- [ ] Code formatting maintained
- [ ] No unwanted translation of code/formulas

### Priority 4: Level Adaptation
- [ ] Beginner: Simple language, many examples
- [ ] Intermediate: Balanced technical content
- [ ] Advanced: Technical, detailed analysis
- [ ] Noticeable difference in complexity

### Priority 5: Format Options
- [ ] Simple: Brief, concise output
- [ ] Detailed: Comprehensive coverage
- [ ] Example: Worked examples included
- [ ] Algorithm: Step-by-step with pseudocode
- [ ] Summary: Key points only

### Priority 6: Error Handling
- [ ] Empty content → Clear error
- [ ] Missing topic → Clear error
- [ ] API failure → Meaningful error message
- [ ] Invalid input → Validation message
- [ ] Network error → User-friendly message

### Priority 7: UI/UX
- [ ] Responsive layout
- [ ] Clear instructions
- [ ] Copy button works
- [ ] Download button creates markdown file
- [ ] Metadata displayed correctly
- [ ] Icons render properly

## Known Limitations

1. **No Authentication**: Teacher dashboard access not yet restricted
2. **No Curriculum Database**: Using simple subject/topic selection
3. **No Quality Evaluation**: Not yet implemented (Priority 3)
4. **No Class Notes Integration**: Not yet connected (Priority 5)
5. **Client-side Only**: No backend database, uses IndexedDB

## Next Testing Phases

**Phase 2**: Test with Class Notes Mode integration
**Phase 3**: Test quality evaluation checks
**Phase 4**: Test teacher review workflow
**Phase 5**: Regression test existing features

## Troubleshooting

### Issue: "Content generation failed - all models unavailable"
**Solution**: Check GROQ_API_KEY in `.env.local`

### Issue: Telugu shows as boxes/question marks
**Solution**: Browser needs Telugu font support (Windows 10+ has this)

### Issue: JSON parsing error
**Solution**: Groq response not in JSON format - check prompt template

### Issue: Code not preserved
**Solution**: Check preserveTerms extraction in generator

### Issue: Empty output
**Solution**: Check browser console for errors, verify API response

## Success Criteria

✅ **PASS**: If all Priority 1-3 tests pass
⚠️ **PARTIAL**: If Priority 1-2 pass but 3 fails
❌ **FAIL**: If Priority 1 fails

---

## Report Format

After testing, report:
1. Which tests passed ✅
2. Which tests failed ❌
3. Actual error messages
4. Screenshots of Telugu output
5. Any regressions in existing features

**Test Date**: _____________  
**Tester**: _____________  
**Result**: PASS / PARTIAL / FAIL  
**Notes**: _____________
