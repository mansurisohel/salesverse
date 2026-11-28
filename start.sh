#!/usr/bin/env bash
# ─────────────────────────────────────────────────────
#  SalesVerse — One-command startup script
#  Usage: bash start.sh
# ─────────────────────────────────────────────────────

set -e
BOLD='\033[1m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'

echo -e "${BOLD}🚀 SalesVerse — Starting up...${NC}\n"

# ── Check Node ──────────────────────────────────────
if ! command -v node &>/dev/null; then
  echo -e "${RED}❌ Node.js not found. Install it from https://nodejs.org${NC}"
  exit 1
fi
NODE_VER=$(node -v)
echo -e "${GREEN}✓${NC} Node.js $NODE_VER"

# ── Backend setup ───────────────────────────────────
echo -e "\n${BOLD}📦 Installing backend dependencies...${NC}"
cd "$(dirname "$0")/backend"

if [ ! -f ".env" ]; then
  echo -e "${YELLOW}⚠  No .env found — copying .env.example${NC}"
  cp .env.example .env 2>/dev/null || true
  echo -e "${YELLOW}   Edit backend/.env and add your MONGODB_URI then re-run.${NC}"
fi

npm install --silent

echo -e "${GREEN}✓${NC} Backend ready"

# ── Frontend setup ──────────────────────────────────
echo -e "\n${BOLD}📦 Installing frontend dependencies...${NC}"
cd "../frontend"
npm install --silent
echo -e "${GREEN}✓${NC} Frontend ready"

# ── Launch both ─────────────────────────────────────
echo -e "\n${BOLD}🟢 Starting servers...${NC}"
echo -e "   Backend  → ${GREEN}http://localhost:5000${NC}"
echo -e "   Frontend → ${GREEN}http://localhost:5173${NC}"
echo -e "\n${YELLOW}Press Ctrl+C to stop both servers${NC}\n"

cd "../backend"
npm run dev &
BACKEND_PID=$!

cd "../frontend"
npm run dev &
FRONTEND_PID=$!

# Clean shutdown on Ctrl+C
trap "echo -e '\n\n🛑 Stopping...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; wait; echo 'Done.'" INT TERM

wait
