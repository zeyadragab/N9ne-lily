@echo off
cd /d "%~dp0"
if not exist out\index.html call npm run build
start "" http://localhost:4909
node tools\present.mjs
