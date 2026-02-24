@echo off
cd /d "%~dp0"
echo vibe_27 card flip game
echo Open the URL shown below in your browser (e.g. http://localhost:54714)
echo Do not use the link on localhost:3000
echo.
npx serve . -l 3000
