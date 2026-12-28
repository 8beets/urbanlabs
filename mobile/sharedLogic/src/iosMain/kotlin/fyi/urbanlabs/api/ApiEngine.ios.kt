package fyi.urbanlabs.api

import io.ktor.client.engine.HttpClientEngine
import io.ktor.client.engine.darwin.Darwin

/** An HTTP engine; NSURLSession's shared cache revalidates documents by ETag. */
fun createApiEngine(): HttpClientEngine = Darwin.create()
