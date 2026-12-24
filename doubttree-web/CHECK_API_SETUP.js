// Quick API Setup Checker
// Run with: node CHECK_API_SETUP.js

const fs = require('fs');
const path = require('path');

console.log('========================================');
console.log('  Educational Generator API Setup Check');
console.log('========================================\n');

// Check 1: .env.local exists
const envPath = path.join(__dirname, '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('❌ ERROR: .env.local file not found!');
  console.log('   Create it with: GROQ_API_KEY=your_key_here\n');
  process.exit(1);
}

console.log('✅ .env.local file exists');

// Check 2: Read API key
const envContent = fs.readFileSync(envPath, 'utf8');
const apiKeyMatch = envContent.match(/GROQ_API_KEY\s*=\s*(.+)/);

if (!apiKeyMatch) {
  console.log('❌ ERROR: GROQ_API_KEY not found in .env.local\n');
  process.exit(1);
}

const apiKey = apiKeyMatch[1].trim();

if (apiKey === 'gsk_your_api_key_here' || apiKey === '' || apiKey === 'your_key_here') {
  console.log('❌ ERROR: GROQ_API_KEY not configured properly');
  console.log('   Current value:', apiKey);
  console.log('   Get your key from: https://console.groq.com/keys\n');
  process.exit(1);
}

console.log('✅ GROQ_API_KEY is set');
console.log('   Key prefix:', apiKey.substring(0, 10) + '...');

// Check 3: Verify key format
if (!apiKey.startsWith('gsk_')) {
  console.log('⚠️  WARNING: API key does not start with "gsk_"');
  console.log('   This may not be a valid Groq API key\n');
}

// Check 4: Test files exist
console.log('\n📁 Checking implementation files...');

const filesToCheck = [
  'src/app/api/educational/generate/route.ts',
  'src/components/views/EducationalGeneratorView.tsx',
  'TEST_EDUCATIONAL_GENERATOR.md',
  'START_AND_TEST_GENERATOR.bat',
  'HACKATHON_PS040_IMPLEMENTATION_STATUS.md'
];

let allFilesExist = true;
filesToCheck.forEach(file => {
  const fullPath = path.join(__dirname, file);
  if (fs.existsSync(fullPath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    allFilesExist = false;
  }
});

if (!allFilesExist) {
  console.log('\n❌ Some implementation files are missing!\n');
  process.exit(1);
}

// Check 5: Node modules
console.log('\n📦 Checking dependencies...');
const nodeModulesPath = path.join(__dirname, 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('❌ node_modules not found');
  console.log('   Run: npm install\n');
  process.exit(1);
}

console.log('✅ node_modules exists');

// Check 6: Next.js config
const nextConfigPath = path.join(__dirname, 'next.config.js');
if (!fs.existsSync(nextConfigPath)) {
  console.log('⚠️  WARNING: next.config.js not found\n');
} else {
  console.log('✅ next.config.js exists');
}

// Success summary
console.log('\n========================================');
console.log('  ✅ ALL CHECKS PASSED');
console.log('========================================\n');

console.log('🚀 Ready to start development server!');
console.log('   Run: npm run dev');
console.log('   Then navigate to: http://localhost:3000');
console.log('   Go to: Multilingual Education → Content Generator\n');

console.log('📝 See TEST_EDUCATIONAL_GENERATOR.md for test cases\n');

console.log('🔑 API Key Status:');
console.log('   Configured: YES');
console.log('   Format: ' + (apiKey.startsWith('gsk_') ? 'Valid Groq format' : 'Unknown format'));
console.log('   Length:', apiKey.length, 'characters\n');

console.log('Next steps:');
console.log('1. Run: npm run dev');
console.log('2. Open: http://localhost:3000');
console.log('3. Navigate to Educational Generator');
console.log('4. Test with provided test cases');
console.log('5. Verify Telugu generation works\n');
