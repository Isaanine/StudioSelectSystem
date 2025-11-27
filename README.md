# StudioSelect - Plataforma de Agendamento de Beleza

O **StudioSelect** é uma solução *Full-Stack* (Web e Mobile) do tipo Marketplace, projetada para conectar clientes a profissionais de beleza. O sistema permite que salões gerenciem seus serviços, horários e agenda, enquanto clientes podem descobrir estabelecimentos e realizar agendamentos online com verificação de disponibilidade em tempo real.

-----

## 🚀 Tecnologias Utilizadas

O projeto foi desenvolvido utilizando uma arquitetura de microsserviços modularizada:

### Back-End (API)

  * **Node.js** & **Express**: Servidor e rotas da API REST.
  * **Firebase Firestore**: Banco de dados NoSQL em tempo real.
  * **Firebase Authentication (Admin SDK)**: Gestão de usuários e validação de tokens.
  * **Moment-timezone**: Manipulação de datas e fusos horários.

### Front-End Web

  * **React.js** (Vite): Interface de usuário rápida e responsiva.
  * **CSS3**: Estilização personalizada com design system premium (sem frameworks pesados).
  * **Axios**: Consumo de API.
  * **Firebase Client SDK**: Autenticação no front-end.

### Mobile App

  * **Kotlin**: Desenvolvimento nativo Android.
  * **Retrofit**: Cliente HTTP para comunicação com o Node.js.
  * **Coroutines**: Processamento assíncrono.
  * **ViewBinding**: Manipulação de componentes de UI.

-----

## 📂 Estrutura do Projeto

```bash
tapweb-salao-beleza/
│
├── backend-nodejs/     # API Server (Node.js)
├── frontend-web/       # Cliente Web (React)
└── SalaoApp/           # Aplicativo Android (Kotlin)
```

-----

## ⚙️ Configuração e Execução

### Pré-requisitos

  * Node.js (v18+)
  * Android Studio (para o App Mobile)
  * Conta no Firebase (com Firestore e Auth habilitados)

### 1\. Configurando o Back-End

1.  Acesse a pasta do servidor:
    ```bash
    cd backend-nodejs
    ```
2.  Instale as dependências:
    ```bash
    npm install
    ```
3.  **Configuração do Firebase:**
      * Baixe a chave privada do seu projeto Firebase (Service Account).
      * Renomeie para `firebase-service-account.json`.
      * Coloque o arquivo dentro de `backend-nodejs/src/config/`.
4.  Inicie o servidor:
    ```bash
    node src/server.js
    ```
    *O servidor rodará em: `http://localhost:3000`*

### 2\. Executando o Front-End Web

1.  Acesse a pasta web:
    ```bash
    cd frontend-web
    ```
2.  Instale as dependências:
    ```bash
    npm install
    ```
3.  Inicie o servidor de desenvolvimento:
    ```bash
    npm run dev
    ```
    *Acesse pelo navegador em: `http://localhost:5173`*

### 3\. Executando o App Mobile (Android)

1.  Abra a pasta `SalaoApp` (ou `frontend-app`) no **Android Studio**.
2.  **Configuração do Firebase:**
      * Baixe o arquivo `google-services.json` do Firebase Console (para Android).
      * Coloque-o na pasta `app/` do projeto Android.
3.  **Configuração de IP (Importante):**
      * Se for rodar no **Emulador**: O IP `10.0.2.2` funciona nativamente.
      * Se for rodar em **Dispositivo Físico**: Abra o arquivo `network/RetrofitClient.kt` e altere a `BASE_URL` para o IP da sua máquina na rede local (ex: `http://192.168.1.X:3000/api/`).
4.  Execute o projeto (Shift + F10).

-----

## 🔌 Documentação da API (Endpoints)

A API segue o padrão RESTful. A maioria das rotas requer um Token Bearer (Firebase ID Token) no cabeçalho `Authorization`.

### 👤 Autenticação e Perfil

| Método | Endpoint | Descrição | Auth |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Cria o perfil do usuário no Firestore após Auth. | Sim |
| `GET` | `/api/user/profile` | Retorna os dados do usuário logado (incluindo tipo). | Sim |
| `PUT` | `/api/user/profile` | Atualiza dados do perfil (Bio, Endereço, Instagram). | Sim |

### 🏢 Salões e Serviços

| Método | Endpoint | Descrição | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/saloes` | Lista todos os salões ativos (com filtros). | Não |
| `GET` | `/api/saloes/:uid` | Retorna detalhes, bio e serviços de um salão específico. | Não |
| `POST` | `/api/servicos/create` | Salão cadastra um novo serviço. | Sim (Prof) |
| `GET` | `/api/servicos/my` | Lista os serviços do salão logado. | Sim (Prof) |
| `PUT` | `/api/servicos/:id` | Atualiza um serviço existente. | Sim (Prof) |
| `DELETE` | `/api/servicos/:id` | Remove um serviço. | Sim (Prof) |

### 📅 Agendamento e Horários

| Método | Endpoint | Descrição | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/slots/available` | Calcula horários livres baseados na duração e dia. | Não |
| `POST` | `/api/agendamentos/create`| Cria uma nova reserva. | Sim |
| `GET` | `/api/agendamentos/my` | Lista histórico de reservas do cliente. | Sim |
| `GET` | `/api/agendamentos/salon-agenda` | Lista agenda completa do salão. | Sim (Prof) |
| `PATCH` | `/api/agendamentos/status/:id` | Atualiza status (cancelado, realizado, arquivado). | Sim |
| `POST` | `/api/horarios/set` | Define dias e horas de funcionamento. | Sim (Prof) |
| `GET` | `/api/horarios/my` | Retorna horários de funcionamento configurados. | Sim (Prof) |

-----

## 🛠️ Funcionalidades Principais

1.  **Filtro de Busca:** Clientes podem filtrar salões por nome ou bairro/região.
2.  **Gestão de Disponibilidade:** O sistema calcula automaticamente se um horário está livre baseando-se na duração do serviço e no horário de funcionamento do salão.
3.  **Links Sociais:** Integração direta com Instagram para visualização de portfólio.
4.  **Gestão de Status:** Ciclo completo de agendamento (Confirmado -\> Realizado/Cancelado -\> Arquivado).
5.  **Multi-Plataforma:** Dados sincronizados em tempo real entre Web e App.

-----

**Desenvolvido por:** [Isabelle, Ana Beatriz, Desiree e Nicole]
**Disciplina:** TAPWEB-TABD
