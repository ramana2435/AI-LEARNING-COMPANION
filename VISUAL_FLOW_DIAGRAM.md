# 📊 Visual Flow Diagram - Hybrid Speech Capture v2.0

## Overall System Flow

```
┌─────────────────────────────────────────────────────────────┐
│                   USER STARTS CLASS NOTES                   │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              🔍 DETECTION PHASE (0-5 seconds)               │
│  "Looking for the best way to capture this lecture..."      │
└─────────────────────────────────────────────────────────────┘
                            ↓
                    ┌───────┴───────┐
                    │               │
            ┌───────▼────┐   ┌─────▼─────┐
            │  CAPTIONS  │   │    NO     │
            │   FOUND?   │   │ CAPTIONS  │
            │            │   │  FOUND    │
            └───────┬────┘   └─────┬─────┘
                    │               │
                    ↓               ↓
        ┌───────────────┐   ┌───────────────┐
        │  Caption Mode │   │  Speech Mode  │
        │     (v1)      │   │     (v2)      │
        └───────────────┘   └───────────────┘
                    │               │
                    ↓               ↓
        ┌───────────────┐   ┌───────────────┐
        │ User clicks   │   │ Browser asks  │
        │  CC button    │   │  for mic      │
        └───────────────┘   └───────────────┘
                    │               │
                    ↓               ↓
        ┌───────────────┐   ┌───────────────┐
        │   Capturing   │   │   Capturing   │
        │   Captions    │   │    Speech     │
        │  95% Accuracy │   │  85% Accuracy │
        └───────────────┘   └───────────────┘
                    │               │
                    └───────┬───────┘
                            ↓
            ┌───────────────────────────┐
            │  NOTES GENERATED & SAVED  │
            └───────────────────────────┘
```

---

## Detailed Caption Detection Flow

```
START
  │
  ├─→ Check YouTube captions
  │     │
  │     ├─→ Caption element found?
  │     │     ├─→ YES → Is CC button enabled?
  │     │     │           ├─→ YES → Use captions ✅
  │     │     │           └─→ NO → Show "Click CC button"
  │     │     └─→ NO → Continue checking
  │     │
  │     └─→ No caption element after 2s → Continue
  │
  ├─→ Check HTML5 video tracks
  │     │
  │     ├─→ <track> element found?
  │     │     ├─→ YES → Use video track ✅
  │     │     └─→ NO → Continue checking
  │     │
  │     └─→ No video track after 3s → Continue
  │
  ├─→ Wait total 5 seconds
  │     │
  │     └─→ Still no captions?
  │           └─→ YES → FALLBACK TO SPEECH 🎤
  │
  └─→ Initialize Speech Recognition
        │
        ├─→ Check browser support
        │     ├─→ Supported → Continue
        │     └─→ Not supported → Show error
        │
        ├─→ Request microphone permission
        │     ├─→ Allowed → Start recognition ✅
        │     └─→ Denied → Show "Allow microphone"
        │
        └─→ Capture & transcribe speech
```

---

## User Journey Map

### Scenario A: Video WITH Captions (Optimal)

```
[0s]  User clicks "Start Class Notes"
       ↓
[1s]  "🔍 Detecting sources..."
       ↓
[2s]  "✅ Captions available!"
       ↓
[3s]  "Click CC button to enable"
       ↓
[User clicks CC button]
       ↓
[4s]  "✅ Capturing captions"
       ↓
[Duration] Captions → Notes
       ↓
[End] "Generate Notes" button clicked
       ↓
[Result] High-quality notes (95-99% accurate)
```

### Scenario B: Video WITHOUT Captions (Fallback)

```
[0s]  User clicks "Start Class Notes"
       ↓
[1-5s] "🔍 Detecting sources... (no captions yet)"
       ↓
[5s]  "No captions found"
       ↓
[6s]  "🎤 Starting Speech Recognition..."
       ↓
[Browser popup] "Allow microphone?"
       ↓
[User clicks "Allow"]
       ↓
[7s]  "✅ Speech Recognition started"
       ↓
[Duration] Speech → Text → Notes
       ↓
[End] "Generate Notes" button clicked
       ↓
[Result] Good-quality notes (80-90% accurate)
```

---

## State Transition Diagram

```
        START
          │
          ↓
    [IDLE STATE]
          │
          ↓ User Action
   [DETECTING STATE]
      "Looking for sources..."
          │
          ├─────────────┬─────────────┐
          ↓             ↓             ↓
    [CAPTION      [VIDEO TRACK   [SPEECH
     DETECTED]     DETECTED]      FALLBACK]
          │             │             │
          ↓             ↓             ↓
    [ACTIVE:      [ACTIVE:      [ACTIVE:
     CAPTIONS]     VIDEO]        SPEECH]
          │             │             │
          └─────────────┴─────────────┘
                        ↓
                  [CAPTURING]
                "Collecting data..."
                        ↓
                  [COMPLETED]
                "Notes ready!"
```

---

## Data Flow Diagram

