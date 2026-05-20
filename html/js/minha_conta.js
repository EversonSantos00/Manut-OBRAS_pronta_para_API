'use strict';

// ======================================================
// MANUT&OBRAS
// MINHA CONTA
// API READY + MOCK READY
// ======================================================

// ======================================================
// CONFIG
// ======================================================

const CONFIG = {

    API_BASE_URL:
        'http://127.0.0.1:8000/api',

    STORAGE_TOKEN_KEY:
        'token',

    TEMPO_MENSAGEM:
        4000,

    ENDPOINTS: {

        usuario:
            '/usuario/',

        uploadFoto:
            '/usuario/foto/'
    }
};

/* ======================================================
   MOCK FALLBACK
====================================================== */

const MOCK_USUARIO = {

    id: 1,

    tipoUsuario:
        'profissional',

    nome:
        'Paulo Mendonça',

    documento:
        '12345678901',

    tipoDocumento:
        'cpf',

    dataNascimento:
        '1995-08-15',

    qualificacao:
        'Eletricista Predial',

    email:
        'paulo@email.com',

    telefone:
        '81999999999',

    cep:
        '50000000',

    endereco:
        'Rua das Flores',

    numero:
        '120',

    complemento:
        'Apto 101',

    foto:
        '/html/Img/Paulo_profissional.png'
};

// ======================================================
// API CLIENT
// ======================================================

class ApiClient {

    static async request(
        endpoint,
        options = {}
    ) {

        const token =
            localStorage.getItem(
                CONFIG.STORAGE_TOKEN_KEY
            );

        const headers = {

            ...options.headers
        };

        if (
            token &&
            !headers.Authorization
        ) {

            headers.Authorization =
                `Bearer ${token}`;
        }

        const response =
            await fetch(

                `${CONFIG.API_BASE_URL}${endpoint}`,

                {

                    ...options,

                    headers
                }
            );

        let data = {};

        try {

            data =
                await response.json();

        } catch {

            data = {};
        }

        if (!response.ok) {

            throw new Error(

                data.message ||

                'Erro na requisição.'
            );
        }

        return data;
    }
}

// ======================================================
// FACTORY METHOD
// ======================================================

class UsuarioFactory {

    static criar(dados = {}) {

        return {

            id:
                dados.id || null,

            tipoUsuario:
                dados.tipoUsuario ||
                dados.tipo_usuario ||
                'cliente',

            nome:
                dados.nome || '',

            nomeFormatado:
                dados.nome?.trim() || '',

            documento:
                dados.documento || '',

            tipoDocumento:
                dados.tipoDocumento ||
                dados.tipo_documento ||
                'cpf',

            dataNascimento:
                dados.dataNascimento ||
                dados.data_nascimento ||
                '',

            qualificacao:
                dados.qualificacao || '',

            email:
                dados.email || '',

            telefone:
                dados.telefone || '',

            cep:
                dados.cep || '',

            endereco:
                dados.endereco || '',

            numero:
                dados.numero || '',

            complemento:
                dados.complemento || '',

            foto:
                dados.foto ||
                dados.avatar ||
                '/html/Img/default-user.png'
        };
    }
}

// ======================================================
// SERVICE LAYER
// ======================================================

class UsuarioService {

    static async buscarUsuario() {

        try {

            const response =
                await ApiClient.request(

                    CONFIG.ENDPOINTS.usuario
                );

            return UsuarioFactory.criar(
                response
            );

        } catch (error) {

            console.warn(
                'API indisponível. Usando mock.'
            );

            return UsuarioFactory.criar(
                MOCK_USUARIO
            );
        }
    }

    static async atualizarUsuario(
        dados
    ) {

        return ApiClient.request(

            CONFIG.ENDPOINTS.usuario,

            {

                method: 'PUT',

                body: dados
            }
        );
    }

