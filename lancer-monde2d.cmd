@echo off
cd /d "%~dp0"
echo Monde 2D de Hackenia : une fenetre de navigateur va s ouvrir. Ferme cette fenetre pour arreter.
node scripts\monde2d\serveur.cjs --ouvrir
pause
