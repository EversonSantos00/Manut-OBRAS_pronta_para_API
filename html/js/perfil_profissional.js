'use strict';

/* =========================================================
   MANUT&OBRAS
   PERFIL PROFISSIONAL

   ARQUITETURA:
   - Factory Method
   - Facade
   - Service Layer
   - Api Client
   - Adapter
   - Helpers
   - Renderização dinâmica
   - UI/UX acessível
   - Preparado para API/backend
========================================================= */

/* =========================================================
   CONFIG API
========================================================= */

const API_CONFIG = {

    baseURL:
        'http://127.0.0.1:8000/api',

    endpoints: {

        posts:
            '/posts/',

        reviews:
            '/reviews/',

        responses:
            '/responses/'
    }
};

/* =========================================================
   APP STATE
========================================================= */

const AppState = {

    currentUser: {

        id: 1,

        role: 'profissional',

        authenticated: true
    },

    posts: [],

    reviews: []
};

/* =========================================================
   HELPERS
========================================================= */

const Helpers = {

    generateId() {

        return Date.now();
    },

    sanitize(text) {

        const div =
            document.createElement('div');

        div.textContent = text;

        return div.innerHTML;
    },

    createElement(
        tag,
        className = ''
    ) {

        const element =
            document.createElement(tag);

        if (className) {

            element.className =
                className;
        }

        return element;
    },

    createStars(rating) {

        const total = 5;

        let stars = '';

        for (
            let i = 1;
            i <= total;
            i++
        ) {

            stars += i <= rating
                ? '⭐'
                : '☆';
        }

        return stars;
    }
};

/* =========================================================
   API CLIENT
========================================================= */

class ApiClient {

