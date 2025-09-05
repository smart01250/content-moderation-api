// Simple Node.js script to test the Content Moderation API
// Run with: node examples/test-api.js

const http = require('http');

const API_BASE = 'http://localhost:3000';

function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(body);
          resolve(jsonData);
        } catch (e) {
          resolve(body);
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testAPI() {
  console.log('Testing Content Moderation API\n');

  // Test cases
  const testCases = [
    {
      name: 'Clean Content',
      text: 'Having a wonderful day at the beach!'
    },
    {
      name: 'Profanity',
      text: 'This is fucking terrible!'
    },
    {
      name: 'Spam',
      text: 'BUY NOW! Get rich quick! Click here for amazing deals!'
    },
    {
      name: 'Toxicity',
      text: 'You should kill yourself, you stupid idiot'
    },
    {
      name: 'Hate Speech',
      text: 'Those nazis had the right idea'
    },
    {
      name: 'Excessive Caps',
      text: 'THIS IS REALLY ANNOYING WHEN PEOPLE TYPE LIKE THIS'
    },
    {
      name: 'Multiple Issues',
      text: 'THIS FUCKING SHIT IS TERRIBLE! YOU SHOULD DIE!'
    }
  ];

  try {
    // Test health endpoint
    console.log('Health Check:');
    const health = await makeRequest('GET', '/health');
    console.log(JSON.stringify(health, null, 2));
    console.log('\n' + '='.repeat(50) + '\n');

    // Test moderation endpoint with each test case
    for (const testCase of testCases) {
      console.log(`Testing: ${testCase.name}`);
      console.log(`Text: "${testCase.text}"`);
      
      const result = await makeRequest('POST', '/moderate', {
        text: testCase.text,
        metadata: {
          platform: 'test',
          userId: 'test-user'
        }
      });

      if (result.success) {
        const data = result.data;
        console.log(`Problematic: ${data.isProblematic}`);
        console.log(`Confidence: ${(data.confidence * 100).toFixed(1)}%`);
        console.log(`Severity: ${data.severity}`);
        console.log(`Categories: ${data.categories.join(', ') || 'None'}`);
        console.log(`Reasons: ${data.reasons.join('; ') || 'None'}`);
      } else {
        console.log('Error:', result);
      }
      
      console.log('\n' + '-'.repeat(30) + '\n');
    }

    // Test batch endpoint
    console.log('Testing Batch Moderation:');
    const batchResult = await makeRequest('POST', '/moderate/batch', {
      items: [
        { text: 'Clean message 1' },
        { text: 'This is fucking bad' },
        { text: 'Another clean message' }
      ]
    });

    if (batchResult.success) {
      console.log(`Processed ${batchResult.data.length} items`);
      batchResult.data.forEach((item, index) => {
        if (item.result) {
          console.log(`  Item ${index + 1}: ${item.result.isProblematic ? 'Flagged' : 'Clean'}`);
        } else {
          console.log(`  Item ${index + 1}: Error - ${item.error}`);
        }
      });
    }

  } catch (error) {
    console.error('Test failed:', error.message);
    console.log('\nMake sure the server is running with: npm run dev');
  }
}

// Run the tests
testAPI();
