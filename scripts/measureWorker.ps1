param([switch]$Corto,[switch]$Referencia,[switch]$Natural)
$ErrorActionPreference='Stop'
$argumentos=@('scripts/workerMemory.mjs')
if($Corto){$argumentos+='--corto'}
if($Referencia){$argumentos+='--referencia'}
if($Natural){$argumentos+='--natural'}
$fin=$false
$idWorker=$null
node @argumentos | ForEach-Object {
  if($_.StartsWith('{')){
    $dato=$_ | ConvertFrom-Json
    if($dato.fin){
      $fin=$true
    }else{
      if(!$idWorker){$idWorker=$dato.pid}
      $proceso=Get-Process -Id $idWorker
      if($idWorker -ne $dato.pid -or $proceso.ProcessName -ne 'node'){throw 'Worker inesperado'}
      $dato | Add-Member -NotePropertyName privada -NotePropertyValue ([math]::Round($proceso.PrivateMemorySize64/1MB,3))
      $dato.PSObject.Properties.Remove('pid')
    }
    $dato | ConvertTo-Json -Compress
  }
}
if($LASTEXITCODE -ne 0 -or !$fin){throw 'Ensayo incompleto'}
