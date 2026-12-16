@echo off
setlocal
cd /d "%~dp0"
REM When run from repo scripts\, move up to site root (prisma\ + data\ live there).
if not exist "prisma\schema.prisma" if exist "..\prisma\schema.prisma" cd /d "%~dp0.."
if not exist "data" mkdir data
if not exist "data\uploads\estimates" mkdir data\uploads\estimates
if not exist "data\uploads\resumes" mkdir data\uploads\resumes

REM Load DATABASE_URL (and other vars) from .env if not already set
if not defined DATABASE_URL (
  for /f "usebackq tokens=1,* delims==" %%A in (`findstr /b /i /c:"DATABASE_URL=" ".env" 2^>nul`) do set "DATABASE_URL=%%B"
)
if not defined DATABASE_URL (
  echo DATABASE_URL is not set.
  echo Add a SQL Server URL to .env, for example:
  echo   DATABASE_URL=sqlserver://HOST:1433;database=FixAutoVacaville;user=USER;password=PASS;encrypt=true;trustServerCertificate=true
  exit /b 1
)

echo %DATABASE_URL% | findstr /i /b "sqlserver://" >nul
if errorlevel 1 (
  echo DATABASE_URL must start with sqlserver://
  exit /b 1
)

echo Migrating SQL Server database...
REM Pin Prisma 6 — bare `npx prisma` may fetch Prisma 8 and break migrate deploy.
call npx --yes prisma@6.19.0 migrate deploy --schema=./prisma/schema.prisma
if errorlevel 1 goto :fail

echo Seeding admin + developer from .env into SQL Server...
REM Load .env into process env, then run seed (matches site logins to .env)
node -e "const fs=require('fs');const p='.env';if(fs.existsSync(p)){for(const line of fs.readFileSync(p,'utf8').split(/\r?\n/)){const t=line.trim();if(!t||t.startsWith('#'))continue;const i=t.indexOf('=');if(i<1)continue;let k=t.slice(0,i).trim(),v=t.slice(i+1).trim();if((v.startsWith('\"')&&v.endsWith('\"'))||(v.startsWith(\"'\")&&v.endsWith(\"'\")))v=v.slice(1,-1);process.env[k]=v;}}require('child_process').execSync('npx --yes tsx prisma/seed.ts',{stdio:'inherit',env:process.env});"
if errorlevel 1 goto :fail

echo.
echo Done. Staff and developer passwords now match ADMIN_* / DEVELOPER_* in .env
echo Staff:     /admin/login
echo Developer: /admin/developer/login
echo.
echo To copy existing SQLite test data into SQL Server (once):
echo   node scripts/migrate-sqlite-to-sqlserver.mjs --sqlite=data\production.db
exit /b 0
:fail
echo DB setup failed. Ensure Node.js is installed, SQL Server is reachable, and DATABASE_URL is correct.
exit /b 1
