$projectRoot = $PSScriptRoot
$backendPath = Join-Path $projectRoot "backend"
$port = 3003

$conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
if ($conns) {
	$pids = $conns | Select-Object -ExpandProperty OwningProcess -Unique
	foreach ($processId in $pids) {
		Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
	}
	Start-Sleep -Seconds 1
}

$command = "Set-Location '$backendPath'; npm run dev"
Start-Process -FilePath "powershell.exe" -ArgumentList "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", $command -WindowStyle Hidden
