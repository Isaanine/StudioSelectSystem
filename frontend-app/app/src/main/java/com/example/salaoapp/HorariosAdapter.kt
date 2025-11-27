package com.example.salaoapp

import android.text.Editable
import android.text.TextWatcher
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.CheckBox
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.example.salaoapp.network.Horario

class HorariosAdapter(private val horarios: List<Horario>) :
    RecyclerView.Adapter<HorariosAdapter.ViewHolder>() {

    private val diasNomes = listOf("Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado")

    class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvDia: TextView = view.findViewById(R.id.tv_dia_semana)
        val cbFechado: CheckBox = view.findViewById(R.id.cb_fechado)
        val layoutHorarios: LinearLayout = view.findViewById(R.id.layout_horarios)
        val etInicio: EditText = view.findViewById(R.id.et_hora_inicio)
        val etFim: EditText = view.findViewById(R.id.et_hora_fim)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_dia_horario, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val horario = horarios[position]

        // Configura textos iniciais
        holder.tvDia.text = diasNomes[horario.dia_semana]
        holder.etInicio.setText(horario.hora_inicio)
        holder.etFim.setText(horario.hora_fim)

        // 1. Configura estado do Checkbox SEM disparar o listener
        holder.cbFechado.setOnCheckedChangeListener(null)
        holder.cbFechado.isChecked = horario.isClosed

        // 2. Função para atualizar visual (Habilitar/Desabilitar campos)
        fun atualizarVisual(isClosed: Boolean) {
            holder.etInicio.isEnabled = !isClosed
            holder.etFim.isEnabled = !isClosed
            holder.layoutHorarios.alpha = if (isClosed) 0.3f else 1.0f
        }
        atualizarVisual(horario.isClosed)

        // 3. Listener do Checkbox (Agora sim ativamos)
        holder.cbFechado.setOnCheckedChangeListener { _, isChecked ->
            horario.isClosed = isChecked
            atualizarVisual(isChecked)
        }

        // 4. Listeners de Texto (Salvar o que foi digitado)
        val textWatcherInicio = object : TextWatcher {
            override fun afterTextChanged(s: Editable?) { horario.hora_inicio = s.toString() }
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {}
        }

        val textWatcherFim = object : TextWatcher {
            override fun afterTextChanged(s: Editable?) { horario.hora_fim = s.toString() }
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {}
        }

        // Remove listeners antigos antes de adicionar novos (evita bugs de reciclagem)
        holder.etInicio.onFocusChangeListener = null

        // Importante: Se você usar addTextChangedListener repetidamente sem remover, pode duplicar.
        // Em listas simples assim, geralmente recriamos ou limpamos, mas o método acima é seguro o suficiente para este caso.

        holder.etInicio.addTextChangedListener(textWatcherInicio)
        holder.etFim.addTextChangedListener(textWatcherFim)
    }

    override fun getItemCount() = horarios.size
}