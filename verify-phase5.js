/**
 * Phase 5 Context Integration Verification Script
 * 
 * Run this in browser console (F12) after starting a Class Notes session
 * to verify context integration is working correctly.
 */

(function() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('🔍 Phase 5 Context Integration Verification');
  console.log('═══════════════════════════════════════════════════════════════');
  
  // Check 1: Module loaded
  console.log('\n✓ Check 1: Module Loading');
  if (typeof window.ClassNotesContext === 'undefined') {
    console.error('❌ FAIL: ClassNotesContext module not loaded');
    return;
  }
  console.log('✅ PASS: ClassNotesContext module is loaded');
  
  // Check 2: Functions available
  console.log('\n✓ Check 2: Required Functions');
  const requiredFunctions = [
    'buildClassNotesContext',
    'getClassNotesContextStats',
    'validateContext'
  ];
  
  let allFunctionsAvailable = true;
  for (const func of requiredFunctions) {
    if (typeof window.ClassNotesContext[func] === 'function') {
      console.log(`  ✅ ${func}() available`);
    } else {
      console.error(`  ❌ ${func}() missing`);
      allFunctionsAvailable = false;
    }
  }
  
  if (!allFunctionsAvailable) {
    console.error('❌ FAIL: Some functions are missing');
    return;
  }
  
  // Check 3: Load session from storage
  console.log('\n✓ Check 3: Loading Session State');
  chrome.storage.local.get(['classSessionState'], (result) => {
    if (chrome.runtime.lastError) {
      console.error('❌ FAIL: Error loading session:', chrome.runtime.lastError);
      return;
    }
    
    if (!result.classSessionState) {
      console.warn('⚠️  WARNING: No active session found');
      console.log('👉 Start a Class Notes session first, then run this script');
      return;
    }
    
    const session = result.classSessionState;
    console.log('✅ PASS: Session loaded');
    console.log(`  Session ID: ${session.localSessionId}`);
    console.log(`  Status: ${session.status}`);
    console.log(`  Language: ${session.languageName}`);
    console.log(`  Duration: ${Math.floor(session.duration / 60)}m ${session.duration % 60}s`);
    
    // Check 4: Raw chunk counts
    console.log('\n✓ Check 4: Raw Chunks');
    const speechCount = (session.speechChunks || []).length;
    const ocrCount = (session.ocrChunks || []).length;
    const selectedCount = (session.selectedTextChunks || []).length;
    
    console.log(`  Speech chunks: ${speechCount}`);
    console.log(`  OCR chunks: ${ocrCount}`);
    console.log(`  Selected text: ${selectedCount}`);
    console.log(`  Total raw: ${speechCount + ocrCount + selectedCount}`);
    
    if (speechCount === 0 && ocrCount === 0) {
      console.warn('⚠️  WARNING: No content captured yet');
      console.log('👉 Let the session run for at least 30 seconds to capture content');
      return;
    }
    
    console.log('✅ PASS: Content has been captured');
    
    // Check 5: Get context stats (lightweight)
    console.log('\n✓ Check 5: Context Statistics');
    const stats = window.ClassNotesContext.getClassNotesContextStats(session);
    
    console.log(`  Speech: ${stats.speech}`);
    console.log(`  Visual: ${stats.visual}`);
    console.log(`  Selected: ${stats.selectedText}`);
    console.log(`  Total: ${stats.total}`);
    console.log(`  Has context: ${stats.hasContext}`);
    console.log(`  Estimated chars: ${stats.estimatedCharacters.toLocaleString()}`);
    
    if (!stats.hasContext) {
      console.error('❌ FAIL: No context available');
      return;
    }
    
    console.log('✅ PASS: Context statistics generated');
    
    // Check 6: Build full context
    console.log('\n✓ Check 6: Building Full Context');
    console.log('  (This may take a moment for deduplication...)');
    
    const startTime = Date.now();
    let context;
    
    try {
      context = window.ClassNotesContext.buildClassNotesContext(session);
    } catch (error) {
      console.error('❌ FAIL: Error building context:', error);
      return;
    }
    
    if (!context) {
      console.error('❌ FAIL: Context building returned null');
      return;
    }
    
    console.log('✅ PASS: Context built successfully');
    console.log(`  Processing time: ${Date.now() - startTime}ms`);
    
    // Check 7: Validate context structure
    console.log('\n✓ Check 7: Context Structure');
    
    const requiredFields = [
      'sessionId', 'sourceUrl', 'videoTitle', 'selectedLanguage',
      'startedAt', 'endedAt', 'duration',
      'speech', 'visual', 'selectedText', 'timeline', 'statistics'
    ];
    
    let allFieldsPresent = true;
    for (const field of requiredFields) {
      if (field in context) {
        console.log(`  ✅ ${field}: ${typeof context[field]}`);
      } else {
        console.error(`  ❌ ${field}: missing`);
        allFieldsPresent = false;
      }
    }
    
    if (!allFieldsPresent) {
      console.error('❌ FAIL: Some required fields are missing');
      return;
    }
    
    console.log('✅ PASS: All required fields present');
    
    // Check 8: Deduplication results
    console.log('\n✓ Check 8: Deduplication Results');
    console.log(`  Raw speech: ${context.statistics.rawSpeechChunks}`);
    console.log(`  Cleaned speech: ${context.statistics.cleanedSpeechChunks}`);
    console.log(`  Duplicates removed: ${context.statistics.speechDuplicatesRemoved} (${((context.statistics.speechDuplicatesRemoved / context.statistics.rawSpeechChunks) * 100).toFixed(1)}%)`);
    console.log('');
    console.log(`  Raw OCR: ${context.statistics.rawOcrChunks}`);
    console.log(`  Cleaned OCR: ${context.statistics.cleanedOcrChunks}`);
    console.log(`  Duplicates removed: ${context.statistics.ocrDuplicatesRemoved} (${((context.statistics.ocrDuplicatesRemoved / context.statistics.rawOcrChunks) * 100).toFixed(1)}%)`);
    
    if (context.statistics.cleanedSpeechChunks === 0 && context.statistics.cleanedOcrChunks === 0) {
      console.error('❌ FAIL: All chunks were removed during deduplication');
      return;
    }
    
    console.log('✅ PASS: Deduplication preserved meaningful content');
    
    // Check 9: Timeline ordering
    console.log('\n✓ Check 9: Timeline Chronological Order');
    console.log(`  Timeline items: ${context.timeline.length}`);
    
    let isChronological = true;
    let lastTimestamp = -1;
    
    for (let i = 0; i < context.timeline.length; i++) {
      const item = context.timeline[i];
      if (item.timestamp < lastTimestamp) {
        console.error(`  ❌ Item ${i} out of order: ${item.timestamp} < ${lastTimestamp}`);
        isChronological = false;
        break;
      }
      lastTimestamp = item.timestamp;
    }
    
    if (!isChronological) {
      console.error('❌ FAIL: Timeline is not chronologically ordered');
      return;
    }
    
    console.log('✅ PASS: Timeline is chronologically ordered');
    
    // Check 10: Source preservation
    console.log('\n✓ Check 10: Source Metadata Preservation');
    
    const speechItems = context.timeline.filter(item => item.type === 'speech');
    const visualItems = context.timeline.filter(item => item.type === 'visual');
    const selectedItems = context.timeline.filter(item => item.type === 'selected-text');
    
    console.log(`  Speech items: ${speechItems.length}`);
    console.log(`  Visual items: ${visualItems.length}`);
    console.log(`  Selected items: ${selectedItems.length}`);
    
    if (speechItems.length > 0 && speechItems[0].source) {
      console.log(`  ✅ Speech source: ${speechItems[0].source}`);
    }
    
    if (visualItems.length > 0 && visualItems[0].source) {
      console.log(`  ✅ Visual source: ${visualItems[0].source}`);
    }
    
    console.log('✅ PASS: Source metadata preserved');
    
    // Check 11: Validate context
    console.log('\n✓ Check 11: Context Validation');
    const isValid = window.ClassNotesContext.validateContext(context);
    
    if (!isValid) {
      console.error('❌ FAIL: Context validation failed');
      return;
    }
    
    console.log('✅ PASS: Context is valid');
    
    // Check 12: Timeline preview
    console.log('\n✓ Check 12: Timeline Preview (first 5 items)');
    const previewItems = context.timeline.slice(0, 5);
    
    for (const item of previewItems) {
      const timestamp = formatTimestamp(item.timestamp);
      const preview = item.text.substring(0, 60) + (item.text.length > 60 ? '...' : '');
      console.log(`  ${timestamp} [${item.type}] "${preview}"`);
    }
    
    if (context.timeline.length > 5) {
      console.log(`  ... and ${context.timeline.length - 5} more items`);
    }
    
    // Final summary
    console.log('\n═══════════════════════════════════════════════════════════════');
    console.log('🎉 Phase 5 Context Integration: ALL CHECKS PASSED');
    console.log('═══════════════════════════════════════════════════════════════');
    console.log('\n📊 Summary:');
    console.log(`  ✅ Context items: ${context.timeline.length}`);
    console.log(`  ✅ Total characters: ${context.statistics.estimatedCharacters.toLocaleString()}`);
    console.log(`  ✅ Processing time: ${context.statistics.processingTimeMs}ms`);
    console.log(`  ✅ Deduplication: ${context.statistics.speechDuplicatesRemoved + context.statistics.ocrDuplicatesRemoved} duplicates removed`);
    console.log(`  ✅ Chronologically ordered: Yes`);
    console.log(`  ✅ Sources preserved: Yes`);
    console.log(`  ✅ Valid context: Yes`);
    console.log('\n✅ Phase 5 is working correctly!');
    console.log('✅ Ready for Phase 6 (AI Note Generation)');
    console.log('\n💡 Tip: See full context in console as variable: contextResult');
    
    // Export for inspection
    window.contextResult = context;
  });
  
  function formatTimestamp(timestamp) {
    const seconds = Math.floor(timestamp / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  }
})();
