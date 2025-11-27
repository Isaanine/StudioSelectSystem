package com.example.salaoapp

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
import com.example.salaoapp.databinding.FragmentClientHomeBinding
import com.example.salaoapp.network.RetrofitClient
import com.example.salaoapp.network.Salao
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class ClientHomeFragment : Fragment() {

    private var _binding: FragmentClientHomeBinding? = null
    private val binding get() = _binding!!
    private var listaOriginalSaloes: List<Salao> = emptyList()

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?): View {
        _binding = FragmentClientHomeBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.recyclerViewSaloes.layoutManager = LinearLayoutManager(context)

        // Lógica de Filtro (EditText deve existir no XML com id et_filtro_regiao)
        binding.etFiltroRegiao.addTextChangedListener(object : TextWatcher {
            override fun afterTextChanged(s: Editable?) {
                filtrarLista(s.toString())
            }
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {}
        })

        fetchSaloes()
    }

    private fun fetchSaloes() {
        viewLifecycleOwner.lifecycleScope.launch(Dispatchers.IO) {
            try {
                val response = RetrofitClient.apiService.getListaSaloes()
                withContext(Dispatchers.Main) {
                    if (response.isSuccessful) {
                        listaOriginalSaloes = response.body() ?: emptyList()
                        atualizarAdapter(listaOriginalSaloes)
                    } else {
                        Toast.makeText(context, "Erro ao carregar salões.", Toast.LENGTH_SHORT).show()
                    }
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) { Toast.makeText(context, "Erro de rede.", Toast.LENGTH_SHORT).show() }
            }
        }
    }

    private fun filtrarLista(texto: String) {
        val termo = texto.lowercase()
        val filtrada = listaOriginalSaloes.filter {
            (it.bairro?.lowercase()?.contains(termo) == true) ||
                    (it.nome.lowercase().contains(termo))
        }
        atualizarAdapter(filtrada)
    }

    private fun atualizarAdapter(lista: List<Salao>) {
        binding.recyclerViewSaloes.adapter = SalaoAdapter(lista) { salao ->
            val intent = Intent(requireContext(), SalaoDetailsActivity::class.java)
            intent.putExtra("salao_uid", salao.uid)
            startActivity(intent)
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}