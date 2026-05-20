'use strict';

document.addEventListener('DOMContentLoaded', () => {

    /*
    ==================================================
    CONFIG API
    ==================================================
    */

    const API_CONFIG = {

        baseURL:
            'http://127.0.0.1:8000/api',

        endpoints: {

            login:
                '/auth/login/'
        }
    };

    /*
    ==================================================
    ELEMENTOS
    ==================================================
    */

    const elements = {

        form:
            document.getElementById(
                'form-login'
            ),

        emailInput:
            document.getElementById(
                'email'
            ),

        senhaInput:
            document.getElementById(
                'senha'
            ),

        btnLogin:
            document.getElementById(
                'btn-login'
            ),

        btnText:
            document.querySelector(
                '.btn-text'
            ),

        mensagemFeedback:
            document.getElementById(
                'mensagem-feedback'
            ),

        togglePassword:
            document.getElementById(
                'toggle-password'
            )
    };

    /*
    ==================================================
    CONFIGURAÇÕES
    ==================================================
    */

    const MIN_PASSWORD_LENGTH = 6;

    /*
    ==================================================
    ESTADO DA APLICAÇÃO
    ==================================================
    */

    const state = {

        loading: false
    };

    /*
    ==================================================
    MOCK FALLBACK
    ==================================================
    */

    const MOCK_USER = {

        email:
            'teste@manuteobras.com',

        senha:
            '123456',

        token:
            'fake-jwt-token',

        usuario: {

            nome:
                'Usuário MVP'
        }
    };

    /*
    ==================================================
    API CLIENT
    ==================================================
    */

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

                            'Content-Type':
                                'application/json',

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

    /*
    ==================================================
    SERVICE LAYER
    ==================================================
    */

    class AuthService {

        static async login(
            payload
        ) {

            try {

                return await ApiClient.request(

                    API_CONFIG.endpoints.login,

                    {

                        method: 'POST',

                        body:
                            JSON.stringify(
                                payload
                            )
                    }
                );

            } catch (error) {

                console.warn(
                    'API indisponível. Usando mock.'
                );

                return AuthService.mockLogin(
                    payload
                );
            }
        }

        static async mockLogin(
            payload
        ) {

            return new Promise(

                (resolve, reject) => {

                    setTimeout(() => {

                        const usuarioValido =

                            payload.email ===
                            MOCK_USER.email;

                        const senhaValida =

                            payload.senha ===
                            MOCK_USER.senha;

                        if (
                            usuarioValido &&
                            senhaValida
                        ) {

                            resolve({

                                token:
                                    MOCK_USER.token,

                                usuario:
                                    MOCK_USER.usuario
                            });

                        } else {

                            reject(
                                new Error(
                                    'E-mail ou senha inválidos.'
                                )
                            );
                        }

                    }, 1200);
                }
            );
        }
    }

    /*
    ==================================================
    FACTORY METHOD
    ==================================================
    */

    class FeedbackFactory {

        static create(
            type,
            message
        ) {

            return {

                type,

                message
            };
        }
    }

    /*
    ==================================================
    STRATEGY
    ==================================================
    */

    const validationStrategies = {

        email(value) {

            const regex =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            return regex.test(
                value.trim()
            );
        },

        senha(value) {

            return (
                value.trim().length >=
                MIN_PASSWORD_LENGTH
            );
        }
    };

    /*
    ==================================================
    FACADE UI
    ==================================================
    */

    const UI = {

        limparEstadoInput(
            input
        ) {

            input.classList.remove(

                'success',

                'warning',

                'error'
            );

            input.removeAttribute(
                'aria-invalid'
            );
        },

        aplicarEstadoInput(
            input,
            status
        ) {

            this.limparEstadoInput(
                input
            );

            if (status) {

                input.classList.add(
                    status
                );
            }

            if (status === 'error') {

                input.setAttribute(

                    'aria-invalid',

                    'true'
                );
            }
        },

        mostrarMensagem(
            feedback
        ) {

            elements
                .mensagemFeedback
                .textContent =

                feedback.message;

            elements
                .mensagemFeedback
                .className =

                'mensagem-feedback';

            if (feedback.type) {

                elements
                    .mensagemFeedback
                    .classList.add(
                        feedback.type
                    );
            }
        },

        limparMensagem() {

            elements
                .mensagemFeedback
                .textContent = '';

            elements
                .mensagemFeedback
                .className =

                'mensagem-feedback';
        },

        alterarEstadoBotao(
            loading
        ) {

            state.loading =
                loading;

            elements.btnLogin.disabled =
                loading;

            elements.btnLogin.setAttribute(

                'aria-busy',

                String(loading)
            );

            elements.btnText.textContent =

                loading

                    ? 'Entrando...'

                    : 'Entrar';
        }
    };

    /*
    ==================================================
    OBSERVER
    ==================================================
    */

    function observarInput(
        input,
        strategy,
        minLength = null
    ) {

        input.addEventListener(

            'input',

            () => {

                UI.limparEstadoInput(
                    input
                );

                const valor =
                    input.value.trim();

                const valido =

                    minLength

                        ? valor.length >=
                          minLength

                        : strategy(valor);

                if (
                    valor &&
                    valido
                ) {

                    UI.aplicarEstadoInput(

                        input,

                        'success'
                    );
                }
            }
        );
    }

    /*
    ==================================================
    VALIDAÇÃO
    ==================================================
    */

    function validarFormulario() {

        let formularioValido =
            true;

        UI.limparMensagem();

        /*
        ==========================================
        EMAIL
        ==========================================
        */

        const email =
            elements.emailInput
                .value
                .trim();

        if (!email) {

            UI.aplicarEstadoInput(

                elements.emailInput,

                'error'
            );

            UI.mostrarMensagem(

                FeedbackFactory.create(

                    'error',

                    'Digite seu e-mail.'
                )
            );

            formularioValido =
                false;

        } else if (

            !validationStrategies
                .email(email)

        ) {

            UI.aplicarEstadoInput(

                elements.emailInput,

                'warning'
            );

            UI.mostrarMensagem(

                FeedbackFactory.create(

                    'warning',

                    'Digite um e-mail válido.'
                )
            );

            formularioValido =
                false;

        } else {

            UI.aplicarEstadoInput(

                elements.emailInput,

                'success'
            );
        }

        /*
        ==========================================
        SENHA
        ==========================================
        */

        const senha =
            elements.senhaInput
                .value
                .trim();

        if (!senha) {

            UI.aplicarEstadoInput(

                elements.senhaInput,

                'error'
            );

            UI.mostrarMensagem(

                FeedbackFactory.create(

                    'error',

                    'Digite sua senha.'
                )
            );

            formularioValido =
                false;

        } else if (

            !validationStrategies
                .senha(senha)

        ) {

            UI.aplicarEstadoInput(

                elements.senhaInput,

                'warning'
            );

            UI.mostrarMensagem(

                FeedbackFactory.create(

                    'warning',

                    'A senha deve ter no mínimo 6 caracteres.'
                )
            );

            formularioValido =
                false;

        } else {

            UI.aplicarEstadoInput(

                elements.senhaInput,

                'success'
            );
        }

        return formularioValido;
    }

    /*
    ==================================================
    OBSERVERS DOS INPUTS
    ==================================================
    */

    observarInput(

        elements.emailInput,

        validationStrategies.email
    );

    observarInput(

        elements.senhaInput,

        validationStrategies.senha,

        MIN_PASSWORD_LENGTH
    );

    /*
    ==================================================
    MOSTRAR / OCULTAR SENHA
    ==================================================
    */

    elements.togglePassword
        .addEventListener(

            'click',

            (event) => {

                event.preventDefault();

                const senhaEstaVisivel =

                    elements
                        .senhaInput
                        .type ===
                    'text';

                if (
                    senhaEstaVisivel
                ) {

                    elements
                        .senhaInput
                        .type =
                        'password';

                    elements
                        .togglePassword
                        .innerText =
                        'Mostrar';

                    elements
                        .togglePassword
                        .setAttribute(

                            'aria-label',

                            'Mostrar senha'
                        );

                    elements
                        .togglePassword
                        .setAttribute(

                            'aria-pressed',

                            'false'
                        );

                } else {

                    elements
                        .senhaInput
                        .type =
                        'text';

                    elements
                        .togglePassword
                        .innerText =
                        'Ocultar';

                    elements
                        .togglePassword
                        .setAttribute(

                            'aria-label',

                            'Ocultar senha'
                        );

                    elements
                        .togglePassword
                        .setAttribute(

                            'aria-pressed',

                            'true'
                        );
                }
            }
        );

    /*
    ==================================================
    CONTROLLER LOGIN
    ==================================================
    */

    class LoginController {

        static async submit(
            event
        ) {

            event.preventDefault();

            if (
                state.loading
            ) {
                return;
            }

            const formularioValido =
                validarFormulario();

            if (
                !formularioValido
            ) {
                return;
            }

            UI.alterarEstadoBotao(
                true
            );

            /*
            ==========================================
            PAYLOAD
            ==========================================
            */

            const payload = {

                email:
                    elements.emailInput
                        .value
                        .trim(),

                senha:
                    elements.senhaInput
                        .value
                        .trim()
            };

            try {

                const response =

                    await AuthService
                        .login(
                            payload
                        );

                /*
                ======================================
                TOKEN
                ======================================
                */

                if (
                    response.token
                ) {

                    localStorage.setItem(

                        'token',

                        response.token
                    );
                }

                /*
                ======================================
                SUCCESS
                ======================================
                */

                UI.mostrarMensagem(

                    FeedbackFactory.create(

                        'success',

                        'Login realizado com sucesso.'
                    )
                );

                /*
                ======================================
                REDIRECT
                ======================================
                */

                setTimeout(() => {

                    window.location.href =

                        '/html/home.html';

                }, 1200);

            } catch (error) {

                UI.mostrarMensagem(

                    FeedbackFactory.create(

                        'error',

                        error.message ||

                        'Não foi possível realizar o login.'
                    )
                );

                UI.aplicarEstadoInput(

                    elements.emailInput,

                    'error'
                );

                UI.aplicarEstadoInput(

                    elements.senhaInput,

                    'error'
                );

            } finally {

                UI.alterarEstadoBotao(
                    false
                );
            }
        }
    }

    /*
    ==================================================
    INIT
    ==================================================
    */

    elements.form.addEventListener(

        'submit',

        LoginController.submit
    );

});