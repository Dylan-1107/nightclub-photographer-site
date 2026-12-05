param([string]$OutFile = '.taste-skill/tmp/remote-final.json')

# 发信前与最终提交后复用同一只读核对；不改变分支、远端或文件登记。
$ErrorActionPreference = 'Stop'
$taskRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$taskTarget = [System.IO.Path]::GetFullPath((Join-Path $taskRoot $OutFile))
$taskRelative = [System.IO.Path]::GetRelativePath($taskRoot, $taskTarget)
if ($taskRelative -eq '..' -or $taskRelative.StartsWith('..' + [System.IO.Path]::DirectorySeparatorChar) -or [System.IO.Path]::IsPathRooted($taskRelative)) {
    throw '核对结果必须留在项目内。'
}

Push-Location -LiteralPath $taskRoot
try {
    $taskBranch = git branch --show-current
    if ($LASTEXITCODE -ne 0 -or $taskBranch -ne 'Dylan-1107/codex-redesign') { throw '当前不在授权分支。' }
    $taskLocal = git rev-parse HEAD
    if ($LASTEXITCODE -ne 0) { throw '无法读取本地提交。' }
    $taskRemoteLine = git ls-remote --heads origin refs/heads/Dylan-1107/codex-redesign
    if ($LASTEXITCODE -ne 0 -or -not $taskRemoteLine) { throw '无法读取远端授权分支。' }
    $taskRemote = ($taskRemoteLine -split '\s+')[0]
    if ($taskLocal -ne $taskRemote) { throw '本地和远端提交不一致。' }
    $taskStatus = git status --porcelain
    if ($LASTEXITCODE -ne 0 -or $taskStatus) { throw '工作树不干净，核对不通过。' }

    $taskResult = [ordered]@{
        checkedAt = [System.TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTimeOffset]::Now, 'China Standard Time').ToString('o')
        branch = $taskBranch
        localHead = $taskLocal
        remoteHead = $taskRemote
        equal = $true
        worktreeClean = $true
    }
    $taskDirectory = Split-Path -Parent $taskTarget
    [System.IO.Directory]::CreateDirectory($taskDirectory) | Out-Null
    [System.IO.File]::WriteAllText($taskTarget, (($taskResult | ConvertTo-Json) + [Environment]::NewLine), [System.Text.UTF8Encoding]::new($false))
    "本地与远端一致：$taskLocal；工作树干净；证据：$taskRelative"
}
finally {
    Pop-Location
}
