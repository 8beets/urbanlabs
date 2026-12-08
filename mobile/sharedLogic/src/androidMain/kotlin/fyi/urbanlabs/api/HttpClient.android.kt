package fyi.urbanlabs.api

import io.ktor.client.HttpClient
import io.ktor.client.engine.okhttp.OkHttp
import java.io.File
import okhttp3.Cache

/**
 * An API client with an HTTP cache in [cacheDir]: documents carry an ETag and must be
 * revalidated, so an unchanged catalogue costs a 304 instead of a full download.
 */
fun createApiHttpClient(cacheDir: File): HttpClient = HttpClient(OkHttp) {
    engine {
        config { cache(Cache(cacheDir, 50L * 1024 * 1024)) }
    }
    apiDefaults()
}
