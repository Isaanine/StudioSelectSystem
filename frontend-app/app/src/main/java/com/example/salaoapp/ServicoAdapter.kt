package com.example.salaoapp

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.example.salaoapp.network.Servico
import java.text.NumberFormat
import java.util.Locale

class ServicoAdapter(private val servicos: List<Servico>, private val onAgendarClicked: (Servico) -> Unit) : RecyclerView.Adapter<ServicoAdapter.ServicoViewHolder>() {
    class ServicoViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val nomePrecoTextView: TextView = view.findViewById(R.id.text_servico_nome_preco)
        val descricaoTextView: TextView = view.findViewById(R.id.text_servico_descricao)
        val duracaoTextView: TextView = view.findViewById(R.id.text_servico_duracao)
        val agendarButton: Button = view.findViewById(R.id.btn_agendar_servico)
    }
    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ServicoViewHolder {
        val view = LayoutInflater.from(parent.context).inflate(R.layout.item_servico, parent, false)
        return ServicoViewHolder(view)
    }
    override fun onBindViewHolder(holder: ServicoViewHolder, position: Int) {
        val servico = servicos[position]
        val formatter = NumberFormat.getCurrencyInstance(Locale("pt", "BR"))
        holder.nomePrecoTextView.text = "${servico.nome} - ${formatter.format(servico.preco)}"
        holder.descricaoTextView.text = servico.descricao
        holder.duracaoTextView.text = "${servico.duracao_minutos} min"
        holder.agendarButton.setOnClickListener { onAgendarClicked(servico) }
    }
    override fun getItemCount() = servicos.size
}