package fyi.urbanlabs.api

import io.ktor.client.HttpClient
import io.ktor.client.engine.darwin.Darwin

/** An API client; NSURLSession's shared cache revalidates documents by ETag. */
fun createApiHttpClient(): HttpClient = HttpClient(Darwin) { apiDefaults() }
