@echo off
REM LearnHive run script - starts both the React (Vite) client and the Express server.
setlocal

REM Root directory of the project
set "ROOT=%~dp0"
cd /d "%ROOT%"

echo Checking dependencies...

REM Install root dependencies if node_modules is missing
if not exist "%ROOT%node_modules" (
    echo Installing root dependencies...
    call npm install
)

REM Install server dependencies if missing
if not exist "%ROOT%Server\node_modules" (
    echo Installing server dependencies...
    call npm install --prefix Server
)

REM Copy .env.example to .env if no .env present
if not exist "%ROOT%.env" (
    if exist "%ROOT%.env.example" (
        copy "%ROOT%.env.example" "%ROOT%.env" >nul
        echo Created .env from .env.example
    )
)

echo Starting LearnHive (client + server)...
call npm run dev

endlocal
