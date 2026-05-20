'use strict';

/* =========================================================
   CONFIG API
========================================================= */

const API_CONFIG = {

    baseURL:
        'http://127.0.0.1:8000/api',

    endpoints: {

        especialistas:
            '/especialistas/'
    }
};

/* =========================================================
   DOM
========================================================= */

const DOM = {

    body:
        document.body,

    menuToggle:
        document.querySelector('#menu-toggle'),

    menuDropdown:
        document.querySelector('#menu-dropdown'),

    filtersModal:
        document.querySelector('#filters-modal'),

    filtersForm:
        document.querySelector('#filters-form'),

    especialistasContainer:
        document.querySelector('#especialistas-container'),

    cardTemplate:
        document.querySelector('#especialista-template'),

    resultsCount:
        document.querySelector('#results-count'),

    searchForm:
        document.querySelector('#form-busca'),

    searchInput:
        document.querySelector('#buscaEspecialista'),

    loadingState:
        document.querySelector('#loading-state'),

    emptyState:
        document.querySelector('#empty-state'),

    errorState:
        document.querySelector('#error-state'),

    applyFiltersButton:
        document.querySelector(
            '[data-action="aplicar-filtros"]'
        ),

    clearFiltersButton:
        document.querySelector('.btn-secondary')
};

/* =========================================================
   UTILITIES
========================================================= */

const Utils = {

    debounce(callback, delay = 300) {

        let timeout;

        return (...args) => {

            clearTimeout(timeout);

            timeout = setTimeout(() => {

                callback(...args);

            }, delay);
        };
    },

    normalize(text = '') {

        return text
            .toLowerCase()
            .trim();
    },

    createStars(rating) {

        const max = 5;

        return '⭐'.repeat(rating) +
            '☆'.repeat(max - rating);
    }
};

/* =========================================================
   STATE
========================================================= */

const AppState = {

    especialistas: [],

    filtros: {

        busca: '',

        categorias: [],

        avaliacao: null
    }
};

/* =========================================================
   API CLIENT
========================================================= */

class ApiClient {

    static async request(endpoint, options = {}) {

        const url =
            `${API_CONFIG.baseURL}${endpoint}`;

        const response =
            await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

        if (!response.ok) {

            throw new Error(
                `Erro HTTP: ${response.status}`
            );
        }

        return response.json();
    }
}

/* =========================================================
   ADAPTER
========================================================= */

class EspecialistaAdapter {

    static adapt(data) {

        return {

            id:
                data.id,

            nome:
                data.nome ||
                data.full_name ||
                '',

            profissao:
                data.profissao ||
                data.profession ||
                '',

            cidade:
                data.cidade ||
                data.city ||
                '',

            categoria:
                data.categoria ||
                data.category ||
                '',

            avaliacao:
                data.avaliacao ||
                data.rating ||
                0,

            foto:
                data.foto ||
                data.photo ||
                '/html/Img/default-user.png',

            perfil:
                `/html/Perfil_Profissional.html?id=${data.id}`
        };
    }
}

/* =========================================================
   SERVICE
========================================================= */

class EspecialistasService {

    static async getEspecialistas(filters = {}) {

        const params =
            new URLSearchParams();

        if (filters.busca) {

            params.append(
                'busca',
                filters.busca
            );
        }

        if (filters.avaliacao) {

            params.append(
                'avaliacao',
                filters.avaliacao
            );
        }

        filters.categorias?.forEach((categoria) => {

            params.append(
                'categoria',
                categoria
            );
        });

        const queryString =
            params.toString();

        const endpoint =
            queryString
                ? `${API_CONFIG.endpoints.especialistas}?${queryString}`
                : API_CONFIG.endpoints.especialistas;

        const response =
            await ApiClient.request(endpoint);

        return response.map((especialista) =>
            EspecialistaAdapter.adapt(especialista)
        );
    }
}

/* =========================================================
   FACTORY METHOD
========================================================= */

class EspecialistaFactory {

    static create(especialista) {

        const template =
            DOM.cardTemplate.content.cloneNode(true);

        const article =
            template.querySelector('.card');

        const link =
            template.querySelector('.card-link');

        const image =
            template.querySelector('.card-img img');

        const title =
            template.querySelector('.card-title');

        const profession =
            template.querySelector('.card-profession');

        const stars =
            template.querySelector('.stars');

        const location =
            template.querySelector('.card-location span');

        /* ATTRIBUTES */

        article.dataset.especialistaId =
            especialista.id;

        article.dataset.category =
            especialista.categoria;

        article.dataset.location =
            especialista.cidade;

        /* CONTENT */

        link.href =
            especialista.perfil;

        link.setAttribute(
            'aria-label',
            `Ver perfil de ${especialista.nome}`
        );

        image.src =
            especialista.foto;

        image.alt =
            `Foto do especialista ${especialista.nome}`;

        title.textContent =
            especialista.nome;

        profession.textContent =
            especialista.profissao;

        stars.textContent =
            Utils.createStars(
                especialista.avaliacao
            );

        location.textContent =
            especialista.cidade;

        return template;
    }
}

/* =========================================================
   UI
========================================================= */

class UI {

    static showLoading() {

        DOM.loadingState.hidden = false;
    }

    static hideLoading() {

        DOM.loadingState.hidden = true;
    }

    static showError(message = '') {

        DOM.errorState.hidden = false;

        if (message) {

            DOM.errorState.textContent =
                message;
        }
    }

    static hideError() {

        DOM.errorState.hidden = true;
    }

