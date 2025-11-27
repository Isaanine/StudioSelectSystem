package com.example.salaoapp

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.example.salaoapp.network.Salao

class SalaoAdapter(
    private var saloes: List<Salao>, // Agora é 'var' para permitir atualização
    private val onItemClicked: (Salao) -> Unit
) : RecyclerView.Adapter<SalaoAdapter.SalaoViewHolder>() {

    // Função para atualizar a lista (para o filtro)
    fun updateList(newList: List<Salao>) {
        saloes = newList
        notifyDataSetChanged()
    }

    class SalaoViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val nomeTextView: TextView = view.findViewById(R.id.text_salao_nome)
        val especialidadeTextView: TextView = view.findViewById(R.id.text_salao_especialidade)
        val verServicosButton: Button = view.findViewById(R.id.btn_ver_servicos)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): SalaoViewHolder {
        val view = LayoutInflater.from(parent.context).inflate(R.layout.item_salao, parent, false)
        return SalaoViewHolder(view)
    }

    override fun onBindViewHolder(holder: SalaoViewHolder, position: Int) {
        val salao = saloes[position]
        holder.nomeTextView.text = salao.nome

        // CORREÇÃO: Usar 'bairro' em vez de 'funcao_principal'
        val localizacao = salao.bairro ?: "Região não informada"
        holder.especialidadeTextView.text = "Local: $localizacao"

        holder.verServicosButton.setOnClickListener {
            onItemClicked(salao)
        }
    }

    override fun getItemCount() = saloes.size
}