    static async atualizarFoto(
        arquivo
    ) {

        const formData =
            new FormData();

        formData.append(
            'foto',
            arquivo
        );

        return ApiClient.request(

            CONFIG.ENDPOINTS.uploadFoto,

            {

                method: 'POST',

                body: formData
            }
        );
    }
}

// ======================================================
// FACADE
// ======================================================

class MinhaContaFacade {

    constructor() {

        // ==========================================
        // HEADER
        // ==========================================

        this.menuToggle =
            document.getElementById(
                'menu-toggle'
            );

        this.menuDropdown =
            document.getElementById(
                'menu-dropdown'
            );

        this.btnLogout =
            document.getElementById(
                'btn-logout'
            );

        // ==========================================
        // PERFIL
        // ==========================================

        this.nomeUsuario =
            document.getElementById(
                'nome-usuario'
            );

        this.tipoUsuarioTexto =
            document.getElementById(
                'tipo-usuario'
            );

        this.fotoPerfil =
            document.getElementById(
                'fotoPerfil'
            );

        this.fotoUsuario =
            document.getElementById(
                'fotoUsuario'
            );

        this.avatarHeader =
            document.getElementById(
                'avatar'
            );

        this.tituloPagina =
            document.getElementById(
                'titulo-pagina'
            );

        // ==========================================
        // FORMULÁRIOS
        // ==========================================

        this.formCliente =
            document.getElementById(
                'formCliente'
            );

        this.formProfissional =
            document.getElementById(
                'formProfissional'
            );

        this.btnEditar =
            document.getElementById(
                'btn-editar'
            );

        this.btnSalvarCliente =
            document.getElementById(
                'btn-salvar-cliente'
            );

        this.btnSalvarProfissional =
            document.getElementById(
                'btn-salvar-profissional'
            );

        this.anexarDocumento =
            document.getElementById(
                'anexar-documento'
            );

        // ==========================================
        // ESTADO
        // ==========================================

        this.usuario = null;

        this.editando = false;
    }

    // ==================================================
    // INIT
    // ==================================================

    async iniciar() {

        await this.carregarUsuario();

        this.adicionarEventos();
    }

    // ==================================================
    // EVENTOS
    // ==================================================

    adicionarEventos() {

        // ==========================================
        // MENU
        // ==========================================

        if (
            this.menuToggle &&
            this.menuDropdown
        ) {

            this.menuToggle.addEventListener(

                'click',

                () => this.alternarDropdown()
            );

            document.addEventListener(

                'click',

                (event) =>
                    this.fecharDropdownFora(
                        event
                    )
            );

            document.addEventListener(

                'keydown',

                (event) =>
                    this.fecharDropdownESC(
                        event
                    )
            );
        }

        // ==========================================
        // EDITAR
        // ==========================================

        if (this.btnEditar) {

            this.btnEditar.addEventListener(

                'click',

                () => this.alternarEdicao()
            );
        }

        // ==========================================
        // FOTO
        // ==========================================

        if (this.fotoUsuario) {

            this.fotoUsuario.addEventListener(

                'change',

                (event) =>
                    this.alterarFoto(event)
            );
        }

        // ==========================================
        // FORM CLIENTE
        // ==========================================

        if (this.formCliente) {

            this.formCliente.addEventListener(

                'submit',

                (event) =>
                    this.salvarCliente(event)
            );
        }

        // ==========================================
        // FORM PROFISSIONAL
        // ==========================================

        if (this.formProfissional) {

            this.formProfissional.addEventListener(

                'submit',

                (event) =>
                    this.salvarProfissional(event)
            );
        }

        // ==========================================
        // LOGOUT
        // ==========================================

        if (this.btnLogout) {

            this.btnLogout.addEventListener(

                'click',

                () => this.logout()
            );
        }
    }

    // ==================================================
    // DROPDOWN
    // ==================================================

    alternarDropdown() {

        const aberto =
            this.menuToggle.getAttribute(
                'aria-expanded'
            ) === 'true';

        this.menuToggle.setAttribute(

            'aria-expanded',

            String(!aberto)
        );

        this.menuDropdown.hidden =
            aberto;
    }

