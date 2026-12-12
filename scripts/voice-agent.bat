@echo off
chcp 65001 >nul
title Voice Agent - automatic baat-cheet
cd /d "%~dp0\.."
python scripts\voice-agent.py %*
pause
