'use strict';

/* =====================================================
   MANUT&OBRAS - CADASTRO
   API READY
   Facade + Factory Method + Strategy + Observer
===================================================== */


/* =====================================================
   CONFIG API
===================================================== */

const API_CONFIG = {

    baseURL:
        'http://127.0.0.1:8000/api',

    endpoints: {

        cadastroCliente:
            '/auth/cadastro/cliente/',

        cadastroProfissional:
            '/auth/cadastro/profissional/'
    }
};


/* =====================================================
   URL PARAMS
===================================================== */

const parametrosURL =
    new URLSearchParams(
        window.location.search
    );

const tipoUsuario =
    parametrosURL.get("tipo");


/* =====================================================
   MOCK FALLBACK
===================================================== */

const MOCK_RESPONSE = {

    success: true,

    token:
        'fake-jwt-token',

    usuario: {

        nome:
            'Usuário MVP'
    }
};


/* =====================================================
   API CLIENT
===================================================== */

class ApiClient {

    static async request(
        endpoint,
        options = {}
    ) {

        const response =
            await fetch(

                `${API_CONFIG.baseURL}${endpoint}`,

                {

                    headers: {

                        ...options.headers
                    },

                    ...options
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


/* =====================================================
   SERVICE LAYER
===================================================== */

class CadastroService {

    static async cadastrarCliente(
        payload
    ) {

        try {

            return await ApiClient.request(

                API_CONFIG.endpoints
                    .cadastroCliente,

                {

                    method: 'POST',

                    body: payload
                }
            );

        } catch (error) {

            console.warn(
                'API indisponível. Usando mock.'
            );

            return CadastroService
                .mockCadastro();
        }
    }

    static async cadastrarProfissional(
        payload
    ) {

        try {

            return await ApiClient.request(

                API_CONFIG.endpoints
                    .cadastroProfissional,

                {

                    method: 'POST',

                    body: payload
                }
            );

        } catch (error) {

            console.warn(
                'API indisponível. Usando mock.'
            );

            return CadastroService
                .mockCadastro();
        }
    }

    static async mockCadastro() {

        return new Promise(
            (resolve) => {

                setTimeout(() => {

                    resolve(
                        MOCK_RESPONSE
                    );

                }, 1200);
            }
        );
    }
}


/* =====================================================
   FACTORY METHOD
===================================================== */

class UsuarioFactory {

    static criarUsuario(tipo) {

        if (tipo === "profissional") {

            return {

                titulo:
                    "Cadastro de Profissional",

                subtitulo:
                    "Preencha os dados para oferecer serviços.",

                formulario:
                    "formProfissional"
            };
        }

        return {

            titulo:
                "Cadastro de Cliente",

            subtitulo:
                "Preencha seus dados.",

            formulario:
                "formCliente"
        };
    }
}


/* =====================================================
   STRATEGY
===================================================== */

const validationStrategies = {

    senha(valor) {

        /*
        =============================================
        REGRA:
        - mínimo 6 caracteres
        - letras
        - números
        =============================================
        */

        const regex =
            /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;

        return regex.test(
            valor.trim()
        );
    }
};


/* =====================================================
   FACADE
===================================================== */

class CadastroFacade {

    constructor(usuario) {

        this.usuario =
            usuario;

        this.tituloCadastro =
            document.getElementById(
                "tituloCadastro"
            );

        this.subtituloCadastro =
            document.getElementById(
                "subtituloCadastro"
            );

        this.formCliente =
            document.getElementById(
                "formCliente"
            );

        this.formProfissional =
            document.getElementById(
                "formProfissional"
            );
    }


    /* =================================================
       INICIAR
    ================================================= */

    iniciar() {

        this.esconderFormularios();

        this.mostrarFormulario();

        this.configurarTitulos();

        this.configurarEventos();

        this.configurarDocumento();

        this.configurarToggleSenha();
    }


    /* =================================================
       ESCONDER FORMULÁRIOS
    ================================================= */

    esconderFormularios() {

        if (this.formCliente) {

            this.formCliente.hidden =
                true;
        }

        if (this.formProfissional) {

            this.formProfissional.hidden =
                true;
        }
    }


    /* =================================================
       MOSTRAR FORMULÁRIO
    ================================================= */

    mostrarFormulario() {

        const formulario =
            document.getElementById(
                this.usuario.formulario
            );

        if (formulario) {

            formulario.hidden =
                false;
        }
    }


    /* =================================================
       TÍTULOS
    ================================================= */

    configurarTitulos() {

        if (this.tituloCadastro) {

            this.tituloCadastro.textContent =
                this.usuario.titulo;
        }

        if (this.subtituloCadastro) {

            this.subtituloCadastro.textContent =
                this.usuario.subtitulo;
        }
    }


    /* =================================================
       EVENTOS
    ================================================= */

    configurarEventos() {

        /* =============================================
           CLIENTE
        ============================================= */

        if (this.formCliente) {

            this.formCliente.addEventListener(

                "submit",

                async (event) => {

                    event.preventDefault();

                    if (
                        !this.validarSenhaCliente()
                    ) {

                        return;
                    }

                    const mensagem =
                        document.getElementById(
                            "mensagemCliente"
                        );

                    try {

                        const payload =
                            new FormData(
                                this.formCliente
                            );

                        await CadastroService
                            .cadastrarCliente(
                                payload
                            );

                        mensagem.textContent =
                            "Cadastro realizado com sucesso.";

                        mensagem.style.color =
                            "#16a34a";

                        setTimeout(() => {

                            window.location.href =
                                '/html/login.html';

                        }, 1200);

                    } catch (error) {

                        mensagem.textContent =
                            error.message ||
                            "Erro ao realizar cadastro.";

                        mensagem.style.color =
                            "#d62828";
                    }
                }
            );
        }


        /* =============================================
           PROFISSIONAL
        ============================================= */

        if (this.formProfissional) {

            this.formProfissional.addEventListener(

                "submit",

                async (event) => {

                    event.preventDefault();

                    if (
                        !this.validarSenhaProfissional()
                    ) {

                        return;
                    }

                    const mensagem =
                        document.getElementById(
                            "mensagemProfissional"
                        );

                    try {

                        const payload =
                            new FormData(
                                this.formProfissional
                            );

                        await CadastroService
                            .cadastrarProfissional(
                                payload
                            );

                        mensagem.textContent =
                            "Cadastro realizado com sucesso.";

                        mensagem.style.color =
                            "#16a34a";

                        setTimeout(() => {

                            window.location.href =
                                '/html/login.html';

                        }, 1200);

                    } catch (error) {

                        mensagem.textContent =
                            error.message ||
                            "Erro ao realizar cadastro.";

                        mensagem.style.color =
                            "#d62828";
                    }
                }
            );
        }
    }


    /* =================================================
       VALIDAR SENHA CLIENTE
    ================================================= */

    validarSenhaCliente() {

        const senha =
            document.getElementById(
                "senhaCliente"
            );

        const confirmarSenha =
            document.getElementById(
                "confirmarSenhaCliente"
            );

        const mensagem =
            document.getElementById(
                "mensagemCliente"
            );

        if (
            !validationStrategies.senha(
                senha.value
            )
        ) {

            mensagem.textContent =
                "A senha deve conter no mínimo 6 caracteres, letras e números.";

            mensagem.style.color =
                "#d62828";

            return false;
        }

        if (
            senha.value !==
            confirmarSenha.value
        ) {

            mensagem.textContent =
                "As senhas não coincidem.";

            mensagem.style.color =
                "#d62828";

            return false;
        }

        mensagem.textContent =
            "";

        return true;
    }


    /* =================================================
       VALIDAR SENHA PROFISSIONAL
    ================================================= */

    validarSenhaProfissional() {

        const senha =
            document.getElementById(
                "senhaProfissional"
            );

        const confirmarSenha =
            document.getElementById(
                "confirmarSenhaProfissional"
            );

        const mensagem =
            document.getElementById(
                "mensagemProfissional"
            );

        if (
            !validationStrategies.senha(
                senha.value
            )
        ) {

            mensagem.textContent =
                "A senha deve conter no mínimo 6 caracteres, letras e números.";

            mensagem.style.color =
                "#d62828";

            return false;
        }

        if (
            senha.value !==
            confirmarSenha.value
        ) {

            mensagem.textContent =
                "As senhas não coincidem.";

            mensagem.style.color =
                "#d62828";

            return false;
        }

        mensagem.textContent =
            "";

        return true;
    }


    /* =================================================
       OBSERVER - MOSTRAR / OCULTAR SENHA
    ================================================= */

    configurarToggleSenha() {

        const botoesToggle =
            document.querySelectorAll(
                ".toggle-password"
            );

        botoesToggle.forEach((botao) => {

            botao.addEventListener(

                "click",

                () => {

                    const inputId =
                        botao.dataset.target;

                    const input =
                        document.getElementById(
                            inputId
                        );

                    if (!input) {
                        return;
                    }

                    const senhaVisivel =
                        input.type === "text";

                    input.type =
                        senhaVisivel
                            ? "password"
                            : "text";

                    botao.textContent =
                        senhaVisivel
                            ? "Mostrar"
                            : "Ocultar";

                    botao.setAttribute(

                        "aria-label",

                        senhaVisivel
                            ? "Mostrar senha"
                            : "Ocultar senha"
                    );

                    botao.setAttribute(

                        "aria-pressed",

                        String(
                            !senhaVisivel
                        )
                    );
                }
            );
        });
    }


    /* =================================================
       CPF / CNPJ
    ================================================= */

    configurarDocumento() {

        /*
        =============================================
        CLIENTE
        =============================================
        */

        const radioCpfCliente =
            document.getElementById(
                "radioCpfCliente"
            );

        const radioCnpjCliente =
            document.getElementById(
                "radioCnpjCliente"
            );

        const documentoCliente =
            document.getElementById(
                "documentoCliente"
            );

        const dataCliente =
            document.getElementById(
                "dataCliente"
            );

        if (
            radioCpfCliente &&
            radioCnpjCliente &&
            documentoCliente &&
            dataCliente
        ) {

            const atualizarCliente =
                () => {

                    documentoCliente.value =
                        "";

                    if (
                        radioCpfCliente.checked
                    ) {

                        documentoCliente.placeholder =
                            "000.000.000-00";

                        dataCliente.disabled =
                            false;
                    }

                    if (
                        radioCnpjCliente.checked
                    ) {

                        documentoCliente.placeholder =
                            "00.000.000/0000-00";

                        dataCliente.value =
                            "";

                        dataCliente.disabled =
                            true;
                    }
                };

            radioCpfCliente.addEventListener(

                "change",

                atualizarCliente
            );

            radioCnpjCliente.addEventListener(

                "change",

                atualizarCliente
            );

            atualizarCliente();
        }


        /*
        =============================================
        PROFISSIONAL
        =============================================
        */

        const radioCpfProfissional =
            document.getElementById(
                "radioCpfProfissional"
            );

        const radioCnpjProfissional =
            document.getElementById(
                "radioCnpjProfissional"
            );

        const documentoProfissional =
            document.getElementById(
                "documentoProfissional"
            );

        const dataProfissional =
            document.getElementById(
                "dataProfissional"
            );

        if (
            radioCpfProfissional &&
            radioCnpjProfissional &&
            documentoProfissional &&
            dataProfissional
        ) {

            const atualizarProfissional =
                () => {

                    documentoProfissional.value =
                        "";

                    if (
                        radioCpfProfissional.checked
                    ) {

                        documentoProfissional.placeholder =
                            "000.000.000-00";

                        dataProfissional.disabled =
                            false;
                    }

                    if (
                        radioCnpjProfissional.checked
                    ) {

                        documentoProfissional.placeholder =
                            "00.000.000/0000-00";

                        dataProfissional.value =
                            "";

                        dataProfissional.disabled =
                            true;
                    }
                };

            radioCpfProfissional.addEventListener(

                "change",

                atualizarProfissional
            );

            radioCnpjProfissional.addEventListener(

                "change",

                atualizarProfissional
            );

            atualizarProfissional();
        }
    }
}


/* =====================================================
   FACTORY
===================================================== */

const usuario =
    UsuarioFactory.criarUsuario(
        tipoUsuario
    );


/* =====================================================
   FACADE
===================================================== */

const cadastro =
    new CadastroFacade(
        usuario
    );


/* =====================================================
   EXECUÇÃO
===================================================== */

cadastro.iniciar();