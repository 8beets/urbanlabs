package fyi.urbanlabs.api

import io.ktor.client.engine.HttpClientEngine
import io.ktor.client.engine.okhttp.OkHttp
import java.io.File
import okhttp3.Cache

/**
 * An HTTP engine with a cache in [cacheDir]: documents carry an ETag and must be
 * revalidated, so an unchanged catalogue costs a 304 instead of a full download.
 */
fun createApiEngine(cacheDir: File): HttpClientEngine = OkHttp.create {
    config { cache(Cache(cacheDir, 50L * 1024 * 1024)) }
}
