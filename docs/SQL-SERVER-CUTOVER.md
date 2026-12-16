# SQL Server cutover (Fix Auto Vacaville)

The app now uses **Microsoft SQL Server** via Prisma. SQLite (`data/production.db`) is no longer used at runtime.

## 1. Create database + login (on the SQL Server box)

In SSMS or `sqlcmd`, create a database and a SQL auth login the IIS app will use:

```sql
CREATE DATABASE FixAutoVacaville;
GO

CREATE LOGIN fixauto_app WITH PASSWORD = 'ChooseAStrongPassword!';
GO

USE FixAutoVacaville;
CREATE USER fixauto_app FOR LOGIN fixauto_app;
ALTER ROLE db_owner ADD MEMBER fixauto_app;  -- or grant ddl + dml only
GO
```

Enable **SQL Server authentication** (mixed mode) if you only had Windows auth before. Allow TCP if the app is remote.

## 2. Set `DATABASE_URL` in the site `.env`

```env
DATABASE_URL=sqlserver://HOST:1433;database=FixAutoVacaville;user=fixauto_app;password=YOUR_PASSWORD;encrypt=true;trustServerCertificate=true
```

Named instance (e.g. SQL Express on same machine):

```env
DATABASE_URL=sqlserver://localhost\SQLEXPRESS;database=FixAutoVacaville;user=fixauto_app;password=YOUR_PASSWORD;encrypt=true;trustServerCertificate=true
```

URL-encode special characters in the password (`@` → `%40`, etc.).

Share this same string with teammates — no SQLite file sharing.

## 3. Deploy app + run migrate/seed

From the IIS site root (folder with `iis-server.js` / `server.js`):

1. Deploy the new build (includes `prisma/` migrations + updated `iis-server.js`).
2. Update `.env` `DATABASE_URL` as above (remove any `file:./data/production.db`).
3. Run:

```bat
setup-db.cmd
```

That runs `prisma migrate deploy` (creates tables) and seeds staff/developer from `ADMIN_*` / `DEVELOPER_*`.

## 4. Optional: copy old SQLite test data once

Keep `data/production.db` (or copy it from the old site) and run:

```bat
node scripts/migrate-sqlite-to-sqlserver.mjs --sqlite=data\production.db
```

Dry run:

```bat
node scripts/migrate-sqlite-to-sqlserver.mjs --sqlite=data\production.db --dry-run
```

Then recycle the IIS app pool.

## 5. What stays on disk

- `data/uploads/estimates` — lead photos  
- `data/uploads/resumes` — career resumes  

Those are **not** moved into SQL Server.

## Local development

Point your local `.env` at a SQL Server instance (local Express, Docker, or the shared server). `npm run db:migrate` / `setup-db` style flows use the same `sqlserver://` URL.
