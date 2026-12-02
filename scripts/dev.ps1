# PlotSphere AI 360 Full-Stack Dev Launcher
$env:PATH = "$env:APPDATA\npm;$env:LOCALAPPDATA\Programs\nodejs;$env:PATH"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "       PlotSphere AI 360 - Enterprise PropTech Platform  " -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

Write-Host "`n[1/2] Starting FastAPI Backend on http://localhost:8000..." -ForegroundColor Green
Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", "cd 'plotsphere-ai-360/apps/api'; python -m uvicorn app.main:app --reload --port 8000"

Write-Host "[2/2] Starting Next.js Web App on http://localhost:3000..." -ForegroundColor Green
Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", "`$env:PATH = '$env:APPDATA\npm;$env:LOCALAPPDATA\Programs\nodejs;' + `$env:PATH; cd 'plotsphere-ai-360/apps/web'; pnpm run dev"

Write-Host "`n✓ PlotSphere AI 360 services initiated!" -ForegroundColor Cyan
Write-Host "→ Web Client:  http://localhost:3000" -ForegroundColor White
Write-Host "→ Backend API: http://localhost:8000/docs" -ForegroundColor White
