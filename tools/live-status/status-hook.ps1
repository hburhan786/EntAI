# Dev Sensei live status hook for Claude Code (Windows PowerShell 5+).
# Records which employee is working, so the Dev Sensei City map can light them up.
# Stores only: employee name, working/idle, time, and the project folder name. Never prompts or code.
$ErrorActionPreference = 'SilentlyContinue'
$raw = [Console]::In.ReadToEnd()
if (-not $raw) { exit 0 }
$e = $raw | ConvertFrom-Json
$dir = Join-Path $env:USERPROFILE '.dev-sensei'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$file = Join-Path $dir 'status.json'
$mutex = New-Object System.Threading.Mutex($false, 'Global\DevSenseiStatus')
[void]$mutex.WaitOne(3000)
try {
  $s = $null
  if (Test-Path $file) { $s = (Get-Content $file -Raw -Encoding UTF8).TrimStart([char]0xFEFF) | ConvertFrom-Json }
  if (-not $s -or -not $s.agents) { $s = [pscustomobject]@{ agents = [pscustomobject]@{}; updated = '' } }
  $now = (Get-Date).ToUniversalTime().ToString('o')
  $project = if ($e.cwd) { Split-Path -Leaf $e.cwd } else { '' }
  $main = if ($e.agent_type -and $e.hook_event_name -notin @('SubagentStart', 'SubagentStop')) { $e.agent_type } else { 'malik' }
  function Set-Agent([string]$name, [string]$state) {
    $n = ($name -replace '^.*:', '' -replace '[^a-zA-Z0-9_-]', '').ToLower()
    if (-not $n) { return }
    $v = [pscustomobject]@{ state = $state; since = $now; project = $project }
    $s.agents | Add-Member -NotePropertyName $n -NotePropertyValue $v -Force
  }
  switch ($e.hook_event_name) {
    'UserPromptSubmit' { Set-Agent $main 'working' }
    'SubagentStart'    { Set-Agent $e.agent_type 'working' }
    'SubagentStop'     { Set-Agent $e.agent_type 'idle' }
    'Stop'             { Set-Agent $main 'idle' }
    'SessionEnd'       { foreach ($p in $s.agents.PSObject.Properties) { if ($p.Value.state -eq 'working') { $p.Value.state = 'idle'; $p.Value.since = $now } } }
  }
  $s.updated = $now
  $tmp = "$file.tmp"
  [System.IO.File]::WriteAllText($tmp, ($s | ConvertTo-Json -Depth 5), (New-Object System.Text.UTF8Encoding($false)))
  Move-Item -Force $tmp $file
} finally { $mutex.ReleaseMutex() }
exit 0
