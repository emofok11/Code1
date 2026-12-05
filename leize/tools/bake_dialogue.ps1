param(
    [Parameter(Mandatory = $true)][string]$Model,
    [string]$Lines,
    [string]$Python = "python"
)
# The neural voice bank is rendered offline. Keep the same speaker profiles and
# readings whether the production command is launched from PowerShell or Python.
$arguments = @((Join-Path $PSScriptRoot "bake_dialogue.py"), $Model)
if ($Lines) { $arguments += @("--lines", $Lines) }
& $Python @arguments
exit $LASTEXITCODE
