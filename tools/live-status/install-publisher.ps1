# One-time setup: starts publish-status.ps1 hidden at every logon, and now.
$script = Join-Path $env:USERPROFILE '.dev-sensei\publish-status.ps1'
Copy-Item -Force (Join-Path $PSScriptRoot 'publish-status.ps1') $script
$action  = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$script`""
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$set     = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero)
Register-ScheduledTask -TaskName 'Dev Sensei live status (site)' -Action $action -Trigger $trigger -Settings $set -Force | Out-Null
Start-ScheduledTask -TaskName 'Dev Sensei live status (site)'
Write-Output 'Publisher installed and started.'
