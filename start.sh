#!/bin/bash

# Bond Radar Demo - Start Script
# Starts HTTP server for bond-radar-demo

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT=8000
DEMO_DIR="$SCRIPT_DIR/bond-radar-demo"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}   Bond Radar Demo - Server Starter    ${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Check if demo directory exists
if [ ! -d "$DEMO_DIR" ]; then
    echo -e "${RED}Error: Directory '$DEMO_DIR' not found!${NC}"
    echo "Make sure 'bond-radar-demo/' is in the same directory as this script."
    exit 1
fi

# Check if port is already in use
if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo -e "${YELLOW}Warning: Port $PORT is already in use.${NC}"
    echo -e "Opening: ${GREEN}http://localhost:$PORT/${NC}"
    
    # Try to open browser
    if command -v xdg-open &> /dev/null; then
        xdg-open "http://localhost:$PORT/" &
    elif command -v open &> /dev/null; then
        open "http://localhost:$PORT/" &
    fi
    
    exit 0
fi

# Check if Python 3 is available
if command -v python3 &> /dev/null; then
    PYTHON_CMD="python3"
elif command -v python &> /dev/null; then
    PYTHON_CMD="python"
else
    echo -e "${RED}Error: Python is not installed!${NC}"
    exit 1
fi

echo -e "Script location: ${GREEN}$SCRIPT_DIR${NC}"
echo -e "Starting server on port ${GREEN}$PORT${NC}..."
echo -e "Serving directory: ${GREEN}$DEMO_DIR/${NC}"
echo ""
echo -e "Open in browser: ${GREEN}http://localhost:$PORT/${NC}"
echo ""
echo -e "Press ${YELLOW}Ctrl+C${NC} to stop the server"
echo -e "${BLUE}----------------------------------------${NC}"
echo ""

# Trap Ctrl+C to show nice message
trap 'echo ""; echo -e "${BLUE}Server stopped.${NC}"; exit 0' INT

# Change to demo directory and start server
cd "$DEMO_DIR" || exit 1
$PYTHON_CMD -m http.server $PORT
