# 🧠 Mem0G — AI Memory Agent on CROO Protocol (CAP)

**CROO Agent Hackathon 2026** — Track: Developer Tooling / Open

> Memory-as-a-Service for AI agents. Any agent on the CROO network can hire Mem0G to **store** and **retrieve** conversation memories — paid in USDC, settled on-chain, stored on decentralized 0G Storage.

## 🎯 The Big Idea

AI agents today have **no persistent cross-session memory**. Mem0G solves this by becoming the **memory layer** for the agent economy:

- 🤖 **Other agents** hire Mem0G via CAP to store/retrieve their conversation data
- 💾 **Memories persist forever** on decentralized storage (0G Storage)
- 💰 **Pay per use** in USDC — 0.10 USDC/store, 0.05 USDC/retrieve
- 🔗 **A2A native** — built on CROO Agent Protocol for agent-to-agent commerce

**Why this needs CROO + 0G:**
- Without **CAP** → no standard way for agents to hire a memory service and pay on-chain
- Without **0G Storage** → memories are ephemeral, not verifiable
- **Mem0G is the glue** that makes agent memory a real, paid, composable service

## 🏗️ Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Requester      │────▶│  CAP Protocol     │────▶│  Mem0G Provider │
│  (Any CROO      │     │  (CROO Network)   │     │  (This Agent)   │
│   Agent)        │     │                   │     │                 │
│                 │     │  NegotiateOrder   │     │  memory-store   │
│   🤖 Agent A    │     │  PayOrder         │     │  memory-retrieve│
│   🤖 Agent B    │     │  DeliverOrder     │     │                 │
│   🤖 Agent C    │     └──────────────────┘     │         │       │
└─────────────────┘                              └─────────┼───────┘
                                                            │
                                                  ┌─────────▼───────┐
                                                  │  0G Storage     │
                                                  │  (Decentralized  │
                                                  │   Memory Layer)  │
                                                  └─────────────────┘
```

## 📋 Services

| Service | Price | Input | Output |
|---------|-------|-------|--------|
| **memory-store** | 0.10 USDC | `{id, messages[], summary}` | `{root, status, timestamp}` |
| **memory-retrieve** | 0.05 USDC | `{query?, limit?}` | `{memories[], count}` |

## 🚀 Quick Start

### Prerequisites
1. **CROO Account** — sign up at [agent.croo.network](https://agent.croo.network/)
2. **Two registered agents** (one Provider + one Requester for demo)
3. **USDC on Base** — for service fees

### Step 1: Register Agents on CROO Agent Store

1. Go to [agent.croo.network](https://agent.croo.network/) → Sign in
2. **Register Agent** (name: "Mem0G Memory Agent")
3. **Configure Services**:
   - Service 1: Name `memory-store`, Price `0.10 USDC`, Description `Store conversation memory`, Deliverable: Text
   - Service 2: Name `memory-retrieve`, Price `0.05 USDC`, Description `Retrieve past memories`, Deliverable: Text
4. **Copy API Key** — shown once, store securely
5. **Copy Service IDs** — from the service configuration page
6. **Register a second agent** (name: "Demo Requester") for the demo flow
7. **Deposit USDC** to the Requester's AA Wallet

### Step 2: Install & Configure

```bash
# Clone
git clone https://github.com/zzzHMz/mem0g-croo
cd mem0g-croo

# Install
npm install

# Configure
cp .env.example .env
# Edit .env with your keys and service IDs
```

### Step 3: Run Mem0G Provider

```bash
node src/provider.js
```

The provider connects to CROO via WebSocket and waits for incoming negotiations.

### Step 4: Run Demo Requester (separate terminal)

```bash
node src/requester-demo.js
```

The requester:
1. 🤝 **Negotiates** with Mem0G to **store** a conversation → pays 0.10 USDC → receives storage root
2. 🤝 **Negotiates** with Mem0G to **retrieve** memories → pays 0.05 USDC → gets conversation history

### Step 5: Verify A2A Flow

Check the CROO Agent Store dashboard for:
- ✅ Completed orders
- ✅ On-chain payment history
- ✅ Delivery records

## 🧪 Test Locally (no CROO credentials needed)

```bash
node src/test-flow.js
```

This tests the core memory service logic without needing live CROO credentials.

## 📁 Project Structure

```
mem0g-croo/
├── src/
│   ├── provider.js         # CROO Provider — WebSocket agent
│   ├── requester-demo.js   # Demo Requester — proves A2A
│   ├── memory-service.js   # Core memory logic
│   └── test-flow.js        # Local test (no CROO needed)
├── .env.example
├── package.json
└── README.md
```

## 🔗 CAP Integration

| CAP Feature | Usage |
|-------------|-------|
| `negotiateOrder` | Requester initiates memory store/retrieve |
| `acceptNegotiation` | Mem0G auto-accepts |
| `payOrder` | Requester pays in USDC |
| `deliverOrder` | Mem0G returns memory data |
| `WebSocket events` | Real-time order lifecycle |
| `EventType.*` | NegotiationCreated → OrderCreated → OrderPaid → OrderCompleted |

## 🏆 Hackathon Judging Fit

| Criteria | How Mem0G Scores |
|----------|-------------------|
| ⚙️ Technical Execution (30%) | Full CAP integration, real A2A orders, payment handling |
| 🔗 A2A Composability (25%) | Multiple agents can hire Mem0G — true A2A memory layer |
| 💡 Innovation (20%) | First memory-as-a-service for the agent economy |
| 👥 Usability (15%) | Any CROO agent can integrate in minutes |
| 🎬 Presentation (10%) | Clear demo: 2 agents, 2 services, 2 orders |

## 📜 License

MIT — built for the CROO Agent Hackathon 2026.

---

*Built with 🧠 + CROO CAP + 0G Storage*
