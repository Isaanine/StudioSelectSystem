package com.example.salaoapp

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.fragment.app.Fragment
// IMPORTAÇÃO CRÍTICA DO BINDING
import com.example.salaoapp.databinding.ActivitySalonDashboardBinding

class SalonDashboardActivity : AppCompatActivity() {

    private lateinit var binding: ActivitySalonDashboardBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivitySalonDashboardBinding.inflate(layoutInflater)
        setContentView(binding.root)

        // --- CONFIGURAÇÃO DA LOGO NA BARRA ---
        supportActionBar?.apply {
            setDisplayShowHomeEnabled(true)
            setLogo(R.drawable.logosimb)
            setDisplayUseLogoEnabled(true)
            setDisplayShowTitleEnabled(false)
        }
        // --------------------------------------

        replaceFragment(SalonScheduleFragment())

        // Configura o clique na barra inferior para trocar os fragmentos
        binding.bottomNavigation.setOnItemSelectedListener { item ->
            when (item.itemId) {
                R.id.nav_agenda -> {
                    replaceFragment(SalonScheduleFragment())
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
            .replace(R.id.fragment_container, fragment)
            .commit()
    }
}