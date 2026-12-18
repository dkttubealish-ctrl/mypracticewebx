
plugins {
    kotlin("js") version "2.5.0"
}

repositories {
    mavenCentral()
}

kotlin {
    js {
        browser()
        binaries.executable()
    }
}
