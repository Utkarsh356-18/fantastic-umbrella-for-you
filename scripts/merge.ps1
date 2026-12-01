<#
 scripts/merge.ps1  (run from the MAIN repo root, e.g. D:\dev\tryin)
 Usage: ./scripts/merge.ps1 -Wave 0|1|2
 Merges that wave's branches in order, runs verify after EACH merge, stops on first failure,
 then tags wave<N>-done and pushes main + tags.
#>
param([Parameter(Mandatory=$true)][int]$Wave)
$ErrorActionPreference = "Stop"
$Main = "main"
$Order = @{
  0 = @("wave0-design","wave0-store")
  1 = @("wave1-workout","wave1-record","wave1-home","wave1-discover","wave1-fuel","wave1-profile")
  2 = @("wave2-polish")
}
if (-not $Order.ContainsKey($Wave)) { Write-Host "Wave must be 0, 1 or 2"; exit 1 }

git checkout $Main | Out-Null
git pull --ff-only origin $Main

foreach ($b in $Order[$Wave]) {
  if (-not (git branch --list $b)) { Write-Host "Branch $b not found, skipping" -ForegroundColor Yellow; continue }
  Write-Host "`n=== Merging $b ===" -ForegroundColor Cyan
  git merge --no-ff $b -m "merge: $b"
  if ($LASTEXITCODE -ne 0) {
    Write-Host "CONFLICT merging $b. Aborting merge." -ForegroundColor Red
    git merge --abort
    Write-Host "Role for $b likely broke file ownership (R2). Send it back with the conflicting files, then re-run." -ForegroundColor Red
    exit 1
  }
  npm install | Out-Null
  ./scripts/verify.ps1 -Wave $Wave
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Verify FAILED after $b. Reverting that merge." -ForegroundColor Red
    git reset --hard HEAD~1
    exit 1
  }
}

git push origin $Main
git tag "wave$Wave-done"
git push origin "wave$Wave-done"
Write-Host "`nWave $Wave merged, verified, tagged, pushed." -ForegroundColor Green
