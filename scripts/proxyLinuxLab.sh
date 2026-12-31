#!/usr/bin/env bash
# Uso exclusivo en una VM Linux descartable. No descarga ni instala paquetes.
set -euo pipefail
umask 077
[[ $(uname -s) == Linux && $EUID -ne 0 && ${AHRE_LAB_AISLADO:-} == 1 ]] || {
  echo 'Se requiere un Linux de laboratorio, sin root y con AHRE_LAB_AISLADO=1.' >&2
  exit 2
}
cd "$(dirname "$0")/.."
modo=${1:-carga}
[[ $modo == carga || $modo == continuidad || $modo == sensibilidad ]] || exit 2
opciones=()
if [[ $modo == sensibilidad ]]; then
  # La cuota se aplica al grupo completo, incluidos el generador y MySQL.
  grupo="/sys/fs/cgroup$(awk -F: '$1=="0"{print $3}' /proc/self/cgroup)"
  read -r cuota periodo < "$grupo/cpu.max"
  # nproc descuenta la cuota del cgroup. getconf cuenta las vCPU de la VM.
  [[ $cuota =~ ^[0-9]+$ && $cuota -eq $((2 * periodo)) && $(getconf _NPROCESSORS_ONLN) == 4 ]] || {
    echo 'Se requieren cuatro vCPU y CPUQuota=200% en el grupo de prueba.' >&2
    exit 2
  }
  opciones+=(--sensibilidad)
fi
if [[ $modo == continuidad ]]; then
  [[ ${AHRE_HUELLA_APK:-} =~ ^[0-9a-fA-F]{64}$ && -n ${AHRE_PAQUETE_APK:-} ]]
fi
for programa in node nginx openssl mysqld mysql getconf; do command -v "$programa" >/dev/null; done
[[ $(node -p 'process.versions.node.split(".")[0]') == 24 ]]
[[ $(mysqld --version) == *'Ver 8.4.'* ]]
[[ $(ulimit -Hn) == unlimited || $(ulimit -Hn) -ge 4096 ]]
if [[ $(ulimit -Sn) != unlimited && $(ulimit -Sn) -lt 4096 ]]; then ulimit -Sn 4096; fi
servidor=$(cd "${AHRE_SERVER_SOURCE:-../SERVER-AHRE}" && pwd -P)
tipos=${AHRE_NGINX_MIME:-/etc/nginx/mime.types}
test -r "$tipos"
test -r "$servidor/backend/dist/app.js"
test -r "$servidor/frontend/public/downloads/latest.json"
# El servidor solo puede abrir el puerto local reservado si está libre.
node -e "const s=require('node:net').createServer();s.listen(13307,'127.0.0.1',()=>s.close())"
trabajo=$(mktemp -d /tmp/ahre-145.XXXXXXXX)
salida=$(mktemp -d /tmp/ahre-medicion-145.XXXXXXXX)
echo "Resultados privados del ensayo en $salida"
datos="$trabajo/mysql"
pid=''
limpiar(){
  if [[ -n $pid ]]; then
    if kill -0 "$pid" 2>/dev/null; then kill -TERM "$pid"; fi
    wait "$pid" || true
  fi
  if [[ $trabajo =~ ^/tmp/ahre-145\.[a-zA-Z0-9]{8}$ && -d $trabajo && ! -L $trabajo && -O $trabajo ]]; then
    rm -rf -- "$trabajo"
  fi
}
trap limpiar EXIT
trap 'exit 130' INT TERM
{
  uname -srmo
  node --version
  nginx -v 2>&1
  mysqld --version
  getconf _NPROCESSORS_ONLN
  grep -E '^(MemTotal|SwapTotal):' /proc/meminfo
  ulimit -Sn
  if [[ $modo == sensibilidad ]]; then
    cat "$grupo/cpu.max" "$grupo/cpu.stat"
  fi
} >"$salida/entorno.txt"
base=(mysqld --no-defaults --datadir="$datos" --tmpdir="$trabajo" --secure-file-priv=NULL
      --socket="$trabajo/mysql.sock" --pid-file="$trabajo/mysql.pid" --log-error="$salida/mysql.log"
      --mysqlx=OFF --bind-address=127.0.0.1 --port=13307)
"${base[@]}" --initialize-insecure
"${base[@]}" &
pid=$!
real=''
for ((intento=0; intento<90; intento++)); do
  kill -0 "$pid"
  real=$(mysql --no-defaults --no-login-paths --protocol=tcp -h127.0.0.1 -P13307 -uroot -NBr -e 'SELECT @@datadir' 2>/dev/null || true)
  [[ ${real%/} == "$datos" ]] && break
  sleep 1
done
[[ ${real%/} == "$datos" ]] || { echo 'Directorio inesperado o MySQL no disponible.' >&2; exit 1; }
ejecutar(){
  env -i PATH="$PATH" HOME="$trabajo" TMPDIR="$trabajo" NODE_ENV=test \
    AHRE_MYSQL_TEST=1 AHRE_TEST_DATADIR="$datos" DB_HOST=127.0.0.1 DB_PORT=13307 DB_USER=root DB_PASSWORD='' \
    AHRE_SERVER_SOURCE="$servidor" AHRE_NGINX="$(command -v nginx)" AHRE_NGINX_MIME="$tipos" \
    AHRE_HUELLA_APK="${AHRE_HUELLA_APK:-}" AHRE_PAQUETE_APK="${AHRE_PAQUETE_APK:-}" \
    AHRE_OPENSSL="$(command -v openssl)" node scripts/proxyCapacity.mjs "$@"
}
if [[ $modo == continuidad ]]; then
  for ronda in 1 2 3; do
    ejecutar "$ronda" --continuidad | tee "$salida/continuidad-$ronda.jsonl"
  done
  exit 0
fi
ejecutar 1 --aislada --retorno | tee "$salida/retorno.jsonl"
for ronda in 1 2 3; do
  ejecutar "$ronda" --aislada "${opciones[@]}" | tee "$salida/ronda-$ronda.jsonl"
done
if [[ $modo == sensibilidad ]]; then
  cat "$grupo/cpu.stat" >>"$salida/entorno.txt"
fi
node scripts/proxyResults.mjs "$salida" linux "${opciones[@]}"
