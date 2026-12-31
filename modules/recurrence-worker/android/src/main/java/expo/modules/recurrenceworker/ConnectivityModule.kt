package expo.modules.recurrenceworker

import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.os.Handler
import android.os.Looper
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ModuloConectividad : Module() {
  private val hilo = Handler(Looper.getMainLooper())
  private var gestor: ConnectivityManager? = null
  private var anterior: Boolean? = null
  private var redAnterior: Network? = null

  // Tomar la red predeterminada al procesar el aviso. La red perdida puede
  // haber sido reemplazada por datos móviles mientras se despachaba el evento.
  private val revisar = Runnable {
    val servicio = gestor ?: return@Runnable
    val red = servicio.activeNetwork
    val capacidades = servicio.getNetworkCapabilities(red)
    val disponible = capacidades?.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED) == true
    val cambioDeRed = disponible && anterior == true && redAnterior != red
    if (anterior != disponible || cambioDeRed) {
      redAnterior = red
      anterior = disponible
      sendEvent("cambioRed", mapOf("disponible" to disponible, "cambioDeRed" to cambioDeRed))
    }
  }

  private val observador = object : ConnectivityManager.NetworkCallback() {
    override fun onAvailable(network: Network) { hilo.post(revisar) }
    override fun onLost(network: Network) { hilo.post(revisar) }
    override fun onCapabilitiesChanged(network: Network, networkCapabilities: NetworkCapabilities) {
      hilo.post(revisar)
    }
  }

  private fun detener() {
    hilo.post {
      gestor?.unregisterNetworkCallback(observador)
      gestor = null
      anterior = null
      redAnterior = null
      hilo.removeCallbacks(revisar)
    }
  }

  override fun definition() = ModuleDefinition {
    Name("AhreConnectivity")
    Events("cambioRed")
    OnStartObserving {
      hilo.post {
        if (gestor != null) return@post
        val servicio = appContext.reactContext?.getSystemService(ConnectivityManager::class.java) ?: return@post
        try {
          servicio.registerDefaultNetworkCallback(observador)
          gestor = servicio
          hilo.post(revisar)
        } catch (_: RuntimeException) {
          // Sin observador, la app conserva la detección mediante solicitudes reales.
        }
      }
    }
    OnStopObserving { detener() }
    OnDestroy { detener() }
  }
}
