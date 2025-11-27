package com.example.salaoapp

import android.graphics.Color
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.TextView
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.RecyclerView
import com.example.salaoapp.network.Agendamento
import java.text.SimpleDateFormat
import java.util.Locale
import java.util.TimeZone

class AgendamentoAdapter(
    private var agendamentos: List<Agendamento>,
    private val isClientView: Boolean,
    private val onActionClicked: (Agendamento, String) -> Unit
) : RecyclerView.Adapter<AgendamentoAdapter.AgendamentoViewHolder>() {

    fun updateList(newList: List<Agendamento>) {
        agendamentos = newList
        notifyDataSetChanged()
    }

    class AgendamentoViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        // View da borda colorida lateral
        val statusBorder: View = view.findViewById(R.id.view_status_border)

        val dataHora: TextView = view.findViewById(R.id.text_data_hora)
        val statusBadge: TextView = view.findViewById(R.id.text_status)
        val servicoNome: TextView = view.findViewById(R.id.text_servico_nome)
        val localCliente: TextView = view.findViewById(R.id.text_local_cliente)

        val btnConfirmar: Button = view.findViewById(R.id.btn_confirmar)
        val btnConcluir: Button = view.findViewById(R.id.btn_concluir)
        val btnCancelar: Button = view.findViewById(R.id.btn_cancelar)
        val btnArquivar: Button = view.findViewById(R.id.btn_arquivar)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): AgendamentoViewHolder {
        val view = LayoutInflater.from(parent.context).inflate(R.layout.item_agendamento, parent, false)
        return AgendamentoViewHolder(view)
    }

    override fun onBindViewHolder(holder: AgendamentoViewHolder, position: Int) {
        val app = agendamentos[position]
        val context = holder.itemView.context

        // 1. Formatação de Data
        val dataFormatada = try {
            val isoFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.getDefault())
            isoFormat.timeZone = TimeZone.getTimeZone("UTC")
            val date = isoFormat.parse(app.data_hora_inicio)
            val displayFormat = SimpleDateFormat("dd/MM - HH:mm", Locale("pt", "BR")) // Formato mais curto
            displayFormat.timeZone = TimeZone.getDefault()
            displayFormat.format(date!!)
        } catch (e: Exception) { app.data_hora_inicio }

        holder.dataHora.text = dataFormatada
        holder.statusBadge.text = app.status.uppercase()

        // 2. Cores de Status (Borda e Texto)
        // Usando cores hexadecimais diretas para garantir o tom pastel
        val colorCode = when (app.status) {
            "confirmado" -> "#78A87B" // Verde Suave
            "cancelado" -> "#E57373"  // Vermelho Suave
            "realizado" -> "#E0AC69"  // Dourado
            else -> "#9E9E9E"         // Cinza
        }
        holder.statusBorder.setBackgroundColor(Color.parseColor(colorCode))
        holder.statusBadge.setTextColor(Color.parseColor(colorCode))

        // 3. Informações de Texto
        if (isClientView) {
            holder.servicoNome.text = app.servico_nome
            holder.localCliente.text = "Local: ${app.salao_nome}"
            resetButtons(holder)
            if (app.status == "confirmado") {
                holder.btnCancelar.visibility = View.VISIBLE
                holder.btnCancelar.setOnClickListener { onActionClicked(app, "cancelado") }
            }
        } else {
            holder.servicoNome.text = app.servico_nome
            holder.localCliente.text = "Cliente: ${app.cliente_nome}"
            resetButtons(holder)

            when (app.status) {
                "pendente" -> {
                    holder.btnConfirmar.visibility = View.VISIBLE
                    holder.btnCancelar.visibility = View.VISIBLE
                    holder.btnConfirmar.setOnClickListener { onActionClicked(app, "confirmado") }
                    holder.btnCancelar.setOnClickListener { onActionClicked(app, "cancelado") }
                }
                "confirmado" -> {
                    holder.btnConcluir.visibility = View.VISIBLE
                    holder.btnCancelar.visibility = View.VISIBLE
                    holder.btnConcluir.setOnClickListener { onActionClicked(app, "realizado") }
                    holder.btnCancelar.setOnClickListener { onActionClicked(app, "cancelado") }
                }
                "realizado", "cancelado" -> {
                    holder.btnArquivar.visibility = View.VISIBLE
                    holder.btnArquivar.setOnClickListener { onActionClicked(app, "arquivar") }
                }
            }
        }
    }

    private fun resetButtons(holder: AgendamentoViewHolder) {
        holder.btnConfirmar.visibility = View.GONE
        holder.btnConcluir.visibility = View.GONE
        holder.btnCancelar.visibility = View.GONE
        holder.btnArquivar.visibility = View.GONE
    }

    override fun getItemCount() = agendamentos.size
}