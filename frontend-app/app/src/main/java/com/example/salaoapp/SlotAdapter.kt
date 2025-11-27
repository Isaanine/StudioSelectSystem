package com.example.salaoapp

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import androidx.recyclerview.widget.RecyclerView
import com.example.salaoapp.network.Slot

class SlotAdapter(private val slots: List<Slot>, private val onItemClicked: (Slot) -> Unit) : RecyclerView.Adapter<SlotAdapter.SlotViewHolder>() {
    private var selectedPosition = RecyclerView.NO_POSITION
    class SlotViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val slotButton: Button = view.findViewById(R.id.slot_button)
    }
    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): SlotViewHolder {
        val view = LayoutInflater.from(parent.context).inflate(R.layout.button_slot, parent, false)
        return SlotViewHolder(view)
    }
    override fun onBindViewHolder(holder: SlotViewHolder, position: Int) {
        val slot = slots[position]
        holder.slotButton.text = slot.time
        holder.slotButton.isSelected = selectedPosition == position
        holder.slotButton.setOnClickListener {
            onItemClicked(slot)
            notifyItemChanged(selectedPosition)
            selectedPosition = holder.adapterPosition
            notifyItemChanged(selectedPosition)
        }
    }
    override fun getItemCount() = slots.size
}