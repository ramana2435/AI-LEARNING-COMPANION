# Priority 3: Quality Evaluation Testing Guide

## Overview
This guide covers testing for the Content Quality & Alignment evaluation system.

---

## Prerequisites

1. Start the development server:
```bash
cd doubttree-web
npm run dev
```

2. Ensure Groq API key is configured in `.env.local`

3. Have demo CS curriculum seeded (from Priority 2)

---

## Test Suite 1: Basic Evaluation Flow

### Test 1.1: Evaluate Simple Generated Content

**Steps:**
1. Navigate to "Content Generator" in sidebar
2. Enter source content:
```
Binary Search is an efficient search algorithm that works on sorted arrays. It repeatedly divides the search interval in half. The time complexity is O(log n).

Example code:
function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;
  while (left <= right) {
    let mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}
```

3. Set:
   - Subject: Computer Science
   - Topic: Binary Search
   - Language: English
   - Level: Intermediate
   - Format: Detailed

4. Click "Generate Educational Content"
5. Wait for generation to complete
6. Click "Evaluate Content" button
7. Wait for evaluation results

**Expected Results:**
- ✅ Evaluation completes without errors
- ✅ Overall status displays (Pass/Needs Review/Fail)
- ✅ Overall score shows (0-100)
- ✅ All 6 checks display results:
  - Learning Objective Coverage
  - Technical Terminology
  - Code Preservation
  - Formula Preservation
  - Language Consistency
  - Structure Completeness
- ✅ Code block detected and checked
- ✅ Formula O(log n) detected and checked
- ✅ Language detected as English
- ✅ Structure sections validated

**Pass Criteria:**
- No JavaScript errors in console
- Evaluation API returns 200 status
- All check statuses displayed
- Score calculation shown

---

### Test 1.2: Evaluate Missing Objectives

**Steps:**
1. Use same content as Test 1.1
2. Before clicking "Evaluate", note that no learning objectives are provided
3. Generate and evaluate content

**Expected Results:**
- ✅ Objective Coverage check shows "Unable to Verify"
- ✅ Warning: "No learning objectives provided for evaluation"
- ✅ Score calculation excludes objective component
- ✅ Other checks still run normally

---

### Test 1.3: Evaluate Telugu Content

**Steps:**
1. Use Binary Search source content
2. Select Language: Telugu
3. Generate content
4. Evaluate content

**Expected Results:**
- ✅ Language Consistency check detects Telugu characters
- ✅ Detected language shows "te"
- ✅ Consistency score is high (>80%)
- ✅ Technical terms preserved in English (if in glossary)
- ✅ Code blocks preserved exactly

---

## Test Suite 2: Check-Specific Tests

### Test 2.1: Code Preservation Check

**Test A: All Code Preserved**
- Source with 2 code blocks
- Generated content includes both blocks
- Expected: Code Preservation = Pass, 2/2 blocks preserved

**Test B: Missing Code**
- Source with 2 code blocks
- Generated content includes only 1 block
- Expected: Code Preservation = Warning, 1/2 blocks preserved

**Test C: No Code in Source**
- Source with no code blocks
- Expected: Code Preservation = Unable to Verify

---

### Test 2.2: Formula Preservation Check

**Test A: Formula Preserved**
- Source: "Time complexity is O(log n)"
- Generated: Includes "O(log n)"
- Expected: Formula Preservation = Pass

**Test B: Missing Formula**
- Source: "O(n²) for worst case"
- Generated: Formula not mentioned
- Expected: Formula Preservation = Warning/Fail

**Test C: Multiple Formulas**
- Source: "O(1), O(n), O(n²)"
- Generated: All three present
- Expected: 3/3 formulas preserved

---

### Test 2.3: Technical Terminology Check

**Test A: Required Terms Present**
- Preserve Terms: ["Array", "Binary Search", "Algorithm"]
- All terms found in generated content
- Expected: Terminology = Pass, 3/3 correct

**Test B: Missing Required Term**
- Preserve Terms: ["Array", "Binary Search", "Recursion"]
- "Recursion" not in generated content
- Expected: Terminology = Warning, 2/3 correct, "Missing: Recursion"

---

### Test 2.4: Language Consistency Check

**Test A: English Content**
- Target: English
- Generated: English text
- Expected: Consistency = Pass, 100% score

**Test B: Telugu Content**
- Target: Telugu
- Generated: Telugu script detected
- Expected: Consistency = Pass, high score

**Test C: Mixed Language** (edge case)
- Target: Hindi
- Generated: Mostly English with some Hindi
- Expected: Consistency = Warning, possible language mismatch detected

---

### Test 2.5: Structure Completeness Check

**Test A: All Sections Present (Detailed Format)**
- Required: title, simpleExplanation, detailedExplanation, keyPoints, examples, practiceQuestions
- All sections non-empty
- Expected: Structure = Pass, 6/6 sections

**Test B: Empty Section**
- Required sections present but "examples" is empty array
- Expected: Structure = Warning, empty section flagged

**Test C: Missing Section**
- "practiceQuestions" key not in generated object
- Expected: Structure = Warning/Fail, missing section reported

---

## Test Suite 3: Scoring System

### Test 3.1: Score Calculation Transparency

**Steps:**
1. Generate and evaluate content
2. Click "Score Calculation Details" to expand formula
3. Verify formula shows component scores and weights

**Expected:**
- Formula displayed: `Score = (Objectives(X) × 0.3 + Terms(Y) × 0.2 + ...) / total_weight`
- All components with scores shown
- Components with "Unable to Verify" excluded from calculation
- Final score matches calculated value

---

### Test 3.2: Insufficient Evidence Handling

