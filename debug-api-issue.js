// Simplified debug test for the API issue
const https = require('https');
const fs = require('fs');
const path = require('path');

// Read API key
const envPath = path.join(__dirname, 'doubttree-web', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const apiKey = envContent.match(/GROQ_API_KEY=(.+)/)[1].trim();

console.log('🔍 Debugging Groq API Issue...\n');

// Test 1: Check if we can reach groq.com
console.log('Test 1: Basic connectivity to groq.com');
const testReq1 = https.request({
  hostname: 'groq.com',
  port: 443,
  path: '/',
  method: 'HEAD'
}, (res) => {
  console.log(`✅ groq.com reachable: ${res.statusCode}`);
  
  // Test 2: Check API endpoint
  console.log('\nTest 2: API endpoint check');
  
  const postData = JSON.stringify({
    model: 'llama-3.1-8b-instant',
    messages: [{ role: 'user', content: 'hello' }],
    max_tokens: 10
  });
  
  const testReq2 = https.request({
    hostname: 'api.groq.com',
    port: 443,
    path: '/openai/v1/chat/completions',
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  }, (res) => {
    console.log(`Status: ${res.statusCode} ${res.statusMessage}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      try {
        if (res.statusCode === 200) {
          const response = JSON.parse(data);
          console.log('✅ SUCCESS! API is working');
          console.log('Response:', response.choices?.[0]?.message?.content);
        } else {
          console.log('❌ API Error Response:');
          console.log(data);
          
          // Try to parse error
          try {
            const error = JSON.parse(data);
            if (error.error?.message?.includes('API key')) {
              console.log('\n🔑 SOLUTION: API key issue detected');
              console.log('- Check your API key at https://console.groq.com/keys');
              console.log('- Make sure it starts with "gsk_"');
              console.log('- Verify it\'s not expired or rate limited');
            }
          } catch (e) {
            console.log('Could not parse error response');
          }
        }
      } catch (e) {
        console.log('Error parsing response:', e.message);
        console.log('Raw response:', data);
      }
    });
  });
  
  testReq2.on('error', (error) => {
    console.log('❌ HTTPS request failed:', error.message);
    
    if (error.code === 'ENOTFOUND') {
      console.log('\n🌐 SOLUTION: DNS/Network issue');
      console.log('- Check internet connection');
      console.log('- Try disabling VPN if using one');
      console.log('- Check if corporate firewall blocks api.groq.com');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('\n🚫 SOLUTION: Connection refused');
      console.log('- Groq API might be down');
      console.log('- Check status at https://status.groq.com');
    }
  });
  
  testReq2.write(postData);
  testReq2.end();
});

testReq1.on('error', (error) => {
  console.log('❌ Cannot reach groq.com:', error.message);
  console.log('\n🌐 SOLUTION: Basic connectivity issue');
  console.log('- Check internet connection');
  console.log('- Test: ping groq.com');
});

testReq1.end();