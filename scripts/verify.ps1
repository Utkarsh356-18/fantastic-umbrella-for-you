<#
 scripts/verify.ps1  (run from any worktree root)
 Usage: ./scripts/verify.ps1 -Wave 0|1|2 [-Only "regex"]
   -Only restricts the audit greps to files whose path matches the regex (used by roles in Wave 1
   so they are only judged on files they own). Merges always run without -Only (whole repo).
   Wave 0: tsc + build must pass; audit greps are informational.
   Wave 1/2: everything must pass.
#>
param([int]$Wave = 1, [string]$Only = "")
$fail = 0
function Check($name, $ok, $detail, [bool]$strict = $true) {
  if ($ok) { Write-Host "PASS  $name" -ForegroundColor Green }
  elseif ($strict) { Write-Host "FAIL  $name  $detail" -ForegroundColor Red; $script:fail++ }
  else { Write-Host "INFO  $name  $detail" -ForegroundColor Yellow }
}

npx tsc -b 2>&1 | Out-Null
Check "tsc -b" ($LASTEXITCODE -eq 0) ""

npm run build 2>&1 | Out-Null
Check "npm run build" ($LASTEXITCODE -eq 0) ""

$pkg = Get-Content package.json -Raw | ConvertFrom-Json
if ($pkg.scripts.PSObject.Properties.Name -contains "lint") {
  npm run lint 2>&1 | Out-Null; Check "lint" ($LASTEXITCODE -eq 0) "" ($Wave -ge 2)
}
if ($pkg.scripts.PSObject.Properties.Name -contains "test") {
  npm test -- --run 2>&1 | Out-Null; Check "tests" ($LASTEXITCODE -eq 0) "" ($Wave -ge 1)
}

$strict = ($Wave -ge 1)
$src = Get-ChildItem -Path src -Recurse -Include *.ts,*.tsx
if ($Only) { $src = @($src | Where-Object { $_.FullName -match $Only }) }

function Grep($pattern, $excludePathRegex) {
  $r = $src | Select-String -Pattern $pattern
  if ($excludePathRegex) { $r = $r | Where-Object { $_.Path -notmatch $excludePathRegex } }
  return @($r)
}
function First($m) { if ($m.Count -gt 0) { "($($m.Count) found, e.g. $($m[0].Path):$($m[0].LineNumber))" } else { "" } }

$m = Grep 'fixed inset-0' '\\components\\ui\\'
Check "no 'fixed inset-0' modals" ($m.Count -eq 0) (First $m) $strict

$m = Grep '/120' $null
Check "no invalid '/120' opacity" ($m.Count -eq 0) (First $m) $strict

$m = Grep '#F1F3F6|#E6E8EC|#F7F8FA|#EEF1F5|#ECEEF2|bg-orange-50|bg-rose-50|bg-violet-50|bg-red-50|bg-amber-100' $null
Check "no leftover light-theme colors" ($m.Count -eq 0) (First $m) $strict

$m = Grep "startedAt:\s*'Just now'" $null
Check "no 'Just now' startedAt" ($m.Count -eq 0) (First $m) $strict

$m = Grep 'localStorage' '\\utils\\storage\.ts|\\store\\'
Check "localStorage only in storage/store" ($m.Count -eq 0) (First $m) $strict

Check "ContextTabs.tsx deleted" (-not (Test-Path src/screens/ContextTabs.tsx)) "" $strict

$big = @($src | Where-Object { $_.FullName -notmatch '\\data\\' -and (Get-Content $_.FullName).Count -gt 600 })
Check "no UI file over 600 lines" ($big.Count -eq 0) ("(" + ($big.Name -join ", ") + ")") ($Wave -ge 1)

if ($fail -gt 0) { Write-Host "`n$fail check(s) failed." -ForegroundColor Red; exit 1 }
Write-Host "`nAll checks passed." -ForegroundColor Green; exit 0
