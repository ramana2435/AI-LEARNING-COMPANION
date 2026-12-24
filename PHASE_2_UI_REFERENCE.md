# CLASS NOTES MODE - UI REFERENCE GUIDE

## 📱 Visual Reference for Phase 2 UI

This document shows what the Class Notes Mode UI should look like.

---

## 🎨 UI State 1: IDLE STATE (Before Starting Session)

### What You See:
```
┌──────────────────────────────────────────────────────────┐
│  📋 Board    💬 Chat    📒 Doubts    [🎓 Class]          │ ← Tab Navigation
├──────────────────────────────────────────────────────────┤
│                                                           │
│  🎓 Class Notes Mode                                     │ ← Large heading
│                                                           │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                           │
│  Select Output Language:                                  │ ← Label
│  ┌─────────────────────────────────────────────────┐   │
│  │  English                                    ▼   │   │ ← Dropdown
│  └─────────────────────────────────────────────────┘   │
│                                                           │
│  ┌───────────────────────────────────────────────────┐ │
│  │         ▶ Start Class Notes                       │ │ ← Green button
│  └───────────────────────────────────────────────────┘ │
│                                                           │
│  ┌───────────────────────────────────────────────────┐ │
│  │  ℹ️ Class Notes will be generated in the          │ │
│  │     selected language using AI.                   │ │ ← Info box (blue)
│  │                                                    │ │
│  │  • Speech recognition (if available)              │ │
│  │  • Visual content from board                      │ │
│  │  • Selected text highlights                       │ │
│  └───────────────────────────────────────────────────┘ │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

### Color Scheme:
- **Background:** Light purple gradient (`#f5f3ff`)
- **Dropdown:** White with purple border
- **Start Button:** Green background (`#10b981`), white text
- **Info Box:** Light blue background (`rgba(59, 130, 246, 0.1)`)

### Language Dropdown Options:
When clicked, shows:
```
┌─────────────────────────────┐
│ English                     │ ← Default
│ తెలుగు (Telugu)             │
│ हिंदी (Hindi)               │
│ தமிழ் (Tamil)               │
│ ಕನ್ನಡ (Kannada)             │
│ മലയാളം (Malayalam)           │
└─────────────────────────────┘
```

---

## 🎨 UI State 2: ACTIVE STATE (Session Running)

### What You See:
```
┌──────────────────────────────────────────────────────────┐
│  📋 Board    💬 Chat    📒 Doubts    [🎓 Class]          │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  🎓 Class Notes Mode                                     │
│                                                           │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                           │
│  🟢 Recording in Telugu                                  │ ← Pulsing green indicator
│     (Animated pulse effect)                               │
│                                                           │
│  ⏱️ 00:03:45                                            │ ← Timer (HH:MM:SS)
│                                                           │
│  ┌───────────────────────────────────────────────────┐ │
│  │  📊 Session Info                                   │ │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │ │
│  │                                                    │ │
│  │  Started: 3:45 PM                                 │ │ ← Session start time
│  │  Duration: 00:03:45                               │ │ ← Elapsed time
│  │  Language: Telugu                                 │ │ ← Selected language
│  └───────────────────────────────────────────────────┘ │
│                                                           │
│  ┌───────────────────────────────────────────────────┐ │
│  │  📈 Capture Statistics                             │ │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │ │
│  │                                                    │ │
│  │  🎤 Speech Segments: 0                            │ │ ← Phase 3 will populate
│  │  📷 Visual Captures: 0                            │ │ ← Phase 4 will populate
│  │  ✏️  Text Selections: 0                            │ │ ← Phase 5 will populate
│  └───────────────────────────────────────────────────┘ │
│                                                           │
│  ┌───────────────────────────────────────────────────┐ │
│  │         ⏹ End Class Notes                         │ │ ← Red button
│  └───────────────────────────────────────────────────┘ │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

### Color Scheme:
- **Recording Indicator:** Green text with pulsing green dot
- **Timer:** Large, bold purple text (`3rem`, `#6d28d9`)
- **Session Info Box:** White background, subtle shadow
- **Capture Stats Box:** White background, subtle shadow
- **End Button:** Red background (`#ef4444`), white text

### Animation:
The green dot (🟢) pulses continuously:
```css
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
/* Duration: 2 seconds, infinite loop */
```

---

## 🎨 UI State 3: ENDING STATE (Brief Transition)

