import { createRouter, createWebHistory } from "vue-router";

import HomeView from '../views/HomeView.vue'
import ProductsView from "@/views/ProductsView.vue";
import ProductView from "@/views/ProductView.vue";
import NotFoundView from "@/views/NotFoundView.vue";
import CartView from "@/views/CartView.vue";

export const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/', component: HomeView },
        { path: '/products', component: ProductsView },
        { path: '/products/category/:category?', component: ProductsView },
        { path: '/products/brand/:brand?', component: ProductsView },
        { path: '/product/:id', component: ProductView, props: true },
        { path: '/cart', component: CartView },
        { path: '/404', component: NotFoundView },
        { path: '/:catchAll(.*)', redirect: '/404' }
    ]
});
