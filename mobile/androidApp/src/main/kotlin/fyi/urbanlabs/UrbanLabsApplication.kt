package fyi.urbanlabs

import android.app.Application
import fyi.urbanlabs.api.UrbanLabsApi
import fyi.urbanlabs.api.createApiHttpClient
import java.io.File

class UrbanLabsApplication : Application() {
    /** One client for the process, so its connection pool and HTTP cache are shared. */
    val api: UrbanLabsApi by lazy {
        UrbanLabsApi(createApiHttpClient(File(cacheDir, "http")))
    }
}
