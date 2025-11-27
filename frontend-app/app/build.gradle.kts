// app/build.gradle.kts (COMPLETO E CORRIGIDO)

plugins {
    id("com.android.application")
    id("com.google.gms.google-services") version "4.4.1" // Use a versão mais recente

    alias(libs.plugins.kotlin.android)
    // Se você não for usar o Compose UI, remova o alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.example.salaoapp"
    compileSdk = 34 // VERSÃO ATUAL RECOMENDADA (Assumindo que você quer uma versão estável)

    defaultConfig {
        applicationId = "com.example.salaoapp"
        minSdk = 24
        targetSdk = 34 // VERSÃO ATUAL RECOMENDADA
        versionCode = 1
        versionName = "1.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildFeatures {
        // CORREÇÃO: Consolidado para evitar duplicação
        viewBinding = true
        compose = true
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_1_8 // Java 8 é comum para Android
        targetCompatibility = JavaVersion.VERSION_1_8
    }
    kotlinOptions {
        jvmTarget = "1.8"
    }

    // CORREÇÃO: Bloco `buildFeatures` duplicado removido daqui.
}

dependencies {
    // Android e Kotlin Core
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.activity.compose)
    implementation(libs.material) // Adiciona componentes do Material 3

    // Dependências do Compose
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.compose.material3)

    // HTTP Client e Assíncrono
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.7.1")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-play-services:1.7.1")
    implementation("com.squareup.retrofit2:retrofit:2.9.0")
    implementation("com.squareup.retrofit2:converter-gson:2.9.0")

    // Firebase (Usando o BOM para gerenciar versões)
    implementation(platform("com.google.firebase:firebase-bom:32.7.4"))
    // CORREÇÃO: Adicionando Firebase Auth dentro do BOM
    implementation("com.google.firebase:firebase-auth-ktx")

    // Ignorar esta dependência, pois está desatualizada para apps recentes
    // implementation(libs.firebase.appdistribution.gradle)


    // Testes
    testImplementation(libs.junit)
    androidTestImplementation(libs.androidx.junit)
    androidTestImplementation(libs.androidx.espresso.core)
    androidTestImplementation(platform(libs.androidx.compose.bom))
    androidTestImplementation(libs.androidx.compose.ui.test.junit4)
    debugImplementation(libs.androidx.compose.ui.tooling)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
}