### What You See:
```
┌──────────────────────────────────────────────────────────┐
│  📋 Board    💬 Chat    📒 Doubts    [🎓 Class]          │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  🎓 Class Notes Mode                                     │
│                                                           │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                           │
│  ⏳ Processing notes...                                  │ ← Status message
│                                                           │
│  (Brief loading state, ~1-2 seconds)                     │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

**Duration:** ~1.5 seconds  
**Then:** Returns to Idle State automatically

---

## 📏 Sizing & Spacing

### Typography:
```css
Heading: 1.75rem (28px), bold, purple
Timer: 3rem (48px), bold, purple
Section labels: 0.875rem (14px), gray
Body text: 0.9375rem (15px), gray
Button text: 0.875rem (14px), medium weight
```

### Spacing:
```css
Container padding: 20px
Section gap: 16px
Button height: 42px
Dropdown height: 42px
Box padding: 16px
```

### Border Radius:
```css
Buttons: 8px
Dropdowns: 8px
Info boxes: 12px
```

---

## 🎨 Color Palette

### Primary Colors:
```css
Purple (Brand): #8b5cf6
Purple Dark: #6d28d9
Purple Light: #f5f3ff
```

### Action Colors:
```css
Green (Start): #10b981
Green Light: #d1fae5
Red (End): #ef4444
Red Light: #fee2e2
Blue (Info): #3b82f6
Blue Light: rgba(59, 130, 246, 0.1)
```

### Text Colors:
```css
Primary: #1f2937
Secondary: #6b7280
Muted: #9ca3af
```

### Backgrounds:
```css
Container: linear-gradient(135deg, #f5f3ff 0%, #faf5ff 100%)
Boxes: #ffffff
Border: rgba(139, 92, 246, 0.2)
```

---

## 🔄 State Transitions

### Idle → Active Transition:
```
User clicks "Start Class Notes"
    ↓
1. Hide idle view (.hidden class added)
2. Show active view (.hidden class removed)
3. Timer starts at 00:00:00
4. Recording indicator pulses
5. Session info displays
6. Stats show 0, 0, 0
   
Duration: Instant (CSS transitions handle smoothness)
```

### Active → Idle Transition:
```
User clicks "End Class Notes"
    ↓
1. Status changes to "Processing notes..."
2. Timer stops
3. Wait 1.5 seconds (simulated processing)
4. Hide active view
5. Show idle view
6. Reset all counters
7. Language selection preserved
   
Duration: ~1.5 seconds total
```

---

## 📱 Responsive Behavior

### Sidebar Width: Fixed at ~400px
- All elements scale proportionally
- Text wraps naturally
- Buttons span full width (minus padding)

### Font Scaling:
- Timer: Scales slightly smaller on narrow viewports
- All other text maintains readability

### Touch Targets:
- Minimum 42px height for all interactive elements
- Adequate spacing between clickable areas

---

## ✅ Visual Verification Checklist

When testing, verify these visual elements:

### Idle State:
- [ ] Purple gradient background visible
- [ ] Language dropdown shows English by default
- [ ] Start button is green with white text
- [ ] Info box has light blue background
- [ ] All text is readable and properly aligned
- [ ] No console errors about missing styles

### Active State:
- [ ] Green dot animation pulses smoothly (2s cycle)
- [ ] Timer font is large and bold (3rem)
- [ ] Session info box has white background
- [ ] All stats show "0" initially
- [ ] End button is red with white text
- [ ] Recording indicator says "Recording in [Language]"

### Transitions:
- [ ] Smooth fade between idle/active states
- [ ] No layout shifts or jumps
- [ ] Processing message appears briefly
- [ ] Language selection preserved after ending

### Cross-Tab Consistency:
- [ ] Class tab has same header height as other tabs
- [ ] Sidebar scrolls smoothly if content overflows
- [ ] Tab switching is instant and smooth

---

## 🎭 Accessibility Features

### Already Implemented:
- Semantic HTML structure
- Proper heading hierarchy (h1 → sections)
- Sufficient color contrast (WCAG AA compliant)
- Readable font sizes (minimum 14px)
- Clear button labels
- Keyboard-accessible dropdowns

### Phase 2 Specific:
- Language dropdown uses native `<select>` (screen reader friendly)
- Status updates are in plain text (readable by screen readers)
- Buttons have descriptive labels ("Start Class Notes", not just "Start")

---

## 🐛 Common Visual Issues

### Issue: Recording indicator not pulsing
**Check:** 
- CSS animation defined? (`.recording-indicator .recording-dot`)
- Animation running? (Check browser DevTools → Animations)

### Issue: Timer not visible
**Check:**
- Font size applied? (`font-size: 3rem`)
- Color set? (`color: var(--primary)`)
- Element not hidden? (Check `.hidden` class)

### Issue: Boxes look flat (no shadow)
**Check:**
- Box shadow CSS:
  ```css
  box-shadow: 0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06);
  ```

### Issue: Colors look wrong
**Check:**
- CSS custom properties defined in `:root`?
- Browser supports CSS variables? (All modern browsers do)

---

## 📸 Screenshots Checklist

When reporting Phase 2 completion, include screenshots of:

1. **Idle State** - Language dropdown showing English
2. **Language Options** - Dropdown expanded showing all 6 languages
3. **Active State** - Session running with timer at ~00:00:15
4. **All 4 Tabs** - Navigation bar showing Board, Chat, Doubts, Class
5. **Board Tab** - Proving existing features still work
6. **Chat Tab** - Proving chatbot still works

---

**UI Design Completed:** September 30, 2026  
**Design System:** Material-inspired with custom purple theme  
**Browser Compatibility:** Chrome 90+, Edge 90+, Brave, Opera
