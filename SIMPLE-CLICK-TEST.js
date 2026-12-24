/**
 * SIMPLE CLICK TEST
 * 
 * INSTRUCTIONS:
 * 1. Open YouTube
 * 2. Open ClassRoom Helper sidebar
 * 3. Open DevTools Console (F12)
 * 4. Paste this script
 * 5. Try clicking the button
 */

console.log('🔵 Starting simple click test...');

// Find iframe and button
const iframe = document.getElementById('classroom-helper-frame');

if (!iframe) {
  console.error('❌ Iframe not found!');
} else {
  console.log('✅ Iframe found');
  
  try {
    const doc = iframe.contentDocument;
    const button = doc.getElementById('open-options-btn');
    
    if (!button) {
      console.error('❌ Button not found!');
    } else {
      console.log('✅ Button found');
      
      // Test 1: Check if button is visible
      const rect = button.getBoundingClientRect();
      console.log('📍 Button position:', { 
        top: rect.top, 
        left: rect.left, 
        width: rect.width, 
        height: rect.height 
      });
      
      // Test 2: Check CSS
      const style = window.getComputedStyle(button);
      console.log('🎨 Button styles:', {
        display: style.display,
        visibility: style.visibility,
        opacity: style.opacity,
        pointerEvents: style.pointerEvents,
        cursor: style.cursor
      });
      
      // Test 3: Check what's at the button's position
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const topElement = doc.elementFromPoint(centerX, centerY);
      
      if (topElement === button) {
        console.log('✅ Button is the topmost element');
      } else {
        console.error('❌ Something is covering the button:', topElement);
      }
      
      // Test 4: Add a test click listener
      console.log('🔧 Adding test click listener...');
      button.addEventListener('click', (e) => {
        console.log('🎉 SUCCESS! Click event fired!');
        console.log('   Event:', e);
        console.log('   Target:', e.target);
      });
      
      // Test 5: Try programmatic click
      console.log('🖱️ Triggering programmatic click...');
      button.click();
      
      console.log('');
      console.log('✅ Test complete. Now try clicking the button manually.');
      console.log('   If you see "🎉 SUCCESS!" the button works!');
    }
    
  } catch (err) {
    console.error('❌ Cannot access iframe:', err.message);
  }
}
