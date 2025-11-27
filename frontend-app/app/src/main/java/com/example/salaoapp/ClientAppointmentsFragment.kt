package com.example.salaoapp

import android.content.Context
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.salaoapp.databinding.FragmentClientAppointmentsBinding
import com.example.salaoapp.network.RetrofitClient
import com.example.salaoapp.network.StatusUpdateRequest
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class ClientAppointmentsFragment : Fragment() {

    private var _binding: FragmentClientAppointmentsBinding? = null
    private val binding get() = _binding!!

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?): View {
        _binding = FragmentClientAppointmentsBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        binding.recyclerViewAgendamentos.layoutManager = LinearLayoutManager(context)
        fetchAppointments()
    }

    private fun getAuthToken(): String? {
        val sharedPref = requireActivity().getSharedPreferences("app_prefs", Context.MODE_PRIVATE)
        return sharedPref.getString("auth_token", null)
    }

    private fun fetchAppointments() {
        val token = getAuthToken() ?: return

        // Usa viewLifecycleOwner.lifecycleScope para garantir que a corrotina morra com a view
        viewLifecycleOwner.lifecycleScope.launch(Dispatchers.IO) {
            try {
                val response = RetrofitClient.apiService.getClientAppointments("Bearer $token")
                withContext(Dispatchers.Main) {
                    if (response.isSuccessful) {
                        val lista = response.body() ?: emptyList()
                        // isClientView = true
                        binding.recyclerViewAgendamentos.adapter = AgendamentoAdapter(lista, true) { app, status ->
                            if (status == "cancelado") handleCancel(app.id, token)
                        }

                        if (lista.isEmpty()) {
                            Toast.makeText(context, "Nenhuma reserva encontrada.", Toast.LENGTH_SHORT).show()
                        }
                    }
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    Toast.makeText(context, "Erro de rede: ${e.message}", Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    private fun handleCancel(id: String, token: String) {
        viewLifecycleOwner.lifecycleScope.launch(Dispatchers.IO) {
            try {
                val response = RetrofitClient.apiService.updateAppointmentStatus("Bearer $token", id, StatusUpdateRequest("cancelado"))
                withContext(Dispatchers.Main) {
                    if (response.isSuccessful) {
                        Toast.makeText(context, "Cancelado!", Toast.LENGTH_SHORT).show()
                        fetchAppointments()
                    } else {
                        Toast.makeText(context, "Erro ao cancelar.", Toast.LENGTH_SHORT).show()
                    }
                }
            } catch (e: Exception) { }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}