    static async request(
        endpoint,
        options = {}
    ) {

        const url =
            `${API_CONFIG.baseURL}${endpoint}`;

        const response =
            await fetch(url, {

                headers: {

                    ...options.headers
                },

                ...options
            });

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

/* =========================================================
   ADAPTER
========================================================= */

class ProfileAdapter {

    static adaptPost(data) {

        return {

            id:
                data.id,

            ownerId:
                data.owner_id ||
                data.ownerId,

            ownerName:
                data.owner_name ||
                data.ownerName,

            ownerAvatar:
                data.owner_avatar ||
                data.ownerAvatar,

            createdAt:
                data.created_at ||
                data.createdAt,

            content:
                data.content,

            media:
                data.media,

            mediaType:
                data.media_type ||
                data.mediaType
        };
    }

    static adaptReview(data) {

        return {

            id:
                data.id,

            clientName:
                data.client_name ||
                data.clientName,

            clientAvatar:
                data.client_avatar ||
                data.clientAvatar,

            rating:
                data.rating,

            content:
                data.content,

            response:
                data.response || null
        };
    }
}

/* =========================================================
   UI / ACESSIBILIDADE
========================================================= */

class AccessibilityUI {

    static announce(message) {

        const region =
            document.getElementById(
                'live-region'
            );

        if (!region) {
            return;
        }

        region.textContent = '';

        setTimeout(() => {

            region.textContent =
                message;

        }, 100);
    }

    static toast(
        message,
        type = 'success'
    ) {

        const container =
            document.getElementById(
                'toast-container'
            );

        if (!container) {
            return;
        }

        const toast =
            document.createElement('div');

        toast.className =
            `toast toast-${type}`;

        toast.setAttribute(
            'role',
            'alert'
        );

        toast.textContent =
            message;

        container.appendChild(
            toast
        );

        requestAnimationFrame(() => {

            toast.classList.add(
                'show'
            );
        });

        setTimeout(() => {

            toast.classList.remove(
                'show'
            );

            setTimeout(() => {

                toast.remove();

            }, 300);

        }, 3000);
    }
}

/* =========================================================
   API SERVICE
========================================================= */

class ApiService {

    static async getPosts() {

        const response =
            await ApiClient.request(
                API_CONFIG.endpoints.posts
            );

        return response.map(post =>
            ProfileAdapter.adaptPost(post)
        );
    }

    static async getReviews() {

        const response =
            await ApiClient.request(
                API_CONFIG.endpoints.reviews
            );

        return response.map(review =>
            ProfileAdapter.adaptReview(review)
        );
    }

    static async createPost(payload) {

        const formData =
            new FormData();

        formData.append(
            'content',
            payload.content
        );

        if (payload.file) {

            formData.append(
                'media',
                payload.file
            );
        }

        return ApiClient.request(

            API_CONFIG.endpoints.posts,

            {

                method: 'POST',

                body:
                    formData
            }
        );
    }

    static async deletePost(
        postId
    ) {

        return ApiClient.request(

            `${API_CONFIG.endpoints.posts}${postId}/`,

            {

                method: 'DELETE'
            }
        );
    }

    static async createReviewResponse(
        reviewId,
        payload
    ) {

        return ApiClient.request(

            `${API_CONFIG.endpoints.reviews}${reviewId}/response/`,

            {

                method: 'POST',

                headers: {

                    'Content-Type':
                        'application/json'
                },

                body:
                    JSON.stringify(
                        payload
                    )
            }
        );
    }

    static async deleteReviewResponse(
        reviewId
    ) {

        return ApiClient.request(

            `${API_CONFIG.endpoints.reviews}${reviewId}/response/`,

            {

                method: 'DELETE'
            }
        );
    }

    static async deleteReview(
        reviewId
    ) {

        return ApiClient.request(

            `${API_CONFIG.endpoints.reviews}${reviewId}/`,

            {

                method: 'DELETE'
            }
        );
    }
}

/* =========================================================
   FACTORY METHOD
========================================================= */

class ComponentFactory {

    static createPost(postData) {

        const article =
            Helpers.createElement(
                'article',
                'post fade-in'
            );

        article.dataset.postId =
            postData.id;

        article.setAttribute(
            'tabindex',
            '0'
        );

        article.innerHTML = `
            <header class="header-post">

                <div class="usuario-post">

                    <img
                        src="${postData.ownerAvatar}"
                        alt="Foto do profissional ${Helpers.sanitize(postData.ownerName)}"
                        width="46"
                        height="46">

                    <div>

                        <h3 class="nome-post">
                            ${Helpers.sanitize(postData.ownerName)}
                        </h3>

                        <p class="tempo-postagem">
                            ${Helpers.sanitize(postData.createdAt)}
                        </p>

                    </div>

                </div>

                <button
                    type="button"
                    class="btn-excluir-post"
                    data-action="excluir-post"
                    aria-label="Excluir publicação">

                    Excluir

                </button>

            </header>

            <p class="conteudo-post">
                ${Helpers.sanitize(postData.content)}
            </p>
        `;

        if (
            postData.media &&
            postData.mediaType === 'image'
        ) {

            const figure =
                document.createElement(
                    'figure'
                );

            figure.innerHTML = `
                <img
                    src="${postData.media}"
                    alt="Imagem da publicação">
            `;

            article.appendChild(
                figure
            );
        }

        return article;
    }

    static createReview(reviewData) {

        const article =
            Helpers.createElement(
                'article',
                'avaliacao-post fade-in'
            );

        article.dataset.reviewId =
            reviewData.id;

        article.setAttribute(
            'tabindex',
            '0'
        );

        article.innerHTML = `
            <img
                src="${reviewData.clientAvatar}"
                alt="Foto do cliente ${Helpers.sanitize(reviewData.clientName)}"
                width="60"
                height="60">

            <div class="coment-post">

                <div class="cabecalho-avaliacao">

                    <h3 class="usuario-cliente">
                        ${Helpers.sanitize(reviewData.clientName)}
                    </h3>

                    <div class="acoes-avaliacao">

                        <p
                            class="nota-avaliacao"
                            aria-label="Avaliação ${reviewData.rating} estrelas">

                            ${Helpers.createStars(reviewData.rating)}

                        </p>

                        <button
                            type="button"
                            class="btn-toggle-resposta"
                            data-action="toggle-resposta"
                            aria-expanded="false"
                            aria-controls="resposta-box-${reviewData.id}"
                            aria-label="Responder avaliação">

                            Responder

                        </button>

                    </div>

                </div>

                <p class="cliente">
                    Cliente
                </p>

                <p>
                    ${Helpers.sanitize(reviewData.content)}
                </p>

                <button
                    type="button"
                    class="btn-excluir-avaliacao"
                    data-action="excluir-avaliacao"
                    aria-label="Excluir avaliação">

                    Excluir

                </button>

                <div
                    id="resposta-box-${reviewData.id}"
                    class="box-interacao-resposta"
                    hidden>

                    <form
                        class="form-resposta-avaliacao">

                        <textarea
                            class="textarea-resposta"
                            rows="4"
                            maxlength="300"
                            placeholder="Escreva uma resposta profissional..."></textarea>

                        <div class="acoes-resposta">

                            <button
                                type="submit"
                                class="btn-enviar-resposta">

                                Enviar resposta

                            </button>

                        </div>

                    </form>

                </div>

            </div>
        `;

        return article;
    }

    static createResponse(
        responseData
    ) {

        const response =
            Helpers.createElement(
                'div',
                'resposta-profissional fade-in'
            );

        response.innerHTML = `
            <img
                class="resposta-imagem-profissional"
                src="${responseData.ownerAvatar}"
                alt="Foto do profissional ${Helpers.sanitize(responseData.ownerName)}"
                width="60"
                height="60">

            <div class="conteudo-resposta">

                <div class="topo-resposta">

                    <strong>
                        Resposta do profissional:
                    </strong>

                    <button
                        type="button"
                        class="btn-excluir-resposta"
                        data-action="excluir-resposta"
                        aria-label="Excluir resposta">

                        Excluir

                    </button>

                </div>

                <p>
                    ${Helpers.sanitize(responseData.content)}
                </p>

            </div>
        `;

        return response;
    }
}

/* =========================================================
   FACADE
========================================================= */

class ProfileFacade {

    constructor() {

        this.feedContainer =
            document.getElementById(
                'feed-posts'
            );

        this.reviewContainer =
            document.getElementById(
                'lista-avaliacoes'
            );

        this.postForm =
            document.getElementById(
                'form-publicacao'
            );

        this.fileInput =
            document.getElementById(
                'midia'
            );

        this.previewContainer =
            document.getElementById(
                'preview-midia'
            );
    }

    async init() {

        await this.loadInitialData();

        this.bindEvents();

        this.bindPreviewMedia();
    }

    async loadInitialData() {

        try {

            AppState.posts =
                await ApiService.getPosts();

            AppState.reviews =
                await ApiService.getReviews();

            this.renderPosts();

            this.renderReviews();

        } catch (error) {

            console.error(error);

            AccessibilityUI.toast(
                'Erro ao carregar perfil.',
                'error'
            );
        }
    }

    renderPosts() {

        this.feedContainer.innerHTML =
            '';

        AppState.posts.forEach(post => {

            const postElement =
                ComponentFactory.createPost(
                    post
                );

            this.feedContainer.appendChild(
                postElement
            );
        });
    }

    renderReviews() {

        this.reviewContainer.innerHTML =
            '';

        AppState.reviews.forEach(review => {

            const reviewElement =
                ComponentFactory.createReview(
                    review
                );

            this.reviewContainer.appendChild(
                reviewElement
            );

            if (review.response) {

                const responseElement =
                    ComponentFactory.createResponse(
                        review.response
                    );

                reviewElement
                    .querySelector(
                        '.coment-post'
                    )
                    .appendChild(
                        responseElement
                    );
            }
        });
    }

    bindEvents() {

        this.postForm?.addEventListener(

            'submit',

            this.handleCreatePost.bind(
                this
            )
        );

        document.addEventListener(

            'click',

            this.handleGlobalClick.bind(
                this
            )
        );

        document.addEventListener(

            'submit',

            this.handleGlobalSubmit.bind(
                this
            )
        );
    }

    bindPreviewMedia() {

        if (!this.fileInput) {
            return;
        }

        this.fileInput.addEventListener(

            'change',

            (event) => {

                const file =
                    event.target.files[0];

                if (!file) {

                    this.previewContainer.hidden =
                        true;

                    return;
                }

                const fileURL =
                    URL.createObjectURL(
                        file
                    );

                this.previewContainer.hidden =
                    false;

                this.previewContainer.innerHTML = `
                    <img
                        src="${fileURL}"
                        alt="Preview da imagem">
                `;
            }
        );
    }

    async handleCreatePost(
        event
    ) {

        event.preventDefault();

        const textarea =
            document.getElementById(
                'post'
            );

        const content =
            textarea.value.trim();

        if (!content) {

            AccessibilityUI.toast(
                'Digite algo antes de publicar.',
                'error'
            );

            return;
        }

        const file =
            this.fileInput?.files[0] || null;

        try {

            await ApiService.createPost({

                content,

                file
            });

            AppState.posts =
                await ApiService.getPosts();

            this.renderPosts();

            textarea.value = '';

            this.fileInput.value = '';

            this.previewContainer.hidden =
                true;

            AccessibilityUI.toast(
                'Publicação criada.'
            );

        } catch (error) {

            AccessibilityUI.toast(
                'Erro ao publicar.',
                'error'
            );
        }
    }

    async handleGlobalClick(
        event
    ) {

        const actionElement =
            event.target.closest(
                '[data-action]'
            );

        if (!actionElement) {
            return;
        }

        const action =
            actionElement.dataset.action;

        switch (action) {

            case 'toggle-menu':

                this.toggleMenu(
                    actionElement
                );

                break;

            case 'toggle-resposta':

                this.toggleResponse(
                    actionElement
                );

                break;

            case 'excluir-post':

                await this.deletePost(
                    actionElement
                );

                break;

            case 'excluir-resposta':

                await this.deleteResponse(
                    actionElement
                );

                break;

            case 'excluir-avaliacao':

                await this.deleteReview(
                    actionElement
                );

                break;
        }
    }

    async handleGlobalSubmit(
        event
    ) {

        const form =
            event.target.closest(
                '.form-resposta-avaliacao'
            );

        if (!form) {
            return;
        }

        event.preventDefault();

        const reviewElement =
            form.closest(
                '.avaliacao-post'
            );

        const reviewId =
            Number(
                reviewElement.dataset.reviewId
            );

        const textarea =
            form.querySelector(
                '.textarea-resposta'
            );

        const content =
            textarea.value.trim();

        if (!content) {

            AccessibilityUI.toast(
                'Digite uma resposta.',
                'error'
            );

            return;
        }

        try {

            await ApiService
                .createReviewResponse(

                    reviewId,

                    { content }
                );

            AppState.reviews =
                await ApiService.getReviews();

            this.renderReviews();

            AccessibilityUI.toast(
                'Resposta enviada.'
            );

        } catch {

            AccessibilityUI.toast(
                'Erro ao responder.',
                'error'
            );
        }
    }

    toggleMenu(button) {

        const menu =
            document.getElementById(
                'menu-dropdown'
            );

        const expanded =
            button.getAttribute(
                'aria-expanded'
            ) === 'true';

        button.setAttribute(

            'aria-expanded',

            String(!expanded)
        );

        menu.hidden =
            expanded;
    }

    toggleResponse(button) {

        const reviewElement =
            button.closest(
                '.avaliacao-post'
            );

        const interactionBox =
            reviewElement.querySelector(
                '.box-interacao-resposta'
            );

        const expanded =
            button.getAttribute(
                'aria-expanded'
            ) === 'true';

        interactionBox.hidden =
            expanded;

        button.setAttribute(

            'aria-expanded',

            String(!expanded)
        );
    }

    async deletePost(button) {

        const postElement =
            button.closest(
                '[data-post-id]'
            );

        const postId =
            Number(
                postElement.dataset.postId
            );

        try {

            await ApiService
                .deletePost(postId);

            AppState.posts =
                await ApiService.getPosts();

            this.renderPosts();

            AccessibilityUI.toast(
                'Publicação removida.'
            );

        } catch {

            AccessibilityUI.toast(
                'Erro ao remover publicação.',
                'error'
            );
        }
    }

    async deleteResponse(button) {

        const reviewElement =
            button.closest(
                '.avaliacao-post'
            );

        const reviewId =
            Number(
                reviewElement.dataset.reviewId
            );

        try {

            await ApiService
                .deleteReviewResponse(
                    reviewId
                );

            AppState.reviews =
                await ApiService.getReviews();

            this.renderReviews();

            AccessibilityUI.toast(
                'Resposta removida.'
            );

        } catch {

            AccessibilityUI.toast(
                'Erro ao remover resposta.',
                'error'
            );
        }
    }

    async deleteReview(button) {

        const reviewElement =
            button.closest(
                '.avaliacao-post'
            );

        const reviewId =
            Number(
                reviewElement.dataset.reviewId
            );

        try {

            await ApiService
                .deleteReview(
                    reviewId
                );

            AppState.reviews =
                await ApiService.getReviews();

            this.renderReviews();

            AccessibilityUI.toast(
                'Avaliação removida.'
            );

        } catch {

            AccessibilityUI.toast(
                'Erro ao remover avaliação.',
                'error'
            );
        }
    }
}

/* =========================================================
   APP INIT
========================================================= */

document.addEventListener(

    'DOMContentLoaded',

    async () => {

        const app =
            new ProfileFacade();

        await app.init();
    }
);