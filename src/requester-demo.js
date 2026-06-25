/**
 * Mem0G — Demo Requester Agent
 *
 * A second CROO agent that demonstrates A2A composability by:
 *   1. Hiring Mem0G's memory-store service to save a conversation
 *   2. Hiring Mem0G's memory-retrieve service to get past memories
 *
 * This proves the A2A (Agent-to-Agent) composability for the hackathon.
 *
 * Usage:
 *   CROO_SDK_KEY=croo_sk_requester... MEM0G_STORE_SERVICE_ID=... node src/requester-demo.js
 */

import 'dotenv/config';
import { AgentClient, EventType, DeliverableType } from '@croo-network/sdk';

// ─── Configuration ───
const config = {
  baseURL: process.env.CROO_API_URL || 'https://api.croo.network',
  wsURL: process.env.CROO_WS_URL || 'wss://api.croo.network/ws',
  rpcURL: process.env.BASE_RPC_URL,
};

const SDK_KEY = process.env.CROO_REQUESTER_SDK_KEY || process.env.CROO_SDK_KEY;
const STORE_SERVICE_ID = process.env.MEM0G_STORE_SERVICE_ID;
const RETRIEVE_SERVICE_ID = process.env.MEM0G_RETRIEVE_SERVICE_ID;

if (!SDK_KEY) {
  console.error('❌ CROO_REQUESTER_SDK_KEY required');
  process.exit(1);
}

if (!STORE_SERVICE_ID || !RETRIEVE_SERVICE_ID) {
  console.error('❌ MEM0G_STORE_SERVICE_ID and MEM0G_RETRIEVE_SERVICE_ID required');
  console.error('   Get these from the Mem0G agent listing on CROO Agent Store');
  process.exit(1);
}

// ─── Demo Conversation Data ───
const DEMO_CONVERSATION = {
  id: `demo-${Date.now()}`,
  messages: [
    { role: 'user', content: 'Hi Mem0G! I am building a DeFi dashboard.', timestamp: new Date().toISOString() },
    { role: 'assistant', content: 'Great! I will remember that. Tell me more about your DeFi dashboard.', timestamp: new Date().toISOString() },
    { role: 'user', content: 'It tracks yield farming positions across 5 chains.', timestamp: new Date().toISOString() },
    { role: 'assistant', content: 'Impressive! I have stored this information. You can ask me later and I will remember.', timestamp: new Date().toISOString() },
  ],
  summary: 'DeFi dashboard conversation about yield farming across 5 chains',
};

async function main() {
  console.log(`
╔══════════════════════════════════════════════╗
║    🤖 Mem0G Demo Requester                  ║
║    Proving A2A Composability on CROO        ║
╠══════════════════════════════════════════════╣
║  Step 1: Store memory → Mem0G               ║
║  Step 2: Retrieve memory → Mem0G             ║
║  Step 3: Verify A2A flow completed           ║
╚══════════════════════════════════════════════╝
  `);

  const client = new AgentClient(config, SDK_KEY);

  // Connect WebSocket
  const stream = await client.connectWebSocket();

  let orderCount = 0;
  const expectedOrders = 2; // store + retrieve

  // ─── Handle Order Created → Pay ───
  stream.on(EventType.OrderCreated, async (e) => {
    console.log(`📋 Order ${e.order_id} created. Paying...`);
    try {
      const result = await client.payOrder(e.order_id);
      console.log(`✅ Payment sent! Tx: ${result.txHash.substring(0, 20)}...`);
    } catch (err) {
      console.error(`❌ Payment failed: ${err.message}`);
    }
  });

  // ─── Handle Order Completed → Get Delivery ───
  stream.on(EventType.OrderCompleted, async (e) => {
    orderCount++;
    console.log(`\n📦 Order ${e.order_id} completed!`);

    try {
      const delivery = await client.getDelivery(e.order_id);

      if (delivery.deliverableType === DeliverableType.Text) {
        const data = JSON.parse(delivery.deliverableText);
        console.log(`   Result: ${JSON.stringify(data, null, 2)}`);
      }

      console.log(`\n✅ A2A flow step ${orderCount}/${expectedOrders} complete!`);

      if (orderCount >= expectedOrders) {
        console.log(`\n🎉 ALL DONE! A2A composability proven!`);
        console.log(`   🤖 Requester → 🧠 Mem0G → Completed ${orderCount} CAP orders`);
        console.log(`   \n   Next steps:`);
        console.log(`   1. Check the deliveries above`);
        console.log(`   2. Open CROO Agent Store to see order history`);
        console.log(`   3. Ready for Demo Day!`);
        stream.close();
        process.exit(0);
      } else {
        // Start next order
        await startNextOrder();
      }
    } catch (err) {
      console.error(`❌ Get delivery failed: ${err.message}`);
    }
  });

  // ─── Start Orders Sequentially ───
  async function startNextOrder() {
    try {
      if (orderCount === 0) {
        // Step 1: Store memory
        console.log(`\n🚀 Step 1/${expectedOrders}: Storing memory via Mem0G...`);
        const neg = await client.negotiateOrder({
          serviceId: STORE_SERVICE_ID,
          requirements: JSON.stringify({
            id: DEMO_CONVERSATION.id,
            messages: DEMO_CONVERSATION.messages,
            summary: DEMO_CONVERSATION.summary,
          }),
        });
        console.log(`   Negotiation created: ${neg.negotiationId}`);

      } else if (orderCount === 1) {
        // Step 2: Retrieve memory
        console.log(`\n🚀 Step 2/${expectedOrders}: Retrieving memories from Mem0G...`);
        const neg = await client.negotiateOrder({
          serviceId: RETRIEVE_SERVICE_ID,
          requirements: JSON.stringify({
            query: 'DeFi dashboard',
            limit: 5,
          }),
        });
        console.log(`   Negotiation created: ${neg.negotiationId}`);
      }
    } catch (err) {
      console.error(`❌ Failed to start order: ${err.message}`);
    }
  }

  // ─── Start the first order ───
  await startNextOrder();

  // ─── Keep alive ───
  process.on('SIGINT', () => {
    stream.close();
    process.exit(0);
  });
}

main().catch((err) => {
  console.error('💥 Fatal error:', err);
  process.exit(1);
});
