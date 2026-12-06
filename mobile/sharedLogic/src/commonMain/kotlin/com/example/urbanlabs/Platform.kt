package com.example.urbanlabs

interface Platform {
    val name: String
}

expect fun getPlatform(): Platform