**Steps:**
1. Source: Short text, no code, no formulas, no objectives
2. Generate minimal content
3. Evaluate

**Expected:**
- Multiple checks show "Unable to Verify"
- Score may be null or based on limited evidence
- Message: "Insufficient evidence to calculate reliable score"
- No fabricated 100% scores

---

## Test Suite 4: Error Handling

### Test 4.1: API Failure Gracefully

**Steps:**
1. Stop backend server temporarily
2. Try to evaluate content
3. Observe error handling

**Expected:**
- Error message displayed: "Content evaluation failed"
- No crash
- Previous results (if any) remain visible
- Can retry after server restarts

---

### Test 4.2: Malformed Generated Content

**Steps:**
1. Manually test with missing/invalid keys in generated content
2. API should handle gracefully

**Expected:**
- Evaluation doesn't crash
- Sections marked as missing/empty appropriately
- Clear error messages for any failures

---

## Test Suite 5: Integration Tests

### Test 5.1: Multiple Evaluate Cycles

**Steps:**
1. Generate content
2. Evaluate → Note results
3. Click "Generate" again (regenerate)
4. Evaluate new content
5. Compare results

**Expected:**
- Old evaluation clears when regenerating
- New evaluation shows fresh results
- No state carryover between evaluations

---

### Test 5.2: Copy/Download After Evaluation

**Steps:**
1. Generate content
2. Evaluate content
3. Click "Copy" button
4. Click "Download" button

**Expected:**
- Copy and Download still work
- Generated content copied/downloaded (not evaluation results)
- Evaluation results remain visible

---

## Test Suite 6: Edge Cases

### Test 6.1: Very Long Content

**Steps:**
- Source: 5000+ word document
- Generate and evaluate

**Expected:**
- Evaluation completes (may take longer)
- No timeout errors
- All checks process full content

---

### Test 6.2: Non-Latin Scripts

**Steps:**
- Telugu source content with Telugu technical terms
- Generate in Telugu
- Evaluate

**Expected:**
- Language detection works for Telugu
- Terminology check handles Unicode correctly
- No character encoding issues

---

### Test 6.3: Empty Generated Content

**Steps:**
- If generation produces empty/minimal content
- Try to evaluate

**Expected:**
- Evaluation handles gracefully
- Structure check fails appropriately
- No crashes

---

## Test Suite 7: Performance

### Test 7.1: Evaluation Speed

**Measure:**
- Time from clicking "Evaluate" to results displayed

**Targets:**
- Short content (<500 words): < 2 seconds
- Medium content (500-2000 words): < 5 seconds
- Long content (>2000 words): < 10 seconds

**Check:**
- Evaluation metadata shows duration
- No UI freezing during evaluation

---

## Manual Verification Checklist

### Visual Checks
- [ ] Overall status badge clearly visible
- [ ] Status colors correct (green=pass, yellow=needs review, red=fail)
- [ ] Score prominently displayed
- [ ] All 6 check sections expandable/readable
- [ ] Recommendations formatted as list
- [ ] Warnings shown with appropriate icon
- [ ] Details sections expand/collapse smoothly

### Functional Checks
- [ ] Evaluate button appears after generation
- [ ] Evaluate button disabled during evaluation
- [ ] Loading spinner shows during evaluation
- [ ] Results appear below generated content
- [ ] Results don't overlap or break layout
- [ ] Evaluation persists when scrolling
- [ ] Can re-evaluate same content
- [ ] Evaluation clears on regeneration

### Data Accuracy
- [ ] Code blocks counted correctly
- [ ] Formulas detected correctly
- [ ] Terms matched case-insensitively
- [ ] Language detection accurate
- [ ] Section presence/emptiness correct
- [ ] Score formula mathematically correct
- [ ] Recommendations relevant to findings

---

## Regression Testing

### Verify No Breaking Changes
- [ ] Educational Generator still works without evaluation
- [ ] Copy button still functional
- [ ] Download button still functional
- [ ] Generation with all 6 languages works
- [ ] All 3 levels (beginner/intermediate/advanced) work
- [ ] All 5 formats work
- [ ] Curriculum Manager unaffected
- [ ] Other navigation items unaffected

---

## Known Limitations to Document

1. **Learning Objectives**: Requires objectives to be passed; uses lexical matching only
2. **Language Detection**: Heuristic-based, may misidentify short text
3. **Code Similarity**: Exact match only; doesn't detect semantically equivalent code
4. **Formula Detection**: Pattern-based; may miss unusual notations
5. **No AI Semantic Analysis**: Deterministic checks only (no Groq for semantic evaluation in v1)

---

## Testing Tools

### Browser DevTools
1. **Console**: Check for errors, API responses
2. **Network**: Monitor `/api/educational/evaluate` calls
3. **Application**: Verify no IndexedDB changes (evaluation doesn't store)

### Command Line
```bash
# Check API directly
curl -X POST http://localhost:3000/api/educational/evaluate \
  -H "Content-Type: application/json" \
  -d @test-evaluation-payload.json
```

---

## Success Criteria

**Priority 3 is PASSING if:**
1. ✅ All Test Suite 1 tests pass (basic flow)
2. ✅ At least 80% of Test Suite 2-6 tests pass
3. ✅ No regression in existing features
4. ✅ No console errors during normal operation
5. ✅ Evaluation completes in reasonable time
6. ✅ Results are accurate and actionable
7. ✅ Documentation matches implementation

---

## Reporting Issues

**For each failed test, report:**
1. Test number and name
2. Steps to reproduce
3. Expected result
4. Actual result
5. Console errors (if any)
6. Screenshots (if visual issue)

---

**End of Testing Guide - Priority 3**
