# Archiva una APK cuya firma ya verificó el llamador.
param(
    [Parameter(Mandatory)][string] $Archivo,
    [Parameter(Mandatory)][string] $Aapt
)
$ErrorActionPreference = 'Stop'
$paquete = & $Aapt dump badging $Archivo | Select-String '^package:'
if ($LASTEXITCODE -ne 0 -or "$paquete" -notmatch "^package: name='com\.thiagosalaberry\.APPAHRE' versionCode='([0-9]+)' versionName='([0-9]+\.[0-9]+\.[0-9]+)'") {
    throw 'La APK no contiene el paquete o la versión esperados.'
}
$codigo = [long]$Matches[1]
$nombre = "ahre-$($Matches[2])-android-$codigo.apk"
$carpeta = Join-Path (Split-Path -Parent $PSScriptRoot) '.expo/versiones-apk'
$null = New-Item -ItemType Directory -Path $carpeta -Force
$destino = Join-Path $carpeta $nombre
$bloqueo = [Threading.Mutex]::new($false, 'Local\AHRE-Archivo-APK')
$temporal = Join-Path $carpeta ([guid]::NewGuid().ToString() + '.tmp')
try {
    try { $null = $bloqueo.WaitOne() } catch [Threading.AbandonedMutexException] {}
    try {
        $revisiones = @(Get-ChildItem -LiteralPath $carpeta -File | Where-Object {
            $_.Name -match '^ahre-\d+\.\d+\.\d+-android-\d+\.apk$' -and $_.Name -ne $nombre
        } | Sort-Object { [long]($_.BaseName.Split('-')[-1]) } -Descending)
        if ($revisiones.Count -ge 3 -and [long]($revisiones[2].BaseName.Split('-')[-1]) -gt $codigo) {
            throw 'Esta APK es anterior a las tres revisiones archivadas.'
        }
        Copy-Item -LiteralPath $Archivo -Destination $temporal
        if ((Get-FileHash $temporal).Hash -ne (Get-FileHash $Archivo).Hash) { throw 'La copia no coincide con la APK firmada.' }
        Move-Item -LiteralPath $temporal -Destination $destino -Force
        $revisiones | Select-Object -Skip 2 | ForEach-Object { Remove-Item -LiteralPath $_.FullName }
        Write-Output $destino
    } finally { $bloqueo.ReleaseMutex() }
} finally {
    $bloqueo.Dispose()
    if (Test-Path -LiteralPath $temporal) { Remove-Item -LiteralPath $temporal }
}
