<#
 scripts/setup.ps1  (run from the repo root, e.g. D:\dev\tryin)
 Usage:
   ./scripts/setup.ps1 -Step preflight
   ./scripts/setup.ps1 -Step wave0
   ./scripts/setup.ps1 -Step wave1
   ./scripts/setup.ps1 -Step wave2
   ./scripts/setup.ps1 -Step cleanup
#>
param([Parameter(Mandatory=$true)][ValidateSet("preflight","wave0","wave1","wave2","cleanup")][string]$Step)

$ErrorActionPreference = "Stop"
$Repo   = (Get-Location).Path
$Name   = Split-Path $Repo -Leaf
$Parent = Split-Path $Repo -Parent
$Main   = "main"

$Waves = @{
  wave0 = @( @{Dir="$Name-0a"; Branch="wave0-design"},
             @{Dir="$Name-0b"; Branch="wave0-store"} )
  wave1 = @( @{Dir="$Name-A"; Branch="wave1-workout"},
             @{Dir="$Name-B"; Branch="wave1-record"},
             @{Dir="$Name-C"; Branch="wave1-home"},
             @{Dir="$Name-D"; Branch="wave1-discover"},
             @{Dir="$Name-E"; Branch="wave1-fuel"},
             @{Dir="$Name-F"; Branch="wave1-profile"} )
  wave2 = @( @{Dir="$Name-G"; Branch="wave2-polish"} )
}

function Fail($m) { Write-Host "ERROR: $m" -ForegroundColor Red; exit 1 }
function Ok($m)   { Write-Host "OK    $m" -ForegroundColor Green }

if ($Step -eq "preflight") {
  if ($Repo -match "OneDrive") { Fail "Repo is inside OneDrive. Move it to D:\dev and re-run." }
  Ok "Not inside OneDrive ($Repo)"
  if (-not (Test-Path .git)) { Fail "Run this from the repo root (no .git here)." }
  $node = (node -v) -replace "v",""
  if ([int]($node.Split(".")[0]) -lt 18) { Fail "Node $node too old. Need >= 18." }
  Ok "Node v$node"
  foreach ($f in "KINETA_Audit_Report.md","SWARM_MASTER.md","scripts/verify.ps1","scripts/setup.ps1","scripts/merge.ps1","package.json") {
    if (-not (Test-Path $f)) { Fail "Missing required file: $f" }
  }
  Ok "Required files present"
  $branch = git branch --show-current
  if ($branch -ne $Main) { Fail "On branch '$branch', expected '$Main'." }
  git fetch origin 2>&1 | Out-Null
  if ($LASTEXITCODE -ne 0) { Fail "git fetch failed. Check GitHub login (private repo)." }
  Ok "Remote reachable"
  if (git status --porcelain) { Fail "Working tree not clean. Commit or stash first." }
  Ok "Working tree clean"
  git pull --ff-only origin $Main
  npm install
  if ($LASTEXITCODE -ne 0) { Fail "npm install failed." }
  $env:KINETA_WAVE = "0"
  ./scripts/verify.ps1 -Wave 0
  if ($LASTEXITCODE -ne 0) { Fail "Baseline build is broken. Fix on main before the swarm." }
  if (-not (git tag -l baseline)) { git tag baseline; git push origin baseline }
  Ok "Preflight passed. Baseline tagged."
  exit 0
}

if ($Step -in "wave0","wave1","wave2") {
  git checkout $Main | Out-Null
  git pull --ff-only origin $Main
  foreach ($w in $Waves[$Step]) {
    $path = Join-Path $Parent $w.Dir
    if (Test-Path $path) { Write-Host "SKIP  $($w.Dir) already exists" -ForegroundColor Yellow; continue }
    git worktree add $path -b $w.Branch
    if ($LASTEXITCODE -ne 0) { Fail "worktree add failed for $($w.Branch)" }
    Push-Location $path
    npm install
    Pop-Location
    Ok "$($w.Dir) ready on branch $($w.Branch)"
  }
  Write-Host "`nWorktrees for $Step created in $Parent" -ForegroundColor Cyan
  exit 0
}

if ($Step -eq "cleanup") {
  foreach ($k in "wave0","wave1","wave2") {
    foreach ($w in $Waves[$k]) {
      $path = Join-Path $Parent $w.Dir
      if (Test-Path $path) { git worktree remove $path --force; Ok "Removed $($w.Dir)" }
    }
  }
  git worktree prune
  exit 0
}
