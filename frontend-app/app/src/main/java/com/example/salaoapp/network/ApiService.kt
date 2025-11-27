package com.example.salaoapp.network

import retrofit2.Response
import retrofit2.http.*

interface ApiService {
    @GET("user/profile")
    suspend fun getProfile(@Header("Authorization") authToken: String): Response<UserProfile>

    @GET("saloes")
    suspend fun getListaSaloes(): Response<List<Salao>>

    @GET("saloes/{uid}")
    suspend fun getSalaoDetails(@Path("uid") salaoUid: String): Response<SalaoDetalheResponse>

    @GET("slots/available")
    suspend fun getAvailableSlots(
        @Query("salaoId") salaoId: String,
        @Query("servicoId") servicoId: String,
        @Query("date") date: String
    ): Response<SlotResponse>

    @POST("agendamentos/create")
    suspend fun createAppointment(@Header("Authorization") authToken: String, @Body request: AgendamentoRequest): Response<AgendamentoSuccessResponse>

    @GET("agendamentos/salon-agenda")
    suspend fun getSalonAgenda(@Header("Authorization") authToken: String): Response<List<Agendamento>>

    @GET("agendamentos/my")
    suspend fun getClientAppointments(@Header("Authorization") authToken: String): Response<List<Agendamento>>

    @PATCH("agendamentos/status/{id}")
    suspend fun updateAppointmentStatus(@Header("Authorization") authToken: String, @Path("id") appointmentId: String, @Body status: StatusUpdateRequest): Response<AgendamentoSuccessResponse>

    @POST("servicos/create")
    suspend fun createService(@Header("Authorization") authToken: String, @Body request: CreateServiceRequest): Response<DefaultResponse>
    // 2. Listar Meus Serviços (NOVO)
    @GET("servicos/my")
    suspend fun getMyServices(@Header("Authorization") token: String): Response<List<Servico>>

    // 3. Atualizar Serviço (NOVO)
    @PUT("servicos/{id}")
    suspend fun updateService(
        @Header("Authorization") token: String,
        @Path("id") id: String,
        @Body req: CreateServiceRequest // Reutilizamos o modelo de request
    ): Response<DefaultResponse>

    // 4. Deletar Serviço (NOVO)
    @DELETE("servicos/{id}")
    suspend fun deleteService(
        @Header("Authorization") token: String,
        @Path("id") id: String
    ): Response<DefaultResponse>
    @POST("horarios/set")
    suspend fun setOperatingHours(@Header("Authorization") authToken: String, @Body request: HorariosRequest): Response<DefaultResponse>

    @GET("horarios/my")
    suspend fun getMyHours(@Header("Authorization") authToken: String): Response<List<Horario>>


@PUT("user/profile")
suspend fun updateProfile(
    @Header("Authorization") authToken: String,
    @Body request: UpdateProfileRequest
): Response<DefaultResponse>
}