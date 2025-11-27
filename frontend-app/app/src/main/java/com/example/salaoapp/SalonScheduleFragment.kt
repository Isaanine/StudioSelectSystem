package com.example.salaoapp

import android.app.DatePickerDialog
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.salaoapp.databinding.FragmentSalonScheduleBinding
import com.example.salaoapp.network.Agendamento
import com.example.salaoapp.network.RetrofitClient
import com.example.salaoapp.network.StatusUpdateRequest
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

class SalonScheduleFragment : Fragment() {

    private var _binding: FragmentSalonScheduleBinding? = null
    private val binding get() = _binding!!

    // Listas para controle do filtro
    private var listaCompleta: List<Agendamento> = emptyList()
    private var filtroData: String = "" // Formato yyyy-MM-dd
    private var filtroServico: String = ""

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?): View {
        _binding = FragmentSalonScheduleBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.recyclerViewSalonAgenda.layoutManager = LinearLayoutManager(context)

        // Botões de Navegação
        binding.btnAddService.setOnClickListener { startActivity(Intent(requireContext(), CreateServiceActivity::class.java)) }
        binding.btnManageHours.setOnClickListener { startActivity(Intent(requireContext(), SalonHoursActivity::class.java)) }

        // Configuração dos Filtros
        binding.btnFiltroData.setOnClickListener { showDatePicker() }

        binding.etFiltroServico.addTextChangedListener(object : TextWatcher {
            override fun afterTextChanged(s: Editable?) {
                filtroServico = s.toString().lowercase()
                aplicarFiltros()
            }
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {}
        })

        fetchSalonAgenda()
    }

    private fun showDatePicker() {
        val calendar = Calendar.getInstance()
        DatePickerDialog(requireContext(), { _, year, month, dayOfMonth ->
            // Formata para filtrar (YYYY-MM-DD) e para exibir (DD/MM)
            val selectedCal = Calendar.getInstance()
            selectedCal.set(year, month, dayOfMonth)

            val formatAPI = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
            val formatDisplay = SimpleDateFormat("dd/MM/yyyy", Locale("pt", "BR"))

            filtroData = formatAPI.format(selectedCal.time)
            binding.btnFiltroData.text = "Data: ${formatDisplay.format(selectedCal.time)}"

            aplicarFiltros()
        }, calendar.get(Calendar.YEAR), calendar.get(Calendar.MONTH), calendar.get(Calendar.DAY_OF_MONTH)).show()
    }

    // Função Inteligente de Filtro
    private fun aplicarFiltros() {
        val listaFiltrada = listaCompleta.filter { app ->
            val matchServico = app.servico_nome?.lowercase()?.contains(filtroServico) == true
            // Filtro de data: Verifica se a string ISO contém a data YYYY-MM-DD
            val matchData = if (filtroData.isEmpty()) true else app.data_hora_inicio.startsWith(filtroData)
            // Esconde os "arquivados"
            val naoArquivado = app.status != "arquivado"

            matchServico && matchData && naoArquivado
        }

        // Atualiza o Adapter
        (binding.recyclerViewSalonAgenda.adapter as? AgendamentoAdapter)?.updateList(listaFiltrada)
    }

    private fun fetchSalonAgenda() {
        val token = requireActivity().getSharedPreferences("app_prefs", Context.MODE_PRIVATE).getString("auth_token", null) ?: return

        viewLifecycleOwner.lifecycleScope.launch(Dispatchers.IO) {
            try {
                val response = RetrofitClient.apiService.getSalonAgenda("Bearer $token")
                withContext(Dispatchers.Main) {
                    if (response.isSuccessful) {
                        listaCompleta = response.body() ?: emptyList()

                        val adapter = AgendamentoAdapter(listaCompleta, false) { app, action ->
                            if (action == "arquivar") {
                                // Arquivar localmente (ou chamar API para deletar/mover)
                                arquivarAgendamento(app, token)
                            } else {
                                handleStatusUpdate(app.id, action, token)
                            }
                        }
                        binding.recyclerViewSalonAgenda.adapter = adapter
                        aplicarFiltros() // Aplica filtros iniciais (esconde arquivados)
                    }
                }
            } catch (e: Exception) { }
        }
    }

    private fun handleStatusUpdate(id: String, status: String, token: String) {
        viewLifecycleOwner.lifecycleScope.launch(Dispatchers.IO) {
            try {
                val response = RetrofitClient.apiService.updateAppointmentStatus("Bearer $token", id, StatusUpdateRequest(status))
                withContext(Dispatchers.Main) {
                    if(response.isSuccessful) {
                        Toast.makeText(context, "Status: $status", Toast.LENGTH_SHORT).show()
                        fetchSalonAgenda() // Recarrega tudo
                    }
                }
            } catch (e: Exception) { }
        }
    }

    private fun arquivarAgendamento(app: Agendamento, token: String) {
        // Opção A: Apenas mudar status para "arquivado" no banco (requer suporte na API)
        // Opção B: Apenas esconder da lista visualmente (mais simples agora)

        // Vamos usar a rota de update status para definir como "arquivado"
        handleStatusUpdate(app.id, "arquivado", token)
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}