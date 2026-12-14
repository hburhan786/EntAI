# Publishes the robots' live status to the public portfolio site (hburhan786.github.io, branch live-status).
# Only "working" or "idle" per robot and a time are published: no project names, prompts or code.
# Runs in the background (started at logon by install-publisher.ps1). Uses the Git credentials already on this PC.
$ErrorActionPreference = 'SilentlyContinue'
$src  = Join-Path $env:USERPROFILE '.dev-sensei\status.json'
$repo = Join-Path $env:USERPROFILE '.dev-sensei\site-status'
if (-not (Test-Path (Join-Path $repo '.git'))) {
  git clone --quiet --single-branch --branch live-status https://github.com/hburhan786/hburhan786.github.io.git $repo
}
$last = ''; $lastPush = [datetime]::MinValue
while ($true) {
  if (Test-Path $src) {
    $s = (Get-Content $src -Raw -Encoding UTF8).TrimStart([char]0xFEFF) | ConvertFrom-Json
    $agents = [ordered]@{}
    foreach ($p in $s.agents.PSObject.Properties) {
      if ($p.Name -match '^[a-z0-9_-]{1,40}$') { $agents[$p.Name] = [ordered]@{ state = [string]$p.Value.state; since = [string]$p.Value.since } }
    }
    $out = [ordered]@{ agents = $agents; updated = [string]$s.updated } | ConvertTo-Json -Depth 4
    $key = ($agents.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value.state)" }) -join ','
    if ($key -ne $last -and ((Get-Date) - $lastPush).TotalSeconds -ge 60) {
      [System.IO.File]::WriteAllText((Join-Path $repo 'status.json'), $out, (New-Object System.Text.UTF8Encoding($false)))
      Push-Location $repo
      git add status.json
      git -c user.name='Dev Sensei' -c user.email='noreply@github.com' commit --quiet --amend -m 'Live status' 2>$null
      git push --quiet --force origin live-status 2>$null
      Pop-Location
      $last = $key; $lastPush = Get-Date
    }
  }
  Start-Sleep -Seconds 20
}
