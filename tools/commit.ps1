param([string]$Message)
# Adds the real current time to the build log, then commits.
Set-Location (Split-Path $PSScriptRoot -Parent)
$time = Get-Date -Format "yyyy-MM-dd HH:mm"
$readme = [IO.File]::ReadAllText("$PWD\README.md")
$marker = "`n## AI tools"
$head, $tail = $readme -split $marker, 2
$head = $head.TrimEnd() + "`n| $time | $Message |`n"
[IO.File]::WriteAllText("$PWD\README.md", $head + $marker + $tail)
git add -A
git commit -q -m "$Message" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
git log -1 --format="%h %ad %s" --date=iso
