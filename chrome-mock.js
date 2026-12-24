/**
 * ClassRoom Helper — Chrome API Mock Layer v1.2.0
 *
 * Purpose: lets sidebar.html, options.html, and test-harness.html run
 * directly in a normal browser tab (outside the extension) for fast
 * development and demo purposes.
 *
 * FIX vs v1.1.0:
 *   getURL(path) now returns a full absolute URL  (location.origin + '/' + path)
 *   so that content.js can set iframe.src = chrome.runtime.getURL('sidebar.html')
 *   and the browser resolves it to a real file path instead of the bare string
 *   "sidebar.html" (which resolves relative to the current page and breaks when
 *   the harness is opened from a different directory).
 *
 * Additional fixes:
 *   - 'testApiKey' message is handled (returns mock success)
 *   - Storage key lookup is consistent with v1.2.0 schema
 *   - Cross-frame registry is preserved so harness ↔ sidebar iframe share state
 */

(function () {

  // ── Guard: do nothing when running inside a real extension ─────────────────
  const isRealExtension =
    typeof window.chrome !== 'undefined' &&
    typeof chrome.runtime !== 'undefined' &&
    typeof chrome.runtime.id === 'string' &&
    chrome.runtime.id !== '';

  if (isRealExtension) {
    // Real extension context — mock not needed
    return;
  }

  console.log('[chrome-mock] Standard browser detected — mock Chrome API active.');

  // ── Shared cross-frame registry ─────────────────────────────────────────────
  // Stored on window.top so the sidebar iframe and the harness host share the
  // exact same storage object and listener arrays.
  let root;
  try { root = window.top; } catch (e) { root = window; }

  if (!root.__chromeMockRegistry) {
    root.__chromeMockRegistry = {
      msgListeners:     [],   // chrome.runtime.onMessage listeners
      storageListeners: [],   // chrome.storage.onChanged listeners
      store: {
        // Default values that match the v1.2.0 storage schema
        groqApiKey:           'gsk_mock_key_for_testing_classroom_helper',
        ocrStatus:            'idle',
        boardContent:         '',
        ocrError:             null,
        explainStatus:        'idle',
        explainTextSelected:  null,
        explainResult:        null,
        chatHistory:          [],
        chatModel:            'openai/gpt-oss-20b',  // Updated to current working model
        userNotes:            '',
        lastCaptureTimestamp: null,
      },
    };
  }

  const reg = root.__chromeMockRegistry;

  // ── Mock board / OCR content ────────────────────────────────────────────────
  const MOCK_OCR = `## Lecture 4 — Artificial Neural Networks
### Topic: Perceptron Model (Slide 12 / 45)
**Course:** Introduction to AI

---

A **Perceptron** takes two inputs ($x_1$, $x_2$), multiplies each by a weight, adds a bias, and passes the result through an activation function.

#### Formula
\`\`\`
z = w₁·x₁ + w₂·x₂ + b
\`\`\`

#### Activation — ReLU
\`\`\`
y = ReLU(z) = max(0, z)
\`\`\`

#### Current weights
- $w_1$ = **0.8**
- $w_2$ = **−0.5**
- Bias $b$ = 0.1

> ReLU prevents the vanishing-gradient problem and is the default activation in modern deep networks.`;

  // ── Utility: notify all storage-change listeners ────────────────────────────
  function fireStorageChange(changes) {
    reg.storageListeners.forEach(fn => {
      try { fn(changes, 'local'); } catch (e) { console.error('[chrome-mock] storageListener error', e); }
    });
  }

  // ── Utility: notify all runtime-message listeners ───────────────────────────
  function fireMessage(message) {
    reg.msgListeners.forEach(fn => {
      try { fn(message, {}, () => {}); } catch (e) { console.error('[chrome-mock] msgListener error', e); }
    });
  }

  // ── Build the mock chrome object ────────────────────────────────────────────
  window.chrome = {

    // ── runtime ──────────────────────────────────────────────────────────────
    runtime: {
      id: 'mock-classroom-helper-id',

      /**
       * FIX: return a proper absolute URL so iframe.src resolves correctly.
       * In the test harness (opened as a local file or dev server),
       * window.location gives us the correct base.
       */
      getURL(path) {
        // Strip any leading slash so we don't double-up
        const clean = path.replace(/^\/+/, '');
        // Build absolute URL relative to the directory containing chrome-mock.js
        // (which is the extension root).
        const base = window.location.href.replace(/\/[^/]*$/, '/');
        return base + clean;
      },

      openOptionsPage() {
        const url = window.chrome.runtime.getURL('options.html');
        window.open(url, '_blank', 'width=560,height=740,resizable=yes');
      },

      lastError: null,

      onMessage: {
        addListener(fn) {
          if (!reg.msgListeners.includes(fn)) reg.msgListeners.push(fn);
        },
        removeListener(fn) {
          reg.msgListeners = reg.msgListeners.filter(l => l !== fn);
        },
      },

      /**
       * sendMessage — simulates background.js responses for every action
       * the extension uses.
       */
      sendMessage(message, callback) {
        console.log('[chrome-mock] sendMessage:', message.action, message);

        // Deliver to any registered onMessage listeners (e.g., sidebar.js)
        setTimeout(() => fireMessage(message), 0);

        // Simulate background.js response
        setTimeout(() => {
          _handleBackgroundMessage(message, callback);
        }, 0);

        return true;
      },
    },

    // ── storage.local ─────────────────────────────────────────────────────────
    storage: {
      local: {
        get(keys, callback) {
          const result = {};

          if (keys == null) {
            // Return full store copy
            Object.assign(result, reg.store);
          } else if (typeof keys === 'string') {
            result[keys] = reg.store[keys];
          } else if (Array.isArray(keys)) {
            keys.forEach(k => { result[k] = reg.store[k]; });
          } else if (typeof keys === 'object') {
            // Object form: keys are keys, values are defaults
            Object.entries(keys).forEach(([k, def]) => {
              result[k] = k in reg.store ? reg.store[k] : def;
            });
          }

          setTimeout(() => { if (callback) callback(result); }, 0);
        },

        set(items, callback) {
          const changes = {};
          Object.entries(items).forEach(([k, newValue]) => {
            const oldValue = reg.store[k];
            reg.store[k] = newValue;
            changes[k] = { oldValue, newValue };
          });
          setTimeout(() => {
            fireStorageChange(changes);
            if (callback) callback();
          }, 0);
        },

        remove(keys, callback) {
          const arr = Array.isArray(keys) ? keys : [keys];
          const changes = {};
          arr.forEach(k => {
            changes[k] = { oldValue: reg.store[k], newValue: undefined };
            delete reg.store[k];
          });
          setTimeout(() => {
            fireStorageChange(changes);
            if (callback) callback();
          }, 0);
        },
      },

      onChanged: {
        addListener(fn) {
          if (!reg.storageListeners.includes(fn)) reg.storageListeners.push(fn);
        },
        removeListener(fn) {
          reg.storageListeners = reg.storageListeners.filter(l => l !== fn);
        },
      },
    },

    // ── tabs (stub — only used by popup.js in real extension) ─────────────────
    tabs: {
      query(_opts, callback) { if (callback) callback([]); },
      sendMessage(_id, _msg, callback) { if (callback) callback(); },
    },

    // ── commands (stub) ───────────────────────────────────────────────────────
    commands: {
      onCommand: { addListener() {} },
    },
  };

  // ── Background message handler (mock implementation of background.js) ───────
  function _handleBackgroundMessage(msg, callback) {
    const cb = (typeof callback === 'function') ? callback : () => {};

    switch (msg.action) {

      // ── captureTab ──────────────────────────────────────────────────────────
      case 'captureTab': {
        // Return a mock SVG chalkboard encoded as a data URL
        const svgDataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(_mockChalkboardSVG());
        cb({ success: true, dataUrl: svgDataUrl });
        break;
      }

      // ── performOCR ─────────────────────────────────────────────────────────
      case 'performOCR': {
        console.log('[chrome-mock] Simulating Groq Vision OCR (1.2s delay)…');
        // Update storage exactly as background.js does
        window.chrome.storage.local.set({
          ocrStatus: 'loading',
          ocrError: null,
        });

        setTimeout(() => {
          window.chrome.storage.local.set({
            boardContent:         MOCK_OCR,
            ocrStatus:            'success',
            lastCaptureTimestamp: Date.now(),
          }, () => {
            cb({ success: true, text: MOCK_OCR });
          });
        }, 1200);
        break;
      }

      // ── askChatbot ─────────────────────────────────────────────────────────
      case 'askChatbot': {
        console.log('[chrome-mock] Simulating Groq LLM chat response (0.9s delay)…');
        setTimeout(() => {
          const reply = _generateMockChatReply(msg.messages);
          cb({ success: true, text: reply });
        }, 900);
        break;
      }

      // ── explainText ────────────────────────────────────────────────────────
      case 'explainText': {
        console.log('[chrome-mock] Simulating Groq explanation for:', msg.selectedText);
        setTimeout(() => {
          const explanation = _generateMockExplanation(msg.selectedText);
          // Write to storage — sidebar picks up via onChanged
          window.chrome.storage.local.set({
            explainStatus:       'success',
            explainTextSelected: msg.selectedText,
            explainResult:       explanation,
          }, () => {
            cb({ success: true, text: explanation });
          });
        }, 1000);
        break;
      }

      // ── testApiKey ─────────────────────────────────────────────────────────
      // FIX: New action added in v1.2.0 — options.js now routes the test
      // through background.js. Mock returns a canned success response.
      case 'testApiKey': {
        console.log('[chrome-mock] Simulating API key test for key:', msg.apiKey?.slice(0, 8) + '…');
        setTimeout(() => {
          if (msg.apiKey && msg.apiKey.length > 10) {
            cb({ success: true, reply: 'OK' });
          } else {
            cb({ success: false, error: 'Mock: key too short to be valid.' });
          }
        }, 600);
        break;
      }

      default:
        // Unknown action — return empty success so callers don't hang
        cb({ success: true });
        break;
    }
  }

  // ── Mock SVG chalkboard (returned by captureTab) ────────────────────────────
  function _mockChalkboardSVG() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
  <rect width="800" height="500" fill="#0d1117"/>
  <!-- grid -->
  <path d="M0,50H800 M0,100H800 M0,150H800 M0,200H800 M0,250H800 M0,300H800 M0,350H800 M0,400H800 M0,450H800"
        stroke="#1a2233" stroke-width="1"/>
  <path d="M100,0V500 M200,0V500 M300,0V500 M400,0V500 M500,0V500 M600,0V500 M700,0V500"
        stroke="#1a2233" stroke-width="1"/>

  <!-- Title -->
  <text x="50" y="72" fill="#a78bfa" font-family="system-ui,sans-serif" font-size="24" font-weight="bold">
    LECTURE 4: ARTIFICIAL NEURAL NETWORKS
  </text>

  <!-- Input neurons -->
  <circle cx="150" cy="210" r="26" fill="#1d4ed8" stroke="#60a5fa" stroke-width="2"/>
  <text x="150" y="216" fill="#fff" font-family="sans-serif" font-size="15" text-anchor="middle">x₁</text>

  <circle cx="150" cy="310" r="26" fill="#1d4ed8" stroke="#60a5fa" stroke-width="2"/>
  <text x="150" y="316" fill="#fff" font-family="sans-serif" font-size="15" text-anchor="middle">x₂</text>

  <!-- Summation neuron -->
  <circle cx="360" cy="260" r="32" fill="#059669" stroke="#34d399" stroke-width="2"/>
  <text x="360" y="267" fill="#fff" font-family="sans-serif" font-size="18" text-anchor="middle">∑</text>

  <!-- Activation neuron -->
  <circle cx="560" cy="260" r="26" fill="#b45309" stroke="#fbbf24" stroke-width="2"/>
  <text x="560" y="266" fill="#fff" font-family="sans-serif" font-size="13" text-anchor="middle">f(z)</text>

  <!-- Connections -->
  <line x1="176" y1="210" x2="328" y2="255" stroke="#6b7280" stroke-width="1.5" stroke-dasharray="5,4"/>
  <text x="248" y="222" fill="#9ca3af" font-family="sans-serif" font-size="12">w₁=0.8</text>

  <line x1="176" y1="310" x2="328" y2="265" stroke="#6b7280" stroke-width="1.5" stroke-dasharray="5,4"/>
  <text x="248" y="308" fill="#9ca3af" font-family="sans-serif" font-size="12">w₂=−0.5</text>

  <line x1="392" y1="260" x2="534" y2="260" stroke="#9ca3af" stroke-width="1.5"/>
  <line x1="586" y1="260" x2="690" y2="260" stroke="#fbbf24" stroke-width="2"/>
  <text x="698" y="266" fill="#fbbf24" font-family="sans-serif" font-size="14">y</text>

  <!-- Formulas -->
  <text x="300" y="365" fill="#e2e8f0" font-family="Georgia,serif" font-size="19">z = w₁x₁ + w₂x₂ + b</text>
  <text x="300" y="405" fill="#fbbf24" font-family="Georgia,serif" font-size="19">y = ReLU(z) = max(0, z)</text>

  <!-- Info box -->
  <rect x="530" y="66" width="228" height="96" rx="10"
        fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.08)"/>
  <text x="550" y="96"  fill="#9ca3af" font-family="sans-serif" font-size="12">Course: Introduction to AI</text>
  <text x="550" y="117" fill="#9ca3af" font-family="sans-serif" font-size="12">Slide: 12 / 45</text>
  <text x="550" y="140" fill="#ef4444" font-family="sans-serif" font-size="12" font-weight="bold">
    Topic: Perceptron Model
  </text>
</svg>`;
  }

  // ── Mock chat replies ────────────────────────────────────────────────────────
  function _generateMockChatReply(messages) {
    const last = (messages[messages.length - 1]?.content || '').toLowerCase();

    if (last.includes('relu') || last.includes('activation')) {
      return `**ReLU** (Rectified Linear Unit) is defined as:

\`\`\`
f(x) = max(0, x)
\`\`\`

- Outputs input directly when positive
- Outputs **zero** for any negative input
- Avoids the vanishing-gradient problem common in older activations (sigmoid, tanh)

It is the default activation in most modern neural networks.`;
    }

    if (last.includes('weight') || last.includes('w1') || last.includes('w2')) {
      return `**Weights** control the strength of connections between neurons.

- **Positive weight** (e.g. $w_1 = 0.8$) → amplifies that input's influence
- **Negative weight** (e.g. $w_2 = -0.5$) → inhibits that input

During training, a learning algorithm (e.g. gradient descent + backprop) adjusts weights to minimise the loss function.`;
    }

    if (last.includes('bias') || last.includes(' b ') || last.includes('b =')) {
      return `The **bias** $b$ shifts the activation threshold independently of the inputs.

Think of it as the *intercept* in a linear equation:
\`\`\`
z = w₁x₁ + w₂x₂ + b
\`\`\`

Without a bias, the decision boundary is forced through the origin, severely limiting the model's flexibility.`;
    }

    if (last.includes('perceptron')) {
      return `A **Perceptron** is the simplest neural unit, first described by Frank Rosenblatt (1958).

It computes a **weighted sum** of its inputs plus a bias:
\`\`\`
z = Σ wᵢxᵢ + b
\`\`\`
…then applies an **activation function** to produce the output $y$.

Modern deep networks are built from many such units arranged in layers — forming a **Multi-Layer Perceptron (MLP)**.`;
    }

    // Generic reply
    return `Great question! Based on the board content about **Artificial Neural Networks**:

The lecture covers the **Perceptron Model** where:
- Inputs $x_1, x_2$ are multiplied by weights $w_1, w_2$
- A bias $b$ is added
- The result passes through **ReLU** to give output $y$

What specific part would you like me to dig into?`;
  }

  // ── Mock explanations ────────────────────────────────────────────────────────
  function _generateMockExplanation(term) {
    const t = (term || '').toLowerCase();

    if (t.includes('algorithm')) {
      return `## Algorithm

**What it is:** An algorithm is a finite, ordered set of well-defined instructions designed to solve a specific problem or perform a computation. Think of it as a recipe — a precise series of steps that, when followed correctly, always produces the correct result.

**How it works:**
1. **Input** — The algorithm receives some input data
2. **Processing** — It applies a defined sequence of operations
3. **Decision** — It may branch based on conditions (if/else)
4. **Repeat** — It may loop until a condition is met
5. **Output** — It produces a result and terminates

**Real-world example:** Google Maps finding the shortest route is an algorithm. It takes your start/end location as input, processes road data, and outputs the optimal path. Sorting your email by date is also an algorithm.

**Key points to remember:**
- Every algorithm must **terminate** (finish in finite steps)
- It must be **deterministic** (same input → same output every time)
- It must be **effective** (each step must be doable)
- Algorithms are measured by **time complexity** (speed) and **space complexity** (memory)
- Famous algorithms: Binary Search, Bubble Sort, Dijkstra's, QuickSort

**Related concepts:** Data structures, Big-O notation, recursion, pseudocode, flowchart`;
    }

    if (t.includes('perceptron')) {
      return `## Perceptron

**What it is:** A Perceptron is the simplest model of a biological neuron, first proposed by Frank Rosenblatt in 1958. It is the fundamental building block of all neural networks — a single computational unit that takes multiple inputs, weights them, and produces a binary output.

**How it works:**
1. Receives inputs: $x_1, x_2, ..., x_n$
2. Multiplies each input by a learned weight: $w_1, w_2, ..., w_n$
3. Sums the weighted inputs plus a bias: $z = \\sum w_i x_i + b$
4. Applies an activation function: $y = f(z)$

**Real-world example:** A spam filter is like a perceptron — it takes features of an email (contains "buy now", from unknown sender, etc.) as inputs, weights their importance, and outputs: spam (1) or not spam (0).

**Key points to remember:**
- Can only solve **linearly separable** problems
- Uses the **step function** as activation in the classic form
- Modern networks use **ReLU** or **sigmoid** instead
- A single perceptron = 1 layer; many perceptrons = multi-layer network (MLP)
- Training uses the **Perceptron Learning Rule** to adjust weights

**Related concepts:** Neural networks, activation functions, backpropagation, gradient descent, MLP`;
    }

    if (t.includes('relu')) {
      return `## ReLU (Rectified Linear Unit)

**What it is:** ReLU is an activation function used in neural networks. It introduces non-linearity into the model, which allows neural networks to learn complex patterns. It is currently the most widely used activation function in deep learning.

**How it works:**
\`\`\`
ReLU(z) = max(0, z)
\`\`\`
- If the input is **positive** → output equals the input (identity)
- If the input is **zero or negative** → output is **0**

**Real-world example:** Imagine a light dimmer — ReLU is like a dimmer that does nothing when you turn it below zero (stays off), but linearly increases brightness for positive values.

**Key points to remember:**
- Solves the **vanishing gradient problem** that plagued sigmoid/tanh
- Computationally very cheap (just a comparison operation)
- Can suffer from **dying ReLU problem** (neurons stuck at 0)
- Variants: **Leaky ReLU**, **ELU**, **GELU** fix the dying neuron issue
- Used in almost every modern deep learning model (CNNs, transformers)

**Related concepts:** Activation functions, vanishing gradient, sigmoid, softmax, backpropagation`;
    }

    // Generic rich explanation
    return `## ${term}

**What it is:** "${term}" is a concept encountered in this class. Based on the context on the board, it is part of the core topic being discussed. Below is a structured breakdown to help you understand it fully.

**How it works:**
- It operates within a defined system or framework
- It interacts with related concepts to produce a specific outcome
- Understanding its mechanism requires knowing the inputs, process, and output

**Real-world example:** Consider how this concept appears in everyday scenarios — it often manifests as a process or rule that governs how systems behave predictably.

**Key points to remember:**
- Understand the **definition** precisely (not just vaguely)
- Know the **conditions** under which it applies
- Be able to give a **concrete example** in an exam
- Connect it to **related concepts** from this lecture

**Related concepts:** Review your class notes and the board content above for directly related terms — ask me in the Chat tab for more details on any of them!`;
  }

})();
