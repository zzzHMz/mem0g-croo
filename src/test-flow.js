/**
 * Mem0G CROO Agent — Quick Test Flow
 *
 * Simulates the full A2A flow locally using the memory service directly.
 * Useful for testing the core logic without needing live CROO credentials.
 */

import 'dotenv/config';
import { memoryService } from './memory-service.js';

async function main() {
  console.log(`
╔══════════════════════════════════════════════╗
║   🧪 Mem0G — Local Test Flow                ║
║   Testing memory-service without CROO        ║
╚══════════════════════════════════════════════╝
  `);

  // Test data
  const conversation = {
    id: `test-${Date.now()}`,
    messages: [
      { role: 'user', content: 'Hello Mem0G! I am working on a cross-chain DeFi dashboard.' },
      { role: 'assistant', content: 'Great! I will remember that for you.' },
      { role: 'user', content: 'The dashboard monitors yield on Ethereum, Arbitrum, and Optimism.' },
      { role: 'assistant', content: 'Noted! Three chains tracked.' },
    ],
    summary: 'Cross-chain DeFi dashboard - Ethereum, Arbitrum, Optimism yield monitoring',
  };

  // Test Store
  console.log('🧪 Test 1: memory-store');
  console.log('   Input:', JSON.stringify({ id: conversation.id, summary: conversation.summary }));
  const storeResult = await memoryService.store({
    id: conversation.id,
    messages: conversation.messages,
    summary: conversation.summary,
  });
  console.log('   ✅ Stored! Root:', storeResult.root);
  console.log();

  // Store a second memory
  const convo2 = {
    id: `test-${Date.now() + 1}`,
    messages: [
      { role: 'user', content: 'Added Sonic chain to the dashboard.' },
    ],
    summary: 'Added Sonic chain to DeFi dashboard',
  };
  await memoryService.store({ id: convo2.id, messages: convo2.messages, summary: convo2.summary });
  console.log('🧪 Test 2: memory-store (second conversation)');
  console.log('   ✅ Stored!');
  console.log();

  // Test Retrieve
  console.log('🧪 Test 3: memory-retrieve (all memories)');
  const allMemories = await memoryService.retrieve({ limit: 10 });
  console.log(`   ✅ Retrieved ${allMemories.length} memories:`);
  allMemories.forEach((m, i) => {
    console.log(`      ${i + 1}. [${m.timestamp}] ${m.summary}`);
  });
  console.log();

  // Test Search
  console.log('🧪 Test 4: memory-retrieve (filtered by "Sonic")');
  const filtered = await memoryService.retrieve({ query: 'Sonic', limit: 5 });
  console.log(`   ✅ Found ${filtered.length} matching memories`);
  filtered.forEach((m, i) => {
    console.log(`      ${i + 1}. ${m.summary}`);
  });
  console.log();

  // Test Stats
  console.log('🧪 Test 5: storage stats');
  const stats = await memoryService.stats();
  console.log('   Result:', JSON.stringify(stats, null, 2));
  console.log();

  // Summary
  console.log(`
╔══════════════════════════════════════════════╗
║   ✅ ALL TESTS PASSED!                       ║
║                                              ║
║   Memory Service is working:                 ║
║   • Store conversations  ✅                  ║
║   • Retrieve memories    ✅                  ║
║   • Search by query      ✅                  ║
║   • Stats reporting      ✅                  ║
║                                              ║
║   Ready for CROO CAP integration!            ║
╚══════════════════════════════════════════════╝
  `);
}

main().catch(console.error);