    static showEmpty() {

        DOM.emptyState.hidden = false;
    }

    static hideEmpty() {

        DOM.emptyState.hidden = true;
    }

    static clearCards() {

        DOM.especialistasContainer.innerHTML = '';
    }

    static updateCounter(total) {

        DOM.resultsCount.textContent =
            `${total} especialista${total !== 1 ? 's' : ''} encontrado${total !== 1 ? 's' : ''}`;
    }

    static renderCards(especialistas) {

        UI.clearCards();

        const fragment =
            document.createDocumentFragment();

        especialistas.forEach((especialista) => {

            const card =
                EspecialistaFactory.create(especialista);

            fragment.appendChild(card);
        });

        DOM.especialistasContainer.appendChild(fragment);
    }

    static openFiltersModal() {

        DOM.filtersModal.hidden = false;

        DOM.filtersModal.setAttribute(
            'aria-hidden',
            'false'
        );

        DOM.body.style.overflow = 'hidden';
    }

    static closeFiltersModal() {

        DOM.filtersModal.hidden = true;

        DOM.filtersModal.setAttribute(
            'aria-hidden',
            'true'
        );

        DOM.body.style.overflow = '';
    }
}

/* =========================================================
   AUTH CONTROLLER
========================================================= */

class AuthController {

    static logout() {

        const confirmLogout =
            window.confirm(
                'Deseja realmente sair da sua conta?'
            );

        if (!confirmLogout) return;

        localStorage.removeItem('token');

        sessionStorage.clear();

        MenuController.close();

        window.location.href =
            '/html/Login.html';
    }
}

/* =========================================================
   MENU CONTROLLER
========================================================= */

class MenuController {

    static init() {

        DOM.menuToggle.addEventListener(
            'click',
            MenuController.toggle
        );

        document.addEventListener(
            'click',
            MenuController.handleOutsideClick
        );
    }

    static open() {

        DOM.menuDropdown.hidden = false;

        DOM.menuToggle.setAttribute(
            'aria-expanded',
            'true'
        );
    }

    static close() {

        DOM.menuDropdown.hidden = true;

        DOM.menuToggle.setAttribute(
            'aria-expanded',
            'false'
        );
    }

    static toggle(event) {

        event.stopPropagation();

        const expanded =
            DOM.menuToggle.getAttribute(
                'aria-expanded'
            ) === 'true';

        expanded
            ? MenuController.close()
            : MenuController.open();
    }

    static handleOutsideClick(event) {

        const clickedInsideMenu =
            event.target.closest('.menu-container');

        if (!clickedInsideMenu) {

            MenuController.close();
        }
    }
}

/* =========================================================
   FILTERS CONTROLLER
========================================================= */

class FiltersController {

    static init() {

        document.addEventListener(
            'click',
            FiltersController.handleActions
        );

        DOM.applyFiltersButton.addEventListener(
            'click',
            FiltersController.applyFilters
        );

        DOM.clearFiltersButton.addEventListener(
            'click',
            FiltersController.clearFilters
        );
    }

    static handleActions(event) {

        const button =
            event.target.closest('[data-action]');

        if (!button) return;

        const action =
            button.dataset.action;

        switch (action) {

            case 'abrir-filtros':

                UI.openFiltersModal();
                break;

            case 'fechar-filtros':

                UI.closeFiltersModal();
                break;

            case 'logout':

                AuthController.logout();
                break;

            default:
                break;
        }
    }

    static async applyFilters(event) {

        event.preventDefault();

        const formData =
            new FormData(DOM.filtersForm);

        AppState.filtros.categorias =
            formData.getAll('especialidade');

        AppState.filtros.avaliacao =
            formData.get('avaliacao');

        await EspecialistasController.load();

        UI.closeFiltersModal();
    }

    static async clearFilters() {

        DOM.filtersForm.reset();

        AppState.filtros.categorias = [];

        AppState.filtros.avaliacao = null;

        await EspecialistasController.load();
    }
}

/* =========================================================
   SEARCH CONTROLLER
========================================================= */

class SearchController {

    static init() {

        const handleSearch =
            Utils.debounce(async (event) => {

                AppState.filtros.busca =
                    event.target.value;

                await EspecialistasController.load();

            }, 300);

        DOM.searchInput.addEventListener(
            'input',
            handleSearch
        );

        DOM.searchForm.addEventListener(
            'submit',
            (event) => {

                event.preventDefault();
            }
        );
    }
}

/* =========================================================
   ESPECIALISTAS CONTROLLER
========================================================= */

class EspecialistasController {

    static async load() {

        try {

            UI.showLoading();

            UI.hideError();

            const especialistas =
                await EspecialistasService.getEspecialistas(
                    AppState.filtros
                );

            AppState.especialistas =
                especialistas;

            UI.renderCards(especialistas);

            UI.updateCounter(
                especialistas.length
            );

            especialistas.length === 0
                ? UI.showEmpty()
                : UI.hideEmpty();

        } catch (error) {

            console.error(error);

            UI.showError(
                'Erro ao carregar especialistas.'
            );

        } finally {

            UI.hideLoading();
        }
    }
}

/* =========================================================
   FACADE
========================================================= */

class AppFacade {

    static async init() {

        SearchController.init();

        FiltersController.init();

        MenuController.init();

        await EspecialistasController.load();
    }
}

/* =========================================================
   INIT
========================================================= */

document.addEventListener(
    'DOMContentLoaded',
    () => {

        AppFacade.init();
    }
);