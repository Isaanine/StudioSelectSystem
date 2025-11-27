package com.example.salaoapp

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.salaoapp.databinding.ActivitySalaoDetailsBinding
import com.example.salaoapp.network.RetrofitClient
import com.example.salaoapp.network.Servico
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class SalaoDetailsActivity : AppCompatActivity() {

    private lateinit var binding: ActivitySalaoDetailsBinding
    private lateinit var salaoUid: String

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivitySalaoDetailsBinding.inflate(layoutInflater)
        setContentView(binding.root)

        salaoUid = intent.getStringExtra("salao_uid") ?: run {
            finish()
            return
        }

        binding.recyclerViewServicos.layoutManager = LinearLayoutManager(this)
        fetchSalaoDetails(salaoUid)
    }

    private fun fetchSalaoDetails(uid: String) {
        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val response = RetrofitClient.apiService.getSalaoDetails(uid)

                withContext(Dispatchers.Main) {
                    if (response.isSuccessful) {
                        val detalhes = response.body()
                        val salao = detalhes?.salao

                        // 1. Cabeçalho (Avatar e Nome)
                        binding.textDetalhesNome.text = salao?.nome
                        // Pega a primeira letra para o avatar
                        binding.textAvatarInitial.text = salao?.nome?.firstOrNull()?.toString()?.uppercase() ?: "S"

                        // 2. Bio e Descrição (CORREÇÃO DO ERRO DE NULL)
                        // Extraímos para uma variável local primeiro
                        val bio = salao?.bio
                        if (!bio.isNullOrEmpty()) {
                            binding.textDetalhesBio.text = "\"$bio\""
                            binding.textDetalhesBio.visibility = View.VISIBLE
                        } else {
                            binding.textDetalhesBio.text = "Bem-vindo ao nosso espaço de beleza."
                        }

                        // 3. Localização e Contato
                        val endereco = salao?.endereco ?: "Endereço não informado"
                        val bairro = salao?.bairro ?: ""

                        // Monta a string: "📍 Rua X, 123 - Centro"
                        binding.textDetalhesEndereco.text = "📍 $endereco${if(bairro.isNotEmpty()) " - $bairro" else ""}"

                        // (CORREÇÃO DO ERRO DE NULL)
                        val telefone = salao?.telefone
                        if (!telefone.isNullOrEmpty()) {
                            binding.textDetalhesTelefone.text = "📞 $telefone"
                            binding.textDetalhesTelefone.visibility = View.VISIBLE
                        } else {
                            binding.textDetalhesTelefone.visibility = View.GONE
                        }

                        // 4. Botão Instagram (CORREÇÃO DO ERRO DE NULL)
                        val instagram = salao?.instagram
                        if (!instagram.isNullOrEmpty()) {
                            binding.btnInstagram.visibility = View.VISIBLE
                            binding.btnInstagram.setOnClickListener {
                                // O !! aqui é seguro porque acabamos de checar isNullOrEmpty
                                openInstagram(instagram!!)
                            }
                        } else {
                            binding.btnInstagram.visibility = View.GONE
                        }

                        // 5. Lista de Serviços
                        val listaServicos = detalhes?.servicos ?: emptyList()
                        binding.recyclerViewServicos.adapter = ServicoAdapter(listaServicos) { servico ->
                            navigateToBooking(servico)
                        }

                    } else {
                        Toast.makeText(this@SalaoDetailsActivity, "Erro ao carregar detalhes.", Toast.LENGTH_SHORT).show()
                    }
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    Toast.makeText(this@SalaoDetailsActivity, "Erro de conexão.", Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    private fun openInstagram(handle: String) {
        val url = if (handle.startsWith("http")) handle else "https://instagram.com/${handle.replace("@", "")}"
        try {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
        } catch (e: Exception) {
            Toast.makeText(this, "Não foi possível abrir o link.", Toast.LENGTH_SHORT).show()
        }
    }

    private fun navigateToBooking(servico: Servico) {
        val intent = Intent(this, BookingActivity::class.java)
        intent.putExtra("salao_uid", salaoUid)
        intent.putExtra("servico_id", servico.id)
        intent.putExtra("servico_nome", servico.nome)
        intent.putExtra("duracao_minutos", servico.duracao_minutos)
        startActivity(intent)
    }
}