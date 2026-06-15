#!/bin/bash
set -e

echo "═══════════════════════════════════════════"
echo "  Engram Agent Startup"
echo "═══════════════════════════════════════════"

# ── Step 1: Start LiteLLM proxy ───────────────────────────────────────────────
echo ""
echo "▶ Starting LiteLLM proxy on port 4000..."
litellm --config src/litellm/config.yaml --port 4000 &
LITELLM_PID=$!

# ── Step 2: Wait for LiteLLM to boot ─────────────────────────────────────────
echo "  Waiting for LiteLLM to initialise..."
sleep 4

# ── Step 3: Start Engram agent ────────────────────────────────────────────────
echo ""
echo "▶ Starting Engram agent on port 8000..."
npm run dev

# ── Cleanup ───────────────────────────────────────────────────────────────────
# When npm run dev exits (Ctrl+C), kill the LiteLLM process
kill $LITELLM_PID 2>/dev/null || true
echo ""
echo "Shutdown complete."
