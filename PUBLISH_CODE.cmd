@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d E:\SoundAura || (echo E:\SoundAura not found & pause & exit /b 1)
echo SOUND AURA - WEB CODE ONLY
where git >nul 2>&1 || (echo Git not installed & pause & exit /b 1)
git remote -v
echo.
echo Adding website source files only (secrets and MP3 excluded by .gitignore)...
git add -A -- .htaccess .gitignore README.md PUBLISH_CODE.cmd index.html index.php studio.html studio.php share-card.php manifest.webmanifest robots.txt api assets css data js config/config.example.php config/.htaccess
if errorlevel 1 (echo git add failed & pause & exit /b 1)
git diff --cached --name-only
echo.
set /p COMMIT_MSG=Commit message (Enter for default): 
if not defined COMMIT_MSG set "COMMIT_MSG=SoundAura website update"
git diff --cached --quiet
if not errorlevel 1 goto PUSH
git commit -m "%COMMIT_MSG%" || (echo Commit failed & pause & exit /b 1)
:PUSH
git push origin main
if errorlevel 1 (echo Push failed. Check GitHub authentication. & pause & exit /b 1)
echo.
echo GitHub website repository updated. Hostinger updates automatically ONLY IF Git deployment has been configured in hPanel.
pause
