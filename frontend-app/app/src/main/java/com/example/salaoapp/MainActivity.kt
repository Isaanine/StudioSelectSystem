package com.example.salaoapp

import android.content.Context
import android.content.Intent
import androidx.appcompat.app.AppCompatActivity
import android.os.Bundle
import android.widget.Toast
import androidx.lifecycle.lifecycleScope
import com.example.salaoapp.databinding.ActivityMainBinding
import com.google.firebase.auth.FirebaseAuth
import com.example.salaoapp.network.RetrofitClient
import kotlinx.coroutines.*
import com.google.firebase.auth.ktx.auth
import com.google.firebase.ktx.Firebase
import kotlinx.coroutines.tasks.await

class MainActivity : AppCompatActivity() {
    private lateinit var binding: ActivityMainBinding
    private lateinit var auth: FirebaseAuth

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)
        auth = Firebase.auth

        val currentUser = auth.currentUser
        val userType = getSharedPreferences("app_prefs", Context.MODE_PRIVATE).getString("user_type", null)

        if (currentUser != null && userType != null) {
            val intent = if (userType == "profissional") Intent(this, SalonDashboardActivity::class.java)
            else Intent(this, ClientMainActivity::class.java)
            startActivity(intent)
            finish()
            return
        }

        binding.loginButton.setOnClickListener {
            val email = binding.emailEditText.text.toString()
            val password = binding.passwordEditText.text.toString()
            if (email.isNotEmpty() && password.isNotEmpty()) attemptLogin(email, password)
        }
    }

    private fun attemptLogin(email: String, password: String) {
        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val authResult = auth.signInWithEmailAndPassword(email, password).await()
                val user = authResult.user ?: throw Exception("Erro auth")
                val idToken = user.getIdToken(true).await().token
                val profileResponse = RetrofitClient.apiService.getProfile("Bearer $idToken")

                if (profileResponse.isSuccessful) {
                    val userType = profileResponse.body()?.tipo ?: "cliente"
                    getSharedPreferences("app_prefs", Context.MODE_PRIVATE).edit().putString("auth_token", idToken).putString("user_type", userType).apply()

                    withContext(Dispatchers.Main) {
                        val intent = if (userType == "profissional") Intent(this@MainActivity, SalonDashboardActivity::class.java)
                        else Intent(this@MainActivity, ClientMainActivity::class.java)
                        startActivity(intent)
                        finish()
                    }
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) { Toast.makeText(this@MainActivity, "Erro: ${e.message}", Toast.LENGTH_LONG).show() }
            }
        }
    }
}