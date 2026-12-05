# reverse-stackrecon - read-only system info collector (Windows)
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\collect-system-info.ps1

$ErrorActionPreference = 'SilentlyContinue'

Write-Output "=== OS ==="
Get-CimInstance Win32_OperatingSystem | Select-Object Caption, Version, OSArchitecture, TotalVisibleMemorySize, FreePhysicalMemory | Format-List

Write-Output "=== CPU ==="
Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors, MaxClockSpeed | Format-List

Write-Output "=== GPU ==="
Get-CimInstance Win32_VideoController | Select-Object Name, AdapterRAM, DriverVersion | Format-List

Write-Output "=== RAM (GB) ==="
$os = Get-CimInstance Win32_OperatingSystem
if ($os) {
  $total = [math]::Round($os.TotalVisibleMemorySize / 1MB, 2)
  $free = [math]::Round($os.FreePhysicalMemory / 1MB, 2)
  "TotalGB=$total"
  "FreeGB=$free"
}

Write-Output "=== DISKS ==="
Get-PhysicalDisk | Select-Object FriendlyName, MediaType, BusType, @{N='SizeGB';E={[math]::Round($_.Size/1GB,2)}} | Format-Table -AutoSize

Write-Output "=== VOLUMES ==="
Get-PSDrive -PSProvider FileSystem | Select-Object Name, @{N='UsedGB';E={[math]::Round($_.Used/1GB,2)}}, @{N='FreeGB';E={[math]::Round($_.Free/1GB,2)}} | Format-Table -AutoSize

Write-Output "=== RUNTIMES ==="
foreach ($cmd in @('node -v','npm -v','pnpm -v','yarn -v','python --version','py -V','git --version','go version','rustc --version','dotnet --version','java -version')) {
  $out = Invoke-Expression $cmd 2>&1 | Select-Object -First 1
  if ($LASTEXITCODE -eq 0 -or $out) { Write-Output "$cmd => $out" }
}

Write-Output "=== END ==="
