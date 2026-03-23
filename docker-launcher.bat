@echo off
REM Docker startup helper script for Checkmarx project on Windows

setlocal enabledelayedexpansion

echo.
echo ========================================
echo Checkmarx Project - Docker Launcher
echo ========================================
echo.

REM Check if .env exists
if not exist .env (
    echo WARNING: .env file not found!
    echo Creating .env from .env.example...
    if exist .env.example (
        copy .env.example .env
    )
    echo.
    echo CRITICAL: Please edit .env with your Checkmarx credentials:
    echo   CHECKMARX_API_KEY=your_refresh_token_here
    echo   TENANT=coexya
    echo   CHECKMARX_API_URL=https://eu.ast.checkmarx.net
    echo.
    exit /b 1
)

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker daemon is not running!
    echo Please start Docker Desktop and try again.
    exit /b 1
)

echo [OK] Docker is available

REM Parse command line arguments
set COMMAND=%1
if "!COMMAND!"=="" set COMMAND=up

if "!COMMAND!"=="up" (
    echo.
    echo Starting services...
    call docker-compose up -d
    if errorlevel 1 (
        echo ERROR: Failed to start services
        exit /b 1
    )
    echo.
    echo [OK] Services started
    echo.
    echo Frontend: http://localhost:4200
    echo Backend:  http://localhost:3000
    echo Health:   http://localhost:3000/health
    echo.
    echo View logs with:
    echo   docker-compose logs -f        (all logs^)
    echo   docker-compose logs -f backend (backend only^)
    echo   docker-compose logs -f frontend (frontend only^)

) else if "!COMMAND!"=="down" (
    echo.
    echo Stopping services...
    call docker-compose down
    if errorlevel 1 (
        echo ERROR: Failed to stop services
        exit /b 1
    )
    echo [OK] Services stopped

) else if "!COMMAND!"=="logs" (
    echo.
    echo Showing logs...
    call docker-compose logs -f

) else if "!COMMAND!"=="logs-backend" (
    echo.
    echo Showing backend logs...
    call docker-compose logs -f backend

) else if "!COMMAND!"=="logs-frontend" (
    echo.
    echo Showing frontend logs...
    call docker-compose logs -f frontend

) else if "!COMMAND!"=="rebuild" (
    echo.
    echo Rebuilding images...
    call docker-compose down
    call docker-compose up -d --build
    if errorlevel 1 (
        echo ERROR: Failed to rebuild services
        exit /b 1
    )
    echo [OK] Images rebuilt and services started

) else if "!COMMAND!"=="clean" (
    echo.
    echo Removing containers and volumes...
    call docker-compose down -v
    if errorlevel 1 (
        echo ERROR: Failed to clean up
        exit /b 1
    )
    echo [OK] Cleanup complete

) else if "!COMMAND!"=="ps" (
    echo.
    echo Service status:
    call docker-compose ps

) else if "!COMMAND!"=="help" (
    echo.
    echo Usage:
    echo   docker-launcher.bat up              Start services
    echo   docker-launcher.bat down            Stop services
    echo   docker-launcher.bat logs            Show all logs (live^)
    echo   docker-launcher.bat logs-backend    Show backend logs (live^)
    echo   docker-launcher.bat logs-frontend   Show frontend logs (live^)
    echo   docker-launcher.bat rebuild         Rebuild and restart
    echo   docker-launcher.bat clean           Remove containers and volumes
    echo   docker-launcher.bat ps              Show service status
    echo   docker-launcher.bat help            Show this help message

) else (
    echo Unknown command: !COMMAND!
    echo.
    echo Usage:
    echo   docker-launcher.bat up              Start services
    echo   docker-launcher.bat down            Stop services
    echo   docker-launcher.bat logs            Show all logs (live^)
    echo   docker-launcher.bat logs-backend    Show backend logs (live^)
    echo   docker-launcher.bat logs-frontend   Show frontend logs (live^)
    echo   docker-launcher.bat rebuild         Rebuild and restart
    echo   docker-launcher.bat clean           Remove containers and volumes
    echo   docker-launcher.bat ps              Show service status
    echo   docker-launcher.bat help            Show this help message
    exit /b 1
)

endlocal
