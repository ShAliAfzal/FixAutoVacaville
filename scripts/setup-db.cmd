@echo off
setlocal
cd /d "%~dp0"
if not exist "data" mkdir data
if not exist "data\uploads\estimates" mkdir data\uploads\estimates
if not exist "data\uploads\resumes" mkdir data\uploads\resumes

if not defined DATABASE_URL set DATABASE_URL=file:./data/production.db

echo Migrating SQLite database...
call npx --yes prisma migrate deploy --schema=./prisma/schema.prisma
if errorlevel 1 goto :fail

echo Seeding admin + developer from .env into data\production.db...
REM Load .env into process env, then run seed (matches site logins to .env)
node -e "const fs=require('fs');const p='.env';if(fs.existsSync(p)){for(const line of fs.readFileSync(p,'utf8').split(/\r?\n/)){const t=line.trim();if(!t||t.startsWith('#'))continue;const i=t.indexOf('=');if(i<1)continue;let k=t.slice(0,i).trim(),v=t.slice(i+1).trim();if((v.startsWith('\"')&&v.endsWith('\"'))||(v.startsWith(\"'\")&&v.endsWith(\"'\")))v=v.slice(1,-1);process.env[k]=v;}}require('child_process').execSync('npx --yes tsx prisma/seed.ts',{stdio:'inherit',env:process.env});"
if errorlevel 1 goto :fail

echo.
echo Done. Staff and developer passwords now match ADMIN_* / DEVELOPER_* in .env
echo Staff:     /admin/login
echo Developer: /admin/developer/login
exit /b 0
:fail
echo DB setup failed. Ensure Node.js is installed and on PATH.
exit /b 1
