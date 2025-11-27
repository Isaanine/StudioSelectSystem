package com.example.salaoapp

import android.app.AlertDialog
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import com.example.salaoapp.databinding.FragmentProfileBinding
import com.example.salaoapp.network.RetrofitClient
import com.google.firebase.auth.FirebaseAuth
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class ProfileFragment : Fragment() {

    private var _binding: FragmentProfileBinding? = null
    private val binding get() = _binding!!

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?): View {
        _binding = FragmentProfileBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        loadProfileData()

        binding.btnLogout.setOnClickListener { realizarLogout() }
        binding.btnDeleteAccount.setOnClickListener { confirmarExclusao() }

        binding.btnEditProfile.setOnClickListener {
            startActivity(Intent(requireContext(), EditProfileActivity::class.java))
        }
    }

    override fun onResume() {
        super.onResume()
        loadProfileData() // Recarrega ao voltar da edição
    }

    private fun loadProfileData() {
        val token = requireActivity().getSharedPreferences("app_prefs", Context.MODE_PRIVATE).getString("auth_token", null) ?: return

        viewLifecycleOwner.lifecycleScope.launch(Dispatchers.IO) {
            try {
                val response = RetrofitClient.apiService.getProfile("Bearer $token")
                withContext(Dispatchers.Main) {
                    if (response.isSuccessful) {
                        val user = response.body()

                        // Dados Básicos
                        binding.tvProfileName.text = user?.nome
                        binding.tvProfileEmail.text = user?.email
                        // Avatar (Inicial)
                        binding.tvAvatarLetter.text = user?.nome?.firstOrNull()?.toString()?.uppercase() ?: "U"

                        // Contato
                        binding.tvProfilePhone.text = if (!user?.telefone.isNullOrEmpty()) user?.telefone else "-"

                        // Endereço Completo
                        val endereco = user?.endereco
                        val bairro = user?.bairro
                        if (!endereco.isNullOrEmpty() || !bairro.isNullOrEmpty()) {
                            binding.tvProfileAddress.text = "$endereco ${if(bairro != null) "- $bairro" else ""}"
                        } else {
                            binding.tvProfileAddress.text = "-"
                        }

                        // Dados Específicos de Salão (Bio/Insta)
                        if (user?.tipo == "profissional") {
                            binding.containerSalonData.visibility = View.VISIBLE
                            binding.tvProfileInstagram.text = if(!user.instagram.isNullOrEmpty()) user.instagram else "-"
                            binding.tvProfileBio.text = if(!user.bio.isNullOrEmpty()) "\"${user.bio}\"" else "Sem descrição."
                        } else {
                            binding.containerSalonData.visibility = View.GONE
                        }
                    }
                }
            } catch (e: Exception) { }
        }
    }

    private fun confirmarExclusao() {
        AlertDialog.Builder(requireContext())
            .setTitle("Excluir Conta")
            .setMessage("Tem certeza? Isso apagará seu acesso.")
            .setPositiveButton("Sim") { _, _ -> deletarConta() }
            .setNegativeButton("Não", null)
            .show()
    }

    private fun deletarConta() {
        val user = FirebaseAuth.getInstance().currentUser
        user?.delete()?.addOnCompleteListener { task ->
            if (task.isSuccessful) {
                Toast.makeText(context, "Conta excluída.", Toast.LENGTH_SHORT).show()
                realizarLogout()
            } else {
                Toast.makeText(context, "Erro ao excluir.", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun realizarLogout() {
        requireActivity().getSharedPreferences("app_prefs", Context.MODE_PRIVATE).edit().clear().apply()
        FirebaseAuth.getInstance().signOut()
        val intent = Intent(requireContext(), MainActivity::class.java)
        intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        startActivity(intent)
        requireActivity().finish()
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}