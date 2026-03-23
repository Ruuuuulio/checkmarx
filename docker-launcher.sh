#!/bin/bash

# Docker startup helper script for Checkmarx project

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Checkmarx Project - Docker Launcher${NC}"
echo -e "${GREEN}========================================${NC}\n"

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found!${NC}"
    echo -e "Creating .env from .env.example..."
    cp .env.example .env
    echo -e "${RED}⚠️  Please edit .env with your Checkmarx credentials:${NC}"
    echo "   CHECKMARX_API_KEY=your_refresh_token_here"
    echo "   TENANT=coexya"
    echo "   CHECKMARX_API_URL=https://eu.ast.checkmarx.net"
    exit 1
fi

# Check if Docker is running
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed!${NC}"
    exit 1
fi

if ! docker info &> /dev/null; then
    echo -e "${RED}❌ Docker daemon is not running!${NC}"
    exit 1
fi

echo -e "${GREEN}✓${NC} Docker is available"

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose is not installed!${NC}"
    exit 1
fi

echo -e "${GREEN}✓${NC} Docker Compose is available\n"

# Parse command line arguments
COMMAND=${1:-up}

case $COMMAND in
    up)
        echo -e "${GREEN}Starting services...${NC}"
        docker-compose up -d
        echo -e "${GREEN}✓ Services started${NC}\n"
        echo -e "Frontend: ${YELLOW}http://localhost:4200${NC}"
        echo -e "Backend:  ${YELLOW}http://localhost:3000${NC}"
        echo -e "Health:   ${YELLOW}http://localhost:3000/health${NC}\n"
        echo -e "${YELLOW}View logs with:${NC}"
        echo "  docker-compose logs -f        (all logs)"
        echo "  docker-compose logs -f backend (backend only)"
        echo "  docker-compose logs -f frontend (frontend only)"
        ;;
    
    down)
        echo -e "${GREEN}Stopping services...${NC}"
        docker-compose down
        echo -e "${GREEN}✓ Services stopped${NC}"
        ;;
    
    logs)
        echo -e "${GREEN}Showing logs...${NC}"
        docker-compose logs -f
        ;;
    
    logs-backend)
        echo -e "${GREEN}Showing backend logs...${NC}"
        docker-compose logs -f backend
        ;;
    
    logs-frontend)
        echo -e "${GREEN}Showing frontend logs...${NC}"
        docker-compose logs -f frontend
        ;;
    
    rebuild)
        echo -e "${GREEN}Rebuilding images...${NC}"
        docker-compose down
        docker-compose up -d --build
        echo -e "${GREEN}✓ Images rebuilt and services started${NC}"
        ;;
    
    clean)
        echo -e "${YELLOW}Removing containers and volumes...${NC}"
        docker-compose down -v
        echo -e "${GREEN}✓ Cleanup complete${NC}"
        ;;
    
    ps)
        echo -e "${GREEN}Service status:${NC}"
        docker-compose ps
        ;;
    
    *)
        echo -e "${YELLOW}Usage:${NC}"
        echo "  ./docker-launcher.sh up              Start services"
        echo "  ./docker-launcher.sh down            Stop services"
        echo "  ./docker-launcher.sh logs            Show all logs (live)"
        echo "  ./docker-launcher.sh logs-backend    Show backend logs (live)"
        echo "  ./docker-launcher.sh logs-frontend   Show frontend logs (live)"
        echo "  ./docker-launcher.sh rebuild         Rebuild and restart"
        echo "  ./docker-launcher.sh clean           Remove containers and volumes"
        echo "  ./docker-launcher.sh ps              Show service status"
        exit 1
        ;;
esac
