@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d E:\SoundAura || (echo E:\SoundAura not found & pause & exit /b 1)
echo SOUND AURA - WEB CODE ONLY
where git >nul 2>&1 || (echo Git not installed & pause & exit /b 1)
git remote -v
echo.
echo Adding website source files only (secrets and MP3 excluded by .gitignore)...
git add -A -- .htaccess .gitignore README.md PUBLISH_CODE.cmd index.html index.php studio.html studio.php share-card.php manifest.webmanifest robots.txt api assets css data js config/config.example.php config/.htaccess ":(exclude)assets/thumbnails/embedded/**" ":(exclude)assets/thumbnails/custom/**"
if errorlevel 1 (echo git add failed & pause & exit /b 1)
rem Refuse to push if protected files or deleted artwork were staged separately.
git --no-pager diff --cached --name-only | findstr /i /r /c:"config.local.php$" /c:"\.htpasswd$" /c:"\.env" /c:"\.mp3$" /c:"\.sql$" /c:"\.zip$" /c:"^handover/" /c:"^backups/" /c:"^extras/" >nul
if not errorlevel 1 (echo STOP: private or excluded files staged. Review git status and unstage them first. & pause & exit /b 1)
git --no-pager diff --cached --name-only --diff-filter=D -- assets/thumbnails/embedded/ assets/thumbnails/custom/ | findstr /r "." >nul
if not errorlevel 1 (echo STOP: song artwork deletions are staged. Unstage them before publishing. & pause & exit /b 1)
git --no-pager diff --cached --name-only
echo.
set /p COMMIT_MSG=Commit message (Enter for default): 
if not defined COMMIT_MSG set "COMMIT_MSG=SoundAura listening update"
git diff --cached --quiet
if not errorlevel 1 goto PUSH
git commit -m "%COMMIT_MSG%" || (echo Commit failed & pause & exit /b 1)
:PUSH
git push origin main
if errorlevel 1 (echo Push failed. Check GitHub authentication. & pause & exit /b 1)
echo.
echo GitHub website repository updated. Hostinger updates automatically ONLY IF Git deployment has been configured in hPanel.
pause
