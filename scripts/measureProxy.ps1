# PowerShell 7 en Windows. Ejecutar desde APP-AHRE con el entorno de pruebas.
param([switch]$Antes,[switch]$Largo,[long]$Mascara=85,[switch]$PerfilGastos,[switch]$ReferenciaGastos)
$ErrorActionPreference='Stop'
if($env:AHRE_MYSQL_TEST -ne '1' -or $env:DB_HOST -ne '127.0.0.1' -or $env:DB_PORT -ne '13307'){
  throw 'Se necesita el MySQL temporal local de pruebas'
}
if([Numerics.BitOperations]::PopCount([uint64]$Mascara) -ne 4){throw 'Seleccionar cuatro procesadores lógicos'}
$consulta="SELECT @@datadir,@@pid_file"
$datos=& $env:AHRE_MYSQL --no-defaults --protocol=tcp --host=127.0.0.1 -P13307 "-u$env:DB_USER" -N -B -r -e $consulta
if($LASTEXITCODE -ne 0 -or !$datos){throw 'MySQL no disponible'}
$carpeta,$archivo=$datos -split "`t"
if($carpeta.TrimEnd('\') -ne $env:AHRE_TEST_DATADIR -or (Split-Path -Parent $archivo) -ne $env:AHRE_TEST_DATADIR){
  throw 'La instancia no corresponde al laboratorio'
}
$motor=Get-Process -Id ([int](Get-Content -LiteralPath $archivo))
if($motor.ProcessName -ne 'mysqld'){throw 'PID inesperado'}
$inicial=$motor.ProcessorAffinity
$inicio=[Diagnostics.ProcessStartInfo]::new()
$inicio.FileName=(Get-Command node.exe).Source
$inicio.Arguments='--no-warnings --experimental-vm-modules scripts/mixedLoad.mjs sostenida --proxy'
if($Antes){$inicio.Arguments+=' --antes'}
if($Largo){$inicio.Arguments+=' --largo'}
if($PerfilGastos){$inicio.Arguments+=' --perfil-gastos'}
if($ReferenciaGastos){$inicio.Arguments+=' --referencia-gastos'}
$inicio.UseShellExecute=$false
$inicio.CreateNoWindow=$true
$inicio.RedirectStandardOutput=$true
$inicio.WorkingDirectory=$PWD.Path
$grupo=@()
$picos=@(0,0,0,0,0)
$minutos=0
$muestras=0
$picoTotal=0
$picoCpu=0
$baseCpu=@()
$ultimaCpu=@()
$tiempo=[Diagnostics.Stopwatch]::StartNew()
try{
  $motor.ProcessorAffinity=[IntPtr]$Mascara
  $cliente=[Diagnostics.Process]::Start($inicio)
  $lectura=$cliente.StandardOutput.ReadLineAsync()
  while($true){
    if($lectura.Wait(1000)){
      $linea=$lectura.Result
      if($null -eq $linea){break}
      Write-Output $linea
      if($linea.StartsWith('{"procesos":')){
        $ids=($linea|ConvertFrom-Json).procesos
        if($ids.Count -ne 4){throw 'Lista de procesos inesperada'}
        $nombres=@('node','node','nginx','nginx')
        for($i=0;$i -lt 4;$i++){
          $p=Get-Process -Id $ids[$i]
          if($p.ProcessName -ne $nombres[$i] -or $p.StartTime -lt $cliente.StartTime){throw 'Proceso ajeno al ensayo'}
          $p.ProcessorAffinity=[IntPtr]$Mascara
          $grupo+=$p
        }
        $grupo+=$motor
        foreach($p in $grupo){
          $p.Refresh()
          if($p.ProcessorAffinity.ToInt64() -ne $Mascara){throw 'Afinidad incorrecta'}
          $baseCpu+=$p.TotalProcessorTime.TotalMilliseconds
        }
        $ultimaCpu=$baseCpu
        $tiempo.Restart()
        $ultimo=0
      }
      $lectura=$cliente.StandardOutput.ReadLineAsync()
    }
    if(!$grupo.Count -or ($tiempo.ElapsedMilliseconds-$ultimo) -lt 990){continue}
    foreach($p in $grupo){$p.Refresh()}
    if($grupo.HasExited -contains $true){continue}
    $suma=0
    $cpu=@()
    $usado=0
    for($i=0;$i -lt $grupo.Count;$i++){
      $rss=$grupo[$i].WorkingSet64/1MB
      $suma+=$rss
      $picos[$i]=[math]::Max([double]$picos[$i],[double]$rss)
      $cpu+=$grupo[$i].TotalProcessorTime.TotalMilliseconds
      $usado+=($cpu[$i]-$ultimaCpu[$i])
    }
    $picoTotal=[math]::Max([double]$picoTotal,[double]$suma)
    $ahora=$tiempo.ElapsedMilliseconds
    $picoCpu=[math]::Max([double]$picoCpu,[double](25*$usado/($ahora-$ultimo)))
    $ultimaCpu=$cpu
    $ultimo=$ahora
    $muestras++
    if($ahora -ge ($minutos+1)*60000){
      $minutos++
      [ordered]@{minuto=$minutos;rss=[math]::Round($suma,2);cpu_ms=[math]::Round(($cpu|Measure-Object -Sum).Sum-($baseCpu|Measure-Object -Sum).Sum,2)}|ConvertTo-Json -Compress
    }
  }
  $cliente.WaitForExit()
  if($cliente.ExitCode -ne 0 -or $muestras -lt 1){throw 'Falló la ejecución del generador'}
  $deltas=for($i=0;$i -lt 5;$i++){[math]::Round($ultimaCpu[$i]-$baseCpu[$i],2)}
  [ordered]@{muestras=$muestras;duracion_ms=$ultimo;rss_max=[math]::Round($picoTotal,2);
    cpu_max=[math]::Round($picoCpu,2);cpu_ms=$deltas;rss_mib=@($picos | ForEach-Object {[math]::Round($_,2)})}|ConvertTo-Json -Compress
  if($picoTotal -gt 3852){throw 'El conjunto superó la memoria del VPS'}
}finally{
  if(!$motor.HasExited){$motor.ProcessorAffinity=$inicial}
}
