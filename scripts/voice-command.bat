@echo off
chcp 65001 >nul
title Voice Command - boliye, prompt banega
cd /d "%~dp0\.."
python scripts\voice-prompt.py %*
pause
