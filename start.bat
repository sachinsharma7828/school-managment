@echo off
echo Starting School Management System...
npx concurrently "cd server && node index.js" "cd client/client && npm run dev"
pause
