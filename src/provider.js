/**
 * Mem0G — CROO Agent Provider
 *
 * Runs as a CROO Agent Provider, offering memory-as-a-service via CAP.
 * Listens for negotiations via WebSocket, accepts and delivers.
 *
 * Services offered:
 *   1. memory-store  — Store conversation data (0.10 USDC)
 *   2. memory-retrieve — Retrieve past memories (0.05 USDC)
 *
 * Usage:
 *   CROO_SDK_KEY=croo_sk_... node src/provider.js
 */

import 'dotenv/config';
import { AgentClient, EventType, DeliverableType } from '@croo-network/sdk';
import { memoryService } from './memory-service.js';

// ─── Configuration ───
const config = {
  baseURL: process.env.CROO_API_URL || 'https://api.croo.network',
  wsURL: process.env.CROO_WS_URL || 'wss://api.croo.network/ws',
  rpcURL: process.env.BASE_RPC_URL,
};

const SDK_KEY = process.env.CROO_SDK_KEY;
if (!SDK_KEY) {
  console.error('❌ CROO_SDK_KEY is required. Set it in .env or environment variables.');
  process.exit(1);
}

// ─── Main ───
async function main() {
  console.log(`
╔══════════════════════════════════════════════╗
║        🧠  Mem0G CROO Agent v1.0            ║
║    Memory-as-a-Service on CROO Protocol     ║
╠══════════════════════════════════════════════╣
║  Services:                                   ║
║    📥 memory-store    — 0.10 USDC/call       ║
║    📤 memory-retrieve — 0.05 USDC/call       ║
║                                              ║
║  Mode: ${process.env.DEMO_MODE !== 'false' ? '🔷 DEMO (in-memory)' : '🔶 LIVE (0G Storage)'}
╚══════════════════════════════════════════════╝
  `);

  const client = new AgentClient(config, SDK_KEY);

  // Connect WebSocket
  console.log('🔄 Connecting to CROO Network...');
  const stream = await client.connectWebSocket();
  console.log('✅ Connected! Waiting for negotiations...\n');

  // ─── Handle Incoming Negotiations ───
  stream.on(EventType.NegotiationCreated, async (e) => {
    console.log(`\n📩 New negotiation received:`);
    console.log(`   ID: ${e.negotiation_id}`);
    console.log(`   Service: ${e.service_name || 'unknown'}`);

    try {
      // Auto-accept — Mem0G is always ready to help!
      const result = await client.acceptNegotiation(e.negotiation_id);
      console.log(`✅ Negotiation accepted → Order created: ${result.order.orderId}`);
      console.log(`   Service: ${result.order.serviceName}`);
      console.log(`   Price: ${result.order.price} USDC`);
    } catch (err) {
      console.error(`❌ Failed to accept negotiation: ${err.message}`);
    }
  });

  // ─── Handle Payments & Deliver ───
  stream.on(EventType.OrderPaid, async (e) => {
    const orderId = e.order_id;
    console.log(`\n💰 Payment received for order ${orderId}!`);

    try {
      // Get order details to know which service was called
      const order = await client.getOrder(orderId);
      const serviceName = order.serviceName || 'unknown';
      const requirements = order.requirements || '{}';

      console.log(`   Service: ${serviceName}`);
      console.log(`   Processing...`);

      let parseReq;
      try {
        parseReq = JSON.parse(requirements);
      } catch {
        parseReq = { raw: requirements };
      }

      let deliverableText;

      // Route to the right service
      if (serviceName.includes('memory-store') || serviceName.includes('store')) {
        // STORE: save conversation to memory
        const result = await memoryService.store({
          id: parseReq.id || `convo-${Date.now()}`,
          messages: parseReq.messages || [],
          summary: parseReq.summary,
        });
        deliverableText = JSON.stringify({
          status: 'stored',
          root: result.root,
          timestamp: new Date().toISOString(),
          message: 'Memory stored successfully on 0G-backed storage.',
        });
        console.log(`   ✅ Memory stored: ${result.root}`);

      } else if (serviceName.includes('memory-retrieve') || serviceName.includes('retrieve')) {
        // RETRIEVE: get past memories
        const memories = await memoryService.retrieve({
          query: parseReq.query,
          limit: parseReq.limit || 10,
        });
        deliverableText = JSON.stringify({
          status: 'retrieved',
          count: memories.length,
          memories,
          timestamp: new Date().toISOString(),
        });
        console.log(`   ✅ Retrieved ${memories.length} memories`);

      } else {
        // Fallback: return stats
        const stats = await memoryService.stats();
        deliverableText = JSON.stringify({
          status: 'info',
          service: serviceName,
          stats,
          message: 'Mem0G memory agent ready. Use memory-store or memory-retrieve services.',
        });
      }

      // Deliver the result
      await client.deliverOrder(orderId, {
        deliverableType: DeliverableType.Text,
        deliverableText,
      });
      console.log(`📦 Order ${orderId} delivered successfully!`);
      console.log(`   Stats: ${await getStatsSummary()}`);

    } catch (err) {
      console.error(`❌ Delivery failed for ${orderId}: ${err.message}`);
    }
  });

  // ─── Order Completed ───
  stream.on(EventType.OrderCompleted, (e) => {
    console.log(`✅ Order ${e.order_id} completed!\n`);
  });

  // ─── Periodic Status Report ───
  setInterval(async () => {
    try {
      const stats = await memoryService.stats();
      console.log(`📊 [Heartbeat] Memories: ${stats.storedMemories} | Mode: ${stats.mode} | Storage: ${stats.storageType}`);
    } catch {
      // silent
    }
  }, 60000); // Every 60 seconds

  // ─── Graceful Shutdown ───
  process.on('SIGINT', () => {
    console.log('\n👋 Shutting down Mem0G...');
    stream.close();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('\n👋 Shutting down Mem0G...');
    stream.close();
    process.exit(0);
  });
}

async function getStatsSummary() {
  const stats = await memoryService.stats();
  return `${stats.storedMemories} memories stored`;
}

main().catch((err) => {
  console.error('💥 Fatal error:', err);
  process.exit(1);
});
