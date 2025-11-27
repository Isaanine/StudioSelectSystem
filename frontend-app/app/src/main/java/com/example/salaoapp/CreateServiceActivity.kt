package com.example.salaoapp

import android.content.Context
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.salaoapp.databinding.ActivityCreateServiceBinding
import com.example.salaoapp.network.CreateServiceRequest
import com.example.salaoapp.network.RetrofitClient
import com.example.salaoapp.network.Servico
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class CreateServiceActivity : AppCompatActivity() {
    private lateinit var binding: ActivityCreateServiceBinding
    private var editingServiceId: String? = null // Se null, está criando. Se tem ID, está editando.

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityCreateServiceBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.rvMeusServicos.layoutManager = LinearLayoutManager(this)

        // Botão Salvar (Cria ou Atualiza)
        binding.btnSalvarServico.setOnClickListener { salvarServico() }

        // Botão Cancelar Edição
        binding.btnCancelarEdicao.setOnClickListener { resetForm() }

        fetchServices()
    }

    private fun getToken(): String? {
        return getSharedPreferences("app_prefs", Context.MODE_PRIVATE).getString("auth_token", "")
    }

    // 1. BUSCAR SERVIÇOS
    private fun fetchServices() {
        val token = getToken() ?: return
        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val response = RetrofitClient.apiService.getMyServices("Bearer $token")
                withContext(Dispatchers.Main) {
                    if (response.isSuccessful) {
                        val lista = response.body() ?: emptyList()
                        binding.rvMeusServicos.adapter = ManageServiceAdapter(
                            lista,
                            onEdit = { servico -> prepararEdicao(servico) },
                            onDelete = { servico -> deletarServico(servico) }
                        )
                    }
                }
            } catch (e: Exception) { }
        }
    }

    // 2. PREPARAR PARA EDITAR
    private fun prepararEdicao(servico: Servico) {
        editingServiceId = servico.id
        binding.etNome.setText(servico.nome)
        binding.etDescricao.setText(servico.descricao)
        binding.etPreco.setText(servico.preco.toString())
        binding.etDuracao.setText(servico.duracao_minutos.toString())

        binding.btnSalvarServico.text = "Atualizar Serviço"
        binding.btnCancelarEdicao.visibility = View.VISIBLE
        binding.tvTitulo.text = "Editando Serviço"

        // Rola a tela para o topo
        binding.root.fullScroll(View.FOCUS_UP)
    }

    // 3. LIMPAR FORMULÁRIO
    private fun resetForm() {
        editingServiceId = null
        binding.etNome.text.clear()
        binding.etDescricao.text.clear()
        binding.etPreco.text.clear()
        binding.etDuracao.text.clear()

        binding.btnSalvarServico.text = "Cadastrar Novo Serviço"
        binding.btnCancelarEdicao.visibility = View.GONE
        binding.tvTitulo.text = "Gerenciar Serviços"
    }

    // 4. SALVAR (CRIAR OU ATUALIZAR)
    private fun salvarServico() {
        val nome = binding.etNome.text.toString()
        val desc = binding.etDescricao.text.toString()
        val precoStr = binding.etPreco.text.toString()
        val duracaoStr = binding.etDuracao.text.toString()

        if (nome.isEmpty() || precoStr.isEmpty() || duracaoStr.isEmpty()) {
            Toast.makeText(this, "Preencha os campos obrigatórios", Toast.LENGTH_SHORT).show()
            return
        }

        val request = CreateServiceRequest(nome, desc, precoStr.toDouble(), duracaoStr.toInt())
        val token = getToken() ?: return

        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val response = if (editingServiceId == null) {
                    // CRIAÇÃO
                    RetrofitClient.apiService.createService("Bearer $token", request)
                } else {
                    // ATUALIZAÇÃO (PUT)
                    RetrofitClient.apiService.updateService("Bearer $token", editingServiceId!!, request)
                }

                withContext(Dispatchers.Main) {
                    if (response.isSuccessful) {
                        Toast.makeText(this@CreateServiceActivity, if(editingServiceId == null) "Criado!" else "Atualizado!", Toast.LENGTH_SHORT).show()
                        resetForm()
                        fetchServices() // Recarrega a lista
                    } else {
                        Toast.makeText(this@CreateServiceActivity, "Erro na operação", Toast.LENGTH_SHORT).show()
                    }
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) { Toast.makeText(this@CreateServiceActivity, "Erro: ${e.message}", Toast.LENGTH_SHORT).show() }
            }
        }
    }

    // 5. DELETAR
    private fun deletarServico(servico: Servico) {
        val token = getToken() ?: return

        // (Idealmente adicionar um Dialog de Confirmação aqui)

        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val response = RetrofitClient.apiService.deleteService("Bearer $token", servico.id)
                withContext(Dispatchers.Main) {
                    if (response.isSuccessful) {
                        Toast.makeText(this@CreateServiceActivity, "Serviço removido.", Toast.LENGTH_SHORT).show()
                        fetchServices()
                    }
                }
            } catch (e: Exception) {}
        }
    }
}