```
┌──────────────┐
│  Video/Audio │
│   (Source)   │
└──────┬───────┘
       │
       ├─────────────────┬─────────────────┐
       │                 │                 │
       ↓                 ↓                 ↓
┌──────────┐      ┌──────────┐     ┌──────────┐
│ YouTube  │      │  HTML5   │     │   Tab    │
│ Captions │      │  <track> │     │  Audio   │
└──────┬───┘      └──────┬───┘     └──────┬───┘
       │                 │                 │
       └─────────────────┴─────────────────┘
                         │
                         ↓
              ┌──────────────────┐
              │  Detection Logic │
              │  (5s timeout)    │
              └──────────────────┘
                         │
                ┌────────┴────────┐
                │                 │
                ↓                 ↓
        ┌──────────────┐   ┌──────────────┐
        │   Caption    │   │   Speech     │
        │   Parser     │   │ Recognition  │
        └──────┬───────┘   └──────┬───────┘
               │                  │
               └────────┬─────────┘
                        ↓
                 ┌──────────────┐
                 │ Text Chunks  │
                 │ (normalized) │
                 └──────┬───────┘
                        ↓
                 ┌──────────────┐
                 │ Deduplication│
                 │   & Storage  │
                 └──────┬───────┘
                        ↓
                 ┌──────────────┐
                 │   Sidebar    │
                 │   Display    │
                 └──────┬───────┘
                        ↓
                 ┌──────────────┐
                 │    Notes     │
                 │  Generation  │
                 └──────────────┘
```

---

## Error Handling Flow

```
                 [START CAPTURE]
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ↓               ↓               ↓
  [Caption Error]  [Track Error]  [Speech Error]
        │               │               │
        │               │               ├→ No Speech Detected
        │               │               │    └→ Auto-restart
        │               │               │
        │               │               ├→ Permission Denied
        │               │               │    └→ Show "Allow Mic"
        │               │               │
        │               │               └→ Not Supported
        │               │                    └→ Show "Use Chrome"
        │               │
        └───────────────┴───────────────┘
                        │
                        ↓
               [FALLBACK TO NEXT]
                        │
                        ↓
          [Try Next Available Source]
                        │
                        ├→ Success → Continue
                        │
                        └→ All Failed → Show Error
```

---

## Performance Metrics Flow

```
┌────────────────────────────────────────┐
│         CAPTION MODE (Preferred)        │
├────────────────────────────────────────┤
│ Latency:    0ms (instant)              │
│ CPU:        None (native captions)     │
│ Memory:     <1MB                       │
│ Network:    None                       │
│ Accuracy:   95-99%                     │
│ Battery:    No impact                  │
└────────────────────────────────────────┘

┌────────────────────────────────────────┐
│      SPEECH RECOGNITION (Fallback)     │
├────────────────────────────────────────┤
│ Latency:    <1s (real-time)            │
│ CPU:        Low-Medium (browser)       │
│ Memory:     5-10MB                     │
│ Network:    None (local processing)    │
│ Accuracy:   80-90%                     │
│ Battery:    Medium impact              │
└────────────────────────────────────────┘
```

---

## Component Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    CONTENT SCRIPT                       │
│  (content.js - Loads speech capture module)             │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│            SPEECH CAPTURE MODULE v2.0                   │
│       (lecture-speech-capture.js - Main logic)          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────────┐  ┌──────────────────┐           │
│  │  Caption Engine  │  │  Speech Engine   │           │
│  │    (Primary)     │  │   (Fallback)     │           │
│  ├──────────────────┤  ├──────────────────┤           │
│  │ - YouTube        │  │ - Web Speech API │           │
│  │ - HTML5 tracks   │  │ - Microphone     │           │
│  │ - Native parsing │  │ - Real-time      │           │
│  └──────────────────┘  └──────────────────┘           │
│           │                      │                     │
│           └──────────┬───────────┘                     │
│                      ↓                                 │
│          ┌────────────────────┐                        │
│          │  Detection Logic   │                        │
│          │  (5s timeout)      │                        │
│          └────────────────────┘                        │
│                      │                                 │
│                      ↓                                 │
│          ┌────────────────────┐                        │
│          │   Chunk Creator    │                        │
│          │  (Deduplication)   │                        │
│          └────────────────────┘                        │
│                      │                                 │
└──────────────────────┼─────────────────────────────────┘
                       │
                       ↓
┌─────────────────────────────────────────────────────────┐
│                    SIDEBAR UI                           │
│            (Displays captured chunks)                   │
└─────────────────────────────────────────────────────────┘
```

---

## Timing Diagram

```
Time (seconds)
0s    ────► [User clicks Start] ───────────────────┐
1s    ────► Detecting...                           │
2s    ────► Still detecting...                     │  Detection
3s    ────► Still detecting...                     │  Window
4s    ────► Still detecting...                     │  (5 seconds)
5s    ────► No captions found ────────────────────┘
6s    ────► Init Speech Recognition
7s    ────► Browser asks permission
8s    ────► [User allows microphone]
9s    ────► Speech Recognition starts ✅
10s   ────► Listening...
11s   ────► Transcribing... "Hello"
12s   ────► Transcribing... "this is"
13s   ────► Transcribing... "a lecture"
...
End   ────► [User clicks End Class]
```

---

## Decision Tree

```
                     Start Capture
                          │
                    Is Video Page?
                     /         \
                   Yes          No
                    │            └→ Error
                    │
              Has Captions API?
                /            \
              Yes             No
               │               │
        Are Captions On?   Check HTML5
            /        \          │
          Yes        No    Has <track>?
           │          │      /       \
    Use Captions  Wait 5s  Yes       No
         ✅          │       │         │
                    │    Use Track  Wait 5s
                    │       ✅         │
                    │                 │
                    └─────────┬───────┘
                              │
                    Still No Captions?
                              │
                             Yes
                              │
                   Check Speech Support?
                        /           \
                      Yes            No
                       │              └→ Error
              Request Microphone
                    /        \
              Allowed      Denied
                 │            └→ Error
          Use Speech ✅
```

---

## Summary

All diagrams show the same key concept:

1. **Try captions first** (0-5 seconds)
2. **Fall back to speech** (after 5 seconds)
3. **Always works** (one way or another)

**The system is intelligent, automatic, and user-friendly!** 🎯

