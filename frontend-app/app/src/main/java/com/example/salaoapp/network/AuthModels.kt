package com.example.salaoapp.network

// Modelo de Perfil de Usuário (Cliente ou Profissional)
data class UserProfile(
    val uid: String,
    val nome: String,
    val email: String,
    val tipo: String, // "cliente" ou "profissional"
    val telefone: String? = null,
    val instagram: String? = null,
    val bio: String? = null,
    val endereco: String? = null,
    val bairro: String? = null
)

// Modelo de Salão (Para listagem e detalhes públicos)
data class Salao(
    val uid: String,
    val nome: String,
    val funcao_principal: String? = null, // Mantido por compatibilidade
    val bairro: String? = null,
    val bio: String? = null,
    val endereco: String? = null,
    val instagram: String? = null,
    val telefone: String? = null // <--- ESTE CAMPO ESTAVA FALTANDO
)

// Modelo de Serviço
data class Servico(
    val id: String,
    val nome: String,
    val descricao: String,
    val preco: Double,
    val duracao_minutos: Int,
    val salao_uid: String
)

// Respostas da API
data class SalaoDetalheResponse(
    val salao: Salao,
    val servicos: List<Servico>
)

data class SlotResponse(val slots: List<Slot>, val message: String)
data class Slot(val time: String, val dateTime: String)

data class AgendamentoRequest(
    val servico_id: String,
    val salao_uid: String,
    val data_inicio: String
)

data class AgendamentoSuccessResponse(val message: String, val id: String)

data class Agendamento(
    val id: String,
    val data_hora_inicio: String,
    val data_hora_fim: String,
    val status: String,
    val salao_uid: String,
    val servico_id: String,
    val salao_nome: String?,
    val servico_nome: String?,
    val cliente_nome: String?
)

// Requests de Atualização
data class StatusUpdateRequest(val status: String)

data class CreateServiceRequest(
    val nome: String,
    val descricao: String,
    val preco: Double,
    val duracao_minutos: Int
)

data class UpdateProfileRequest(
    val nome: String,
    val telefone: String,
    val instagram: String,
    val bio: String,
    val endereco: String,
    val bairro: String
)

// Horários
data class Horario(
    val dia_semana: Int,
    var hora_inicio: String = "09:00",
    var hora_fim: String = "18:00",
    var isClosed: Boolean = false
)

data class HorariosRequest(val horarios: List<Horario>)
data class DefaultResponse(val message: String)