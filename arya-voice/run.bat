@echo off
chcp 65001 >nul
title Arya Voice Agent - web server
cd /d "%~dp0"
node server.mjs
pause
