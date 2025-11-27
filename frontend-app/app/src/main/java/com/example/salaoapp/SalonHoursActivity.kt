package com.example.salaoapp

import android.content.Context
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.salaoapp.databinding.ActivitySalonHoursBinding
import com.example.salaoapp.network.Horario
import com.example.salaoapp.network.HorariosRequest
import com.example.salaoapp.network.RetrofitClient
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class SalonHoursActivity : AppCompatActivity() {
    private lateinit var binding: ActivitySalonHoursBinding
    private var listaHorarios = ArrayList<Horario>()
    private lateinit var adapter: HorariosAdapter

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivitySalonHoursBinding.inflate(layoutInflater)
        setContentView(binding.root)

        // Inicializa o Adapter vazio primeiro
        setupRecyclerView()

        // Busca os dados reais do banco
        fetchHorarios()

        binding.btnSalvarHorarios.setOnClickListener { salvarHorarios() }
    }

    private fun setupRecyclerView() {
        // Inicializa com 7 dias padrão (fechados ou padrão) enquanto carrega
        listaHorarios.clear()
        for (i in 0..6) {
            listaHorarios.add(Horario(i, "09:00", "18:00", isClosed = true))
        }

        adapter = HorariosAdapter(listaHorarios)
        binding.rvHorarios.layoutManager = LinearLayoutManager(this)
        binding.rvHorarios.adapter = adapter
    }

    private fun getToken(): String? {
        return getSharedPreferences("app_prefs", Context.MODE_PRIVATE).getString("auth_token", null)
    }

    private fun fetchHorarios() {
        val token = getToken() ?: return

        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val response = RetrofitClient.apiService.getMyHours("Bearer $token")

                if (response.isSuccessful) {
                    val horariosDoBanco = response.body() ?: emptyList()

                    withContext(Dispatchers.Main) {
                        // LÓGICA DE CORREÇÃO:
                        // Percorre os 7 dias da semana (0 a 6)
                        for (dia in 0..6) {
                            // Tenta encontrar se existe horário salvo para este dia
                            val salvo = horariosDoBanco.find { it.dia_semana == dia }

                            if (salvo != null) {
                                // Se achou no banco, atualiza a lista local com os dados reais
                                listaHorarios[dia].hora_inicio = salvo.hora_inicio
                                listaHorarios[dia].hora_fim = salvo.hora_fim
                                listaHorarios[dia].isClosed = false // Está aberto pois veio do banco
                            } else {
                                // Se NÃO achou no banco, assume que o dia está fechado ou sem config
                                // Mantém os valores padrão mas marca como fechado/inativo se quiser
                                listaHorarios[dia].isClosed = true
                            }
                        }
                        // Notifica o adapter que os dados mudaram para ele redesenhar a tela
                        adapter.notifyDataSetChanged()
                    }
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    Toast.makeText(this@SalonHoursActivity, "Erro ao carregar: ${e.message}", Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    private fun salvarHorarios() {
        val token = getToken() ?: return

        // Filtra: Envia para o banco apenas os dias que NÃO estão fechados
        // Ou envia tudo se sua lógica de banco aceitar
        val horariosParaEnviar = listaHorarios.filter { !it.isClosed }

        val request = HorariosRequest(horariosParaEnviar)

        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val response = RetrofitClient.apiService.setOperatingHours("Bearer $token", request)
                withContext(Dispatchers.Main) {
                    if (response.isSuccessful) {
                        Toast.makeText(this@SalonHoursActivity, "Horários atualizados!", Toast.LENGTH_SHORT).show()
                        finish()
                    } else {
                        Toast.makeText(this@SalonHoursActivity, "Erro ao salvar.", Toast.LENGTH_SHORT).show()
                    }
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    Toast.makeText(this@SalonHoursActivity, "Erro de rede.", Toast.LENGTH_SHORT).show()
                }
            }
        }
    }
}