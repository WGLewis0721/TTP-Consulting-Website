$ErrorActionPreference = 'Stop'

$project = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $project 'dist'
$runtime = Join-Path $project 'deploy/godaddy'
$review = Join-Path $project 'review'
$indexable = $env:TTP_ENABLE_INDEXING -ceq 'true'
$sitemapExists = Test-Path -LiteralPath (Join-Path $dist 'sitemap.xml') -PathType Leaf

if (!(Test-Path -LiteralPath (Join-Path $dist 'index.html') -PathType Leaf) -or $indexable -ne $sitemapExists) {
    throw 'The built files do not match the requested release. Run npm run package:godaddy.'
}

$kind = if ($indexable) { 'Production' } else { 'Preview' }
$archivePath = Join-Path $review "TTP-Consulting-GoDaddy-Code-First-$kind.zip"
$temporaryPath = Join-Path $review ('godaddy-' + [guid]::NewGuid().ToString('N') + '.zip')
New-Item -ItemType Directory -Path $review -Force | Out-Null

try {
    $archive = [System.IO.Compression.ZipFile]::Open($temporaryPath, 'Create')
    try {
        foreach ($file in @('package.json', 'server.mjs', 'booking.mjs', 'booking-email.mjs')) {
            [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
                $archive, (Join-Path $runtime $file), $file, 'Optimal'
            ) | Out-Null
        }

        foreach ($file in Get-ChildItem -LiteralPath $dist -Recurse -File) {
            $relative = [System.IO.Path]::GetRelativePath($dist, $file.FullName).Replace('\', '/')
            [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
                $archive, $file.FullName, "dist/$relative", 'Optimal'
            ) | Out-Null
        }
    } finally {
        $archive.Dispose()
    }
    [System.IO.File]::Move($temporaryPath, $archivePath, $true)
    Write-Output $archivePath
} finally {
    if (Test-Path -LiteralPath $temporaryPath -PathType Leaf) {
        Remove-Item -LiteralPath $temporaryPath
    }
}
