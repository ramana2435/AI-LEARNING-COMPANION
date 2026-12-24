// Direct test to check available Groq models
const https = require('https');

const GROQ_API_KEY = 'gsk_REDACTED';

// Disable SSL verification
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

console.log('='.repeat(60));
console.log('CHECKING AVAILABLE GROQ MODELS');
console.log('='.repeat(60));

// Test 1: List all available models
console.log('\n1. Fetching model list from Groq API...\n');

fetch('https://api.groq.com/openai/v1/models', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${GROQ_API_KEY}`,
    'Content-Type': 'application/json',
  }
})
.then(response => response.json())
.then(data => {
  console.log('✅ AVAILABLE MODELS:');
  console.log(JSON.stringify(data, null, 2));
  
  if (data.data && Array.isArray(data.data)) {
    console.log('\n📋 Model Names:');
    data.data.forEach(model => {
      console.log(`  - ${model.id}`);
    });
  }
})
.catch(error => {
  console.error('❌ Error fetching models:', error.message);
});

// Test 2: Try a simple completion with a known model
console.log('\n2. Testing simple completion...\n');

setTimeout(() => {
  const testModels = [
    'llama-3.3-70b-versatile',
    'llama-3.1-70b-versatile',
    'llama-3.1-8b-instant',
    'mixtral-8x7b-32768',
    'gemma2-9b-it',
    'llama3-70b-8192',
    'llama3-8b-8192'
  ];

  testModels.forEach(modelName => {
    fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: modelName,
        messages: [{ role: 'user', content: 'Say "hello"' }],
        max_tokens: 10
      })
    })
    .then(response => response.json())
    .then(data => {
      if (data.error) {
        console.log(`❌ ${modelName}: ${data.error.message || data.error.type}`);
      } else {
        console.log(`✅ ${modelName}: WORKS!`);
      }
    })
    .catch(error => {
      console.log(`❌ ${modelName}: ${error.message}`);
    });
  });
}, 2000);

console.log('\n' + '='.repeat(60));
