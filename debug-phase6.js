/**
 * Phase 6 Debug Helper Script
 * Run this in Chrome DevTools Console to debug note generation
 * 
 * Usage:
 * 1. Open test-phase6-telugu.html
 * 2. Open Chrome DevTools (F12)
 * 3. Copy and paste this entire script into Console
 * 4. Use the helper functions to test
 */

console.log('🔧 Phase 6 Debug Helper Loaded');

// Helper 1: Check if extension is loaded
window.checkExtension = function() {
    chrome.runtime.sendMessage({action: 'ping'}, response => {
        if (response) {
            console.log('✅ Extension is loaded and responding');
        } else {
            console.error('❌ Extension not responding - check if it\'s enabled');
        }
    });
};

// Helper 2: Check storage state
window.checkStorage = function() {
    chrome.storage.local.get(['classSessionState'], result => {
        console.log('📦 Current Class Session State:');
        console.log(JSON.stringify(result.classSessionState, null, 2));
        
        if (result.classSessionState) {
            const state = result.classSessionState;
            console.log('\n📊 Session Summary:');
            console.log('Status:', state.status);
            console.log('Language:', state.languageName, `(${state.selectedLanguage})`);
            console.log('Speech entries:', state.lectureContext?.speechTranscripts?.length || 0);
            console.log('Visual entries:', state.lectureContext?.visualCaptures?.length || 0);
            
            if (state.generatedNotes) {
                console.log('\n📝 Generated Notes:');
                console.log('Title:', state.generatedNotes.title);
                console.log('Sections:', state.generatedNotes.sections?.length || 0);
                console.log('Output Language:', state.generatedNotes.outputLanguage);
            }
        } else {
            console.log('⚠️ No active session found');
        }
    });
};

// Helper 3: Test Groq API connection
window.testGroqAPI = async function() {
    console.log('🧪 Testing Groq API connection...');
    
    chrome.runtime.sendMessage({
        action: 'generateClassNotes',
        sessionId: 'test-' + Date.now(),
        outputLanguage: 'te',
        languageName: 'తెలుగు',
        lectureContext: {
            speechTranscripts: [{
                timestamp: new Date().toISOString(),
                text: 'This is a test transcript about JavaScript arrays and React components.'
            }],
            visualCaptures: [{
                timestamp: new Date().toISOString(),
                type: 'screenshot',
                text: 'const x = 10;'
            }]
        }
    }, response => {
        if (response.success) {
            console.log('✅ Groq API test successful!');
            console.log('Generated notes:', response.notes);
        } else {
            console.error('❌ Groq API test failed:', response.error);
        }
    });
};

// Helper 4: Validate Telugu output
window.validateTeluguOutput = function(notes) {
    console.log('🔍 Validating Telugu output...\n');
    
    const checks = {
        hasTeluguScript: /[\u0C00-\u0C7F]/.test(JSON.stringify(notes)),
        hasTechnicalTerms: /JavaScript|React|API|const|function/.test(JSON.stringify(notes)),
        hasStructuredSections: notes.sections && notes.sections.length > 0,
        hasCodePreservation: /```|`/.test(notes.rawMarkdown || ''),
        hasFormulaPreservation: /O\(/.test(JSON.stringify(notes))
    };
    
    console.log('✅ Has Telugu Script:', checks.hasTeluguScript);
    console.log('✅ Preserves Technical Terms:', checks.hasTechnicalTerms);
    console.log('✅ Has Structured Sections:', checks.hasStructuredSections);
    console.log('✅ Preserves Code:', checks.hasCodePreservation);
    console.log('✅ Preserves Formulas:', checks.hasFormulaPreservation);
    
    const allPassed = Object.values(checks).every(v => v);
    
    if (allPassed) {
        console.log('\n🎉 All validation checks PASSED!');
    } else {
        console.log('\n⚠️ Some validation checks FAILED');
    }
    
    return checks;
};

// Helper 5: Export session for manual inspection
window.exportSession = function() {
    chrome.storage.local.get(['classSessionState'], result => {
        const session = result.classSessionState;
        if (!session) {
            console.error('❌ No session to export');
            return;
        }
        
        const blob = new Blob([JSON.stringify(session, null, 2)], {
            type: 'application/json'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `class-session-${Date.now()}.json`;
        a.click();
        
        console.log('✅ Session exported to file');
    });
};

// Helper 6: Clear session (for fresh testing)
window.clearSession = function() {
    chrome.storage.local.remove('classSessionState', () => {
        console.log('✅ Session cleared - ready for fresh test');
    });
};

// Helper 7: Monitor note generation in real-time
window.monitorNoteGeneration = function() {
    console.log('👀 Monitoring note generation... (refresh to stop)');
    
    let lastStatus = null;
    const interval = setInterval(() => {
        chrome.storage.local.get(['classSessionState'], result => {
            const currentStatus = result.classSessionState?.status;
            if (currentStatus !== lastStatus) {
                console.log(`📊 Status changed: ${lastStatus} → ${currentStatus}`);
                lastStatus = currentStatus;
                
                if (currentStatus === 'completed' || currentStatus === 'error') {
                    clearInterval(interval);
                    console.log('✅ Monitoring complete');
                    checkStorage();
                }
            }
        });
    }, 500);
};

// Helper 8: Simulate a complete test flow
window.runCompleteTest = async function() {
    console.log('🚀 Starting complete Phase 6 test flow...\n');
    
    console.log('Step 1: Checking extension...');
    checkExtension();
    
    setTimeout(() => {
        console.log('\nStep 2: Clearing previous session...');
        clearSession();
        
        setTimeout(() => {
            console.log('\nStep 3: Ready for manual test');
            console.log('Now:');
            console.log('1. Open DoubtTree sidebar');
            console.log('2. Start Class Session');
            console.log('3. Select తెలుగు (Telugu)');
            console.log('4. Let it capture for 30 seconds');
            console.log('5. End Class & Generate Notes');
            console.log('\nRun checkStorage() to see results');
        }, 1000);
    }, 1000);
};

// Print available commands
console.log('\n📋 Available Debug Commands:');
console.log('  checkExtension()       - Verify extension is loaded');
console.log('  checkStorage()         - View current session state');
console.log('  testGroqAPI()          - Test Groq API with sample data');
console.log('  validateTeluguOutput(notes) - Validate generated notes');
console.log('  exportSession()        - Export session to JSON file');
console.log('  clearSession()         - Clear session for fresh test');
console.log('  monitorNoteGeneration() - Monitor generation in real-time');
console.log('  runCompleteTest()      - Run full test workflow');
console.log('\n💡 Quick start: runCompleteTest()');
