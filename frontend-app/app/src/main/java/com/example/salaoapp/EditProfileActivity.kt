package com.example.salaoapp

import android.content.Context
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.salaoapp.databinding.ActivityEditProfileBinding
import com.example.salaoapp.network.RetrofitClient
import com.example.salaoapp.network.UpdateProfileRequest
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class EditProfileActivity : AppCompatActivity() {
    private lateinit var binding: ActivityEditProfileBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityEditProfileBinding.inflate(layoutInflater)
        setContentView(binding.root)

        loadCurrentData()

        binding.btnSaveProfile.setOnClickListener { saveProfile() }
    }

    private fun getToken(): String? {
        return getSharedPreferences("app_prefs", Context.MODE_PRIVATE).getString("auth_token", null)
    }

    private fun loadCurrentData() {
        val token = getToken() ?: return
        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val response = RetrofitClient.apiService.getProfile("Bearer $token")
                withContext(Dispatchers.Main) {
                    if (response.isSuccessful) {
                        val user = response.body()
                        binding.etEditNome.setText(user?.nome)
                        binding.etEditTelefone.setText(user?.telefone ?: "")
                        binding.etEditInstagram.setText(user?.instagram ?: "")
                        // Novos campos
                        binding.etEditBio.setText(user?.bio ?: "")
                        binding.etEditEndereco.setText(user?.endereco ?: "")
                        binding.etEditBairro.setText(user?.bairro ?: "")
                    }
                }
            } catch (e: Exception) { }
        }
    }

    private fun saveProfile() {
        val token = getToken() ?: return

        val request = UpdateProfileRequest(
            nome = binding.etEditNome.text.toString(),
            telefone = binding.etEditTelefone.text.toString(),
            instagram = binding.etEditInstagram.text.toString(),
            bio = binding.etEditBio.text.toString(),
            endereco = binding.etEditEndereco.text.toString(),
            bairro = binding.etEditBairro.text.toString()
        )

        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val response = RetrofitClient.apiService.updateProfile("Bearer $token", request)
                withContext(Dispatchers.Main) {
                    if (response.isSuccessful) {
                        Toast.makeText(this@EditProfileActivity, "Perfil atualizado!", Toast.LENGTH_SHORT).show()
                        finish()
                    } else {
                        Toast.makeText(this@EditProfileActivity, "Erro ao salvar.", Toast.LENGTH_SHORT).show()
                    }
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    Toast.makeText(this@EditProfileActivity, "Erro de rede.", Toast.LENGTH_SHORT).show()
                }
            }
        }
    }
}