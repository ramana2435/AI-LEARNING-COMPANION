// Simple diagnostic script to test extension loading
console.log('Extension diagnostic: Testing JavaScript syntax...');

// Test if Chrome runtime is available
if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
    console.log('✅ Chrome runtime available:', chrome.runtime.id);
} else {
    console.log('❌ Chrome runtime not available');
}

// Test basic extension APIs
try {
    if (chrome.storage && chrome.storage.local) {
        console.log('✅ Chrome storage API available');
        chrome.storage.local.get(['test'], (result) => {
            console.log('✅ Storage test successful');
        });
    } else {
        console.log('❌ Chrome storage API not available');
    }
} catch (error) {
    console.log('❌ Storage API error:', error);
}

console.log('Extension diagnostic complete.');