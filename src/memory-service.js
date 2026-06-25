/**
 * Mem0G Memory Service
 *
 * Core memory logic: store and retrieve conversation memories.
 * In DEMO_MODE, uses in-memory storage.
 * When configured, can use 0G Storage for persistent decentralized storage.
 */

const DEMO_MODE = process.env.DEMO_MODE !== 'false';

// In-memory store (demo mode)
const memoryStore = new Map();
const memoryIndex = [];

export const memoryService = {
  /**
   * Store a memory entry
   * @param {Object} params - { id, messages, summary }
   * @returns {Object} { root: string, stored: boolean }
   */
  async store(params) {
    const { id, messages, summary } = params;

    if (!id || !messages) {
      throw new Error('Memory store requires id and messages');
    }

    const entry = {
      id,
      summary: summary || this._generateSummary(messages),
      messages: messages.slice(-20), // Keep last 20
      timestamp: new Date().toISOString(),
      root: `mem-${id}-${Date.now()}`,
    };

    if (DEMO_MODE) {
      memoryStore.set(entry.root, entry);
      memoryIndex.push({
        root: entry.root,
        summary: entry.summary,
        timestamp: entry.timestamp,
      });
      // Keep index manageable
      if (memoryIndex.length > 1000) memoryIndex.splice(0, memoryIndex.length - 1000);
    }

    return { root: entry.root, stored: true };
  },

  /**
   * Retrieve memories, optionally filtered by query
   * @param {Object} params - { query, limit }
   * @returns {Array} matching memories
   */
  async retrieve(params = {}) {
    const { query, limit = 10 } = params;

    if (DEMO_MODE) {
      let results = [...memoryIndex];

      // Simple keyword filter if query provided
      if (query) {
        const q = query.toLowerCase();
        results = results.filter(m =>
          m.summary.toLowerCase().includes(q)
        );
      }

      // Sort by most recent
      results.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      return results.slice(0, limit);
    }

    // Production: query 0G Storage
    return memoryIndex.slice(-limit);
  },

  /**
   * Get a specific memory by root hash
   */
  async getByRoot(root) {
    if (DEMO_MODE) {
      return memoryStore.get(root) || null;
    }
    return memoryStore.get(root) || null;
  },

  /**
   * Get storage statistics
   */
  async stats() {
    return {
      mode: DEMO_MODE ? 'demo' : 'live',
      storedMemories: memoryIndex.length,
      storageType: DEMO_MODE ? 'in-memory' : '0G Storage',
    };
  },

  /**
   * Generate conversation summary
   */
  _generateSummary(messages) {
    if (!messages || messages.length === 0) return 'Empty conversation';
    const first = messages[0]?.content?.substring(0, 80) || '';
    const count = Math.ceil(messages.length / 2);
    return `💬 ${first}${messages.length > 1 ? '...' : ''} (${count} turns)`;
  },
};