    fecharDropdownFora(event) {

        const clicouDentro =
            event.target.closest(
                '.menu-container'
            );

        if (!clicouDentro) {

            this.fecharDropdown();
        }
    }

    fecharDropdownESC(event) {

        if (event.key === 'Escape') {

            this.fecharDropdown();

            this.menuToggle?.focus();
        }
    }

    fecharDropdown() {

        if (
            !this.menuDropdown ||
            !this.menuToggle
        ) return;

        this.menuDropdown.hidden =
            true;

        this.menuToggle.setAttribute(

            'aria-expanded',

            'false'
        );
    }

    // ==================================================
    // USUÁRIO
    // ==================================================

    async carregarUsuario() {

        try {

            this.usuario =
                await UsuarioService
                    .buscarUsuario();

            this.renderizarUsuario();

        } catch (error) {

            console.error(error);

            this.mostrarMensagemGlobal(
                'Erro ao carregar usuário.'
            );
        }
    }

    // ==================================================
    // RENDER
    // ==================================================

    renderizarUsuario() {

        if (!this.usuario) return;

        const ehCliente =
            this.usuario.tipoUsuario ===
            'cliente';

        // ==========================================
        // PERFIL
        // ==========================================

        if (this.nomeUsuario) {

            this.nomeUsuario.textContent =
                this.usuario.nomeFormatado;
        }

        if (this.tipoUsuarioTexto) {

            this.tipoUsuarioTexto.textContent =
                ehCliente
                    ? 'Perfil de Cliente'
                    : 'Perfil Profissional';
        }

        if (this.fotoPerfil) {

            this.fotoPerfil.src =
                this.usuario.foto;
        }

        if (this.avatarHeader) {

            this.avatarHeader.src =
                this.usuario.foto;
        }

        // ==========================================
        // TÍTULO
        // ==========================================

        if (this.tituloPagina) {

            this.tituloPagina.textContent =
                ehCliente
                    ? 'Minha Conta Cliente'
                    : 'Minha Conta Profissional';
        }

        // ==========================================
        // FORMULÁRIOS
        // ==========================================

        ehCliente
            ? this.renderizarCliente()
            : this.renderizarProfissional();
    }

    // ==================================================
    // CLIENTE
    // ==================================================

    renderizarCliente() {

        if (this.formCliente) {

            this.formCliente.hidden =
                false;
        }

        if (this.formProfissional) {

            this.formProfissional.hidden =
                true;
        }

        // ==========================================
        // BOTÕES
        // ==========================================

        if (this.btnSalvarCliente) {

            this.btnSalvarCliente.hidden =
                !this.editando;
        }

        if (this.btnSalvarProfissional) {

            this.btnSalvarProfissional.hidden =
                true;
        }

        if (this.anexarDocumento) {

            this.anexarDocumento.hidden =
                true;
        }

        // ==========================================
        // INPUTS
        // ==========================================

        document.getElementById(
            'nomeCliente'
        ).value =
            this.usuario.nome;

        document.getElementById(
            'documentoCliente'
        ).value =
            this.aplicarMascaraDocumento(
                this.usuario.documento,
                this.usuario.tipoDocumento
            );

        document.getElementById(
            'dataCliente'
        ).value =
            this.usuario.dataNascimento;

        document.getElementById(
            'emailCliente'
        ).value =
            this.usuario.email;

        document.getElementById(
            'telefoneCliente'
        ).value =
            this.aplicarMascaraTelefone(
                this.usuario.telefone
            );

        document.getElementById(
            'cepCliente'
        ).value =
            this.aplicarMascaraCEP(
                this.usuario.cep
            );

        document.getElementById(
            'enderecoCliente'
        ).value =
            this.usuario.endereco;

        document.getElementById(
            'numeroCliente'
        ).value =
            this.usuario.numero;

        document.getElementById(
            'complementoCliente'
        ).value =
            this.usuario.complemento;
    }

