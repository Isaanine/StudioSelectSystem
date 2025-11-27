package com.example.salaoapp

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ImageView
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.example.salaoapp.network.Servico
import java.text.NumberFormat
import java.util.Locale

class ManageServiceAdapter(
    private val servicos: List<Servico>,
    private val onEdit: (Servico) -> Unit,
    private val onDelete: (Servico) -> Unit
) : RecyclerView.Adapter<ManageServiceAdapter.ViewHolder>() {

    class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val nome: TextView = view.findViewById(R.id.tv_item_nome)
        val info: TextView = view.findViewById(R.id.tv_item_preco)
        val btnEdit: ImageView = view.findViewById(R.id.btn_edit)
        val btnDelete: ImageView = view.findViewById(R.id.btn_delete)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context).inflate(R.layout.item_manage_service, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val item = servicos[position]

        val format = NumberFormat.getCurrencyInstance(Locale("pt", "BR"))
        holder.nome.text = item.nome
        holder.info.text = "${format.format(item.preco)} | ${item.duracao_minutos} min"

        holder.btnEdit.setOnClickListener { onEdit(item) }
        holder.btnDelete.setOnClickListener { onDelete(item) }
    }

    override fun getItemCount() = servicos.size
}