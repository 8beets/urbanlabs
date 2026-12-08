package fyi.urbanlabs

interface Platform {
    val name: String
}

expect fun getPlatform(): Platform
