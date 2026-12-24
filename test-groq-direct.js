// Direct test of Groq API to debug the connection issue
const fs = require('fs');
const path = require('path');

// Read the API key from .env.local
const envPath = path.join(__dirname, 'doubttree-web', '.env.local');
let apiKey = '';

try {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const match = envContent.match(/GROQ_API_KEY=(.+)/);
  apiKey = match ? match[1].trim() : '';
  console.log('✅ API Key found:', apiKey.substring(0, 10) + '...' + apiKey.slice(-5));
} catch (error) {
  console.log('❌ Could not read .env.local:', error.message);
  process.exit(1);
}

if (!apiKey || apiKey === 'gsk_your_api_key_here') {
  console.log('❌ API key not properly configured');
  process.exit(1);
}

// Test function
async function testGroqAPI() {
  console.log('\n🧪 Testing Groq API Connection...\n');

  const models = [
    'llama-3.1-8b-instant',
    'llama-3.1-70b-versatile',
    'meta-llama/llama-3.1-8b-instruct'
  ];

  for (const model of models) {
    console.log(`Testing model: ${model}`);
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: 'You are a helpful assistant.' },
            { role: 'user', content: 'Say hello in one sentence.' }
          ],
          temperature: 0.7,
          max_tokens: 50,
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      console.log(`  Status: ${response.status} ${response.statusText}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.log(`  Error: ${errorText}`);
        continue;
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      
      if (content) {
        console.log(`  ✅ SUCCESS: ${content.trim()}`);
        console.log(`\n🎉 Working model found: ${model}`);
        return;
      } else {
        console.log(`  ❌ No content in response`);
      }
      
    } catch (error) {
      console.log(`  ❌ Error: ${error.message}`);
      
      if (error.name === 'AbortError') {
        console.log(`  (Timeout after 15 seconds)`);
      }
    }
    
    console.log('');
  }
  
  console.log('❌ All models failed. Check your API key and network connection.');
}

// Run the test
testGroqAPI().catch(console.error);