    // ==================================================
    // PROFISSIONAL
    // ==================================================

    renderizarProfissional() {

        if (this.formProfissional) {

            this.formProfissional.hidden =
                false;
        }

        if (this.formCliente) {

            this.formCliente.hidden =
                true;
        }

        // ==========================================
        // BOTÕES
        // ==========================================

        if (this.btnSalvarProfissional) {

            this.btnSalvarProfissional.hidden =
                !this.editando;
        }

        if (this.btnSalvarCliente) {

            this.btnSalvarCliente.hidden =
                true;
        }

        if (this.anexarDocumento) {

            this.anexarDocumento.hidden =
                !this.editando;
        }

        // ==========================================
        // INPUTS
        // ==========================================

        document.getElementById(
            'razaoSocial'
        ).value =
            this.usuario.nome;

        document.getElementById(
            'documentoProfissional'
        ).value =
            this.aplicarMascaraDocumento(
                this.usuario.documento,
                this.usuario.tipoDocumento
            );

        document.getElementById(
            'dataProfissional'
        ).value =
            this.usuario.dataNascimento;

        document.getElementById(
            'qualificacaoProfissional'
        ).value =
            this.usuario.qualificacao;

        document.getElementById(
            'emailProfissional'
        ).value =
            this.usuario.email;

        document.getElementById(
            'telefoneProfissional'
        ).value =
            this.aplicarMascaraTelefone(
                this.usuario.telefone
            );

        document.getElementById(
            'cepProfissional'
        ).value =
            this.aplicarMascaraCEP(
                this.usuario.cep
            );

        document.getElementById(
            'enderecoProfissional'
        ).value =
            this.usuario.endereco;

        document.getElementById(
            'numeroProfissional'
        ).value =
            this.usuario.numero;

        document.getElementById(
            'complementoProfissional'
        ).value =
            this.usuario.complemento;
    }

    // ==================================================
    // EDIÇÃO
    // ==================================================

    alternarEdicao() {

        this.editando =
            !this.editando;

        const formularioAtivo =
            this.usuario.tipoUsuario ===
            'cliente'
                ? this.formCliente
                : this.formProfissional;

        const campos =
            formularioAtivo.querySelectorAll(
                'input, select'
            );

        campos.forEach((campo) => {

            if (
                campo.type !== 'hidden' &&
                campo.type !== 'radio'
            ) {

                campo.disabled =
                    !this.editando;
            }
        });

        this.btnEditar.textContent =
            this.editando
                ? 'Cancelar edição'
                : 'Alterar dados';

        // ==========================================
        // RE-RENDER BOTÕES
        // ==========================================

        this.usuario.tipoUsuario ===
        'cliente'

            ? this.renderizarCliente()

            : this.renderizarProfissional();
    }

    // ==================================================
    // FOTO
    // ==================================================

    async alterarFoto(event) {

        const arquivo =
            event.target.files?.[0];

        if (!arquivo) return;

        if (
            !arquivo.type.startsWith(
                'image/'
            )
        ) {

            this.mostrarMensagemGlobal(
                'Selecione uma imagem válida.'
            );

            return;
        }

        try {

            await UsuarioService
                .atualizarFoto(
                    arquivo
                );

            const reader =
                new FileReader();

            reader.onload = (e) => {

                if (this.fotoPerfil) {

                    this.fotoPerfil.src =
                        e.target.result;
                }

                if (this.avatarHeader) {

                    this.avatarHeader.src =
                        e.target.result;
                }
            };

            reader.readAsDataURL(
                arquivo
            );

            this.mostrarMensagemGlobal(
                'Foto atualizada.'
            );

        } catch (error) {

            console.error(error);

            this.mostrarMensagemGlobal(
                'Erro ao atualizar foto.'
            );
        }
    }

    // ==================================================
    // SALVAR CLIENTE
    // ==================================================

    async salvarCliente(event) {

        event.preventDefault();

        try {

            const dados =
                new FormData(
                    this.formCliente
                );

            await UsuarioService
                .atualizarUsuario(
                    dados
                );

            this.finalizarEdicao(

                this.formCliente,

                'mensagemCliente'
            );

        } catch (error) {

            console.error(error);

            this.mostrarMensagem(

                'mensagemCliente',

                'Erro ao atualizar.'
            );
        }
    }

    // ==================================================
    // SALVAR PROFISSIONAL
    // ==================================================

    async salvarProfissional(event) {

        event.preventDefault();

        try {

            const dados =
                new FormData(
                    this.formProfissional
                );

            await UsuarioService
                .atualizarUsuario(
                    dados
                );

            this.finalizarEdicao(

                this.formProfissional,

                'mensagemProfissional'
            );

        } catch (error) {

            console.error(error);

            this.mostrarMensagem(

                'mensagemProfissional',

                'Erro ao atualizar.'
            );
        }
    }

    // ==================================================
    // FINALIZAR
    // ==================================================

    finalizarEdicao(
        formulario,
        mensagemId
    ) {

        const campos =
            formulario.querySelectorAll(
                'input, select'
            );

        campos.forEach((campo) => {

            if (
                campo.type !== 'hidden' &&
                campo.type !== 'radio'
            ) {

                campo.disabled =
                    true;
            }
        });

        this.editando =
            false;

        this.btnEditar.textContent =
            'Alterar dados';

        this.usuario.tipoUsuario ===
        'cliente'

            ? this.renderizarCliente()

            : this.renderizarProfissional();

        this.mostrarMensagem(

            mensagemId,

            'Dados atualizados com sucesso!'
        );
    }

    // ==================================================
    // MENSAGENS
    // ==================================================

    mostrarMensagem(
        id,
        texto
    ) {

        const elemento =
            document.getElementById(
                id
            );

        if (!elemento) return;

        elemento.textContent =
            texto;

        setTimeout(() => {

            elemento.textContent =
                '';

        }, CONFIG.TEMPO_MENSAGEM);
    }

    mostrarMensagemGlobal(
        texto
    ) {

        console.log(texto);
    }

    // ==================================================
    // LOGOUT
    // ==================================================

    logout() {

        localStorage.removeItem(
            CONFIG.STORAGE_TOKEN_KEY
        );

        sessionStorage.removeItem(
            CONFIG.STORAGE_TOKEN_KEY
        );

        window.location.href =
            '/html/login.html';
    }

    // ==================================================
    // MÁSCARAS
    // ==================================================

    aplicarMascaraDocumento(
        valor,
        tipo
    ) {

        const numeros =
            valor.replace(
                /\D/g,
                ''
            );

        if (tipo === 'cpf') {

            return numeros.replace(

                /(\d{3})(\d{3})(\d{3})(\d{2})/,

                '$1.$2.$3-$4'
            );
        }

        return numeros.replace(

            /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,

            '$1.$2.$3/$4-$5'
        );
    }

    aplicarMascaraTelefone(
        telefone
    ) {

        const numeros =
            telefone.replace(
                /\D/g,
                ''
            );

        if (
            numeros.length < 11
        ) {

            return telefone;
        }

        return numeros.replace(

            /(\d{2})(\d{5})(\d{4})/,

            '($1) $2-$3'
        );
    }

    aplicarMascaraCEP(cep) {

        const numeros =
            cep.replace(
                /\D/g,
                ''
            );

        if (
            numeros.length < 8
        ) {

            return cep;
        }

        return numeros.replace(

            /(\d{5})(\d{3})/,

            '$1-$2'
        );
    }
}

// ======================================================
// INIT
// ======================================================

window.addEventListener(

    'DOMContentLoaded',

    async () => {

        const app =
            new MinhaContaFacade();

        await app.iniciar();
    }
);