package com.example.salaoapp

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.fragment.app.Fragment
// IMPORTAÇÃO CRÍTICA DO BINDING
import com.example.salaoapp.databinding.ActivityClientMainBinding

class ClientMainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityClientMainBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityClientMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        // --- CONFIGURAÇÃO DA LOGO NA BARRA ---
        supportActionBar?.apply {
            setDisplayShowHomeEnabled(true)
            setLogo(R.drawable.logosimb) // Sua imagem de logo
            setDisplayUseLogoEnabled(true)
            setDisplayShowTitleEnabled(false) // Esconde o texto para mostrar só a logo (opcional)
            // Se quiser manter o texto ao lado da logo, remova a linha acima e mude o title:
            // title = " StudioSelect"
        }
        // --------------------------------------

        replaceFragment(ClientHomeFragment())

        binding.clientBottomNav.setOnItemSelectedListener { item ->
            when (item.itemId) {
                R.id.nav_home -> {
                    replaceFragment(ClientHomeFragment())
                    true
                }
                R.id.nav_reservas -> {
                    replaceFragment(ClientAppointmentsFragment())
                    true
                }
                R.id.nav_perfil -> {
                    replaceFragment(ProfileFragment())
                    true
                }
                else -> false
            }
        }
    }

    private fun replaceFragment(fragment: Fragment) {
        supportFragmentManager.beginTransaction()
            .replace(R.id.client_fragment_container, fragment)
            .commit()
    }
}