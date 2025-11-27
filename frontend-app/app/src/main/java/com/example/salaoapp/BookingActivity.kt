package com.example.salaoapp

import android.content.Context
import android.content.Intent
import androidx.appcompat.app.AppCompatActivity
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.GridLayoutManager
import com.example.salaoapp.databinding.ActivityBookingBinding
import com.example.salaoapp.network.AgendamentoRequest
import com.example.salaoapp.network.RetrofitClient
import com.example.salaoapp.network.Slot
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import com.example.salaoapp.network.StatusUpdateRequest // Adicione esta importação se for usada no Booking

class BookingActivity : AppCompatActivity() {
    private lateinit var binding: ActivityBookingBinding
    private lateinit var salaoUid: String
    private lateinit var servicoId: String
    private lateinit var servicoNome: String
    private var selectedDate: String = "" // YYYY-MM-DD
    private var selectedSlot: Slot? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityBookingBinding.inflate(layoutInflater)
        setContentView(binding.root)

        // Recupera dados passados pela SalaoDetailsActivity
        salaoUid = intent.getStringExtra("salao_uid") ?: return
        servicoId = intent.getStringExtra("servico_id") ?: return
        servicoNome = intent.getStringExtra("servico_nome") ?: return

        binding.textBookingHeader.text = "Agendar $servicoNome"

        setupCalendar()
        setupSlotsRecyclerView()
        binding.btnConfirmarAgendamento.setOnClickListener { attemptBooking() }
    }

    private fun setupCalendar() {
        val today = Calendar.getInstance()
        val dateFormat = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())

        selectedDate = dateFormat.format(today.time)
        fetchAvailableSlots(selectedDate)

        binding.calendarView.setOnDateChangeListener { _, year, month, dayOfMonth ->
            val calendar = Calendar.getInstance()
            calendar.set(year, month, dayOfMonth)

            // Garante que a data não está no passado
            if (calendar.timeInMillis < today.timeInMillis - 86400000) {
                Toast.makeText(this, "Não é possível agendar no passado.", Toast.LENGTH_SHORT).show()
                return@setOnDateChangeListener
            }

            selectedDate = dateFormat.format(calendar.time)
            fetchAvailableSlots(selectedDate)
        }
    }

    private fun setupSlotsRecyclerView() {
        binding.recyclerViewSlots.layoutManager = GridLayoutManager(this, 4)
    }

    private fun fetchAvailableSlots(date: String) {
        selectedSlot = null
        binding.btnConfirmarAgendamento.isEnabled = false
        binding.recyclerViewSlots.visibility = View.GONE

        // TODO: Mostrar loading spinner

        lifecycleScope.launch(Dispatchers.IO) {
            try {
                // Rota pública para buscar slots
                val response = RetrofitClient.apiService.getAvailableSlots(
                    salaoId = salaoUid,
                    servicoId = servicoId,
                    date = date
                )

                withContext(Dispatchers.Main) {
                    binding.recyclerViewSlots.visibility = View.VISIBLE
                    if (response.isSuccessful) {
                        val slots = response.body()?.slots ?: emptyList()
                        binding.recyclerViewSlots.adapter = SlotAdapter(slots) { slot ->
                            selectedSlot = slot
                            binding.btnConfirmarAgendamento.isEnabled = true
                            binding.btnConfirmarAgendamento.text = "Confirmar às ${slot.time}"
                        }
                        if (slots.isEmpty()) {
                            Toast.makeText(this@BookingActivity, response.body()?.message ?: "Sem horários.", Toast.LENGTH_LONG).show()
                        }
                    } else {
                        val errorMsg = response.errorBody()?.string() ?: "Falha ao calcular horários."
                        Toast.makeText(this@BookingActivity, "Erro do servidor: $errorMsg", Toast.LENGTH_LONG).show()
                    }
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    Toast.makeText(this@BookingActivity, "Erro de rede/cálculo: ${e.message}", Toast.LENGTH_LONG).show()
                }
            }
        }
    }

    private fun attemptBooking() {
        val authToken = getSharedPreferences("app_prefs", Context.MODE_PRIVATE).getString("auth_token", null)

        if (authToken == null) {
            Toast.makeText(this, "Sua sessão expirou. Faça login novamente.", Toast.LENGTH_LONG).show()
            return
        }

        val slot = selectedSlot
        if (slot == null) {
            Toast.makeText(this, "Selecione um horário.", Toast.LENGTH_SHORT).show()
            return
        }

        binding.btnConfirmarAgendamento.isEnabled = false

        val bookingRequest = AgendamentoRequest(
            servico_id = servicoId,
            salao_uid = salaoUid,
            data_inicio = slot.dateTime
        )

        lifecycleScope.launch(Dispatchers.IO) {
            try {
                // Rota PROTEGIDA para criar agendamento
                val response = RetrofitClient.apiService.createAppointment("Bearer $authToken", bookingRequest)

                withContext(Dispatchers.Main) {
                    if (response.isSuccessful) {
                        Toast.makeText(this@BookingActivity, response.body()?.message ?: "Agendamento realizado!", Toast.LENGTH_LONG).show()
                        // Navega para o Dashboard do Cliente (Activity que contém a navegação)
                        startActivity(Intent(this@BookingActivity, ClientMainActivity::class.java))
                        finish()
                    } else {
                        val errorMsg = response.errorBody()?.string() ?: "Falha no agendamento."
                        Toast.makeText(this@BookingActivity, errorMsg, Toast.LENGTH_LONG).show()
                    }
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    Toast.makeText(this@BookingActivity, "Erro de rede: ${e.message}", Toast.LENGTH_LONG).show()
                }
            } finally {
                withContext(Dispatchers.Main) {
                    binding.btnConfirmarAgendamento.isEnabled = true
                }
            }
        }
    }
}