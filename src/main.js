import { createApp } from 'vue'; // Import createApp from Vue
import App from './App.vue';
import store from './vuex/store';
import { createRouter, createWebHistory } from 'vue-router'; // Import createRouter and createWebHistory from Vue Router

import { createI18n } from 'vue-i18n';

import fr from './locales/fr.json';
import en from './locales/en.json';
import nl from './locales/nl.json';
import es from './locales/es.json';
import de from './locales/de.json';

// Import components
import AccueilPage from './components/Welcome.vue';
import APropos from './components/About.vue';
import ShopView from './components/Shop.vue';
import ContactPage from './components/ContactPage.vue';
import CheckoutPage from '@/components/Checkout.vue'; 
import AdminPage from '@/components/Admin.vue'; 
import WorkshopPage from '@/components/Workshop.vue'; 
import ConfirmationPage from './pages/ConfirmationPage.vue';
import CGU from './pages/CGU.vue';
import AccountPage from './pages/AccountPage.vue';
import authService from './services/authService';

// Vuetify
import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import '@mdi/font/css/materialdesignicons.css'; 
import './assets/styles/theme.css';

authService.clearLegacySession();

const routes = [
  { path: '/', component: AccueilPage },
  { path: '/about', component: APropos },
  { path: '/shop', component: ShopView },
  { path: '/contact', component: ContactPage },
  {
    path: '/checkout',
    component: CheckoutPage,
    beforeEnter: async (to) => {
      try {
        const user = await authService.getCurrentUser();
        const freshUser = user ? await authService.refreshCurrentUser() : null;
        if (!freshUser || !freshUser.emailVerified) {
          return { path: '/account', query: { redirect: to.fullPath } };
        }
        return true;
      } catch (error) {
        console.error('Impossible de vérifier le compte avant le paiement :', error);
        return { path: '/account', query: { redirect: to.fullPath } };
      }
    }
  },
  { path: '/account', component: AccountPage },
  {
    path: '/admin',
    component: AdminPage,
    beforeEnter: async (to) => {
      try {
        return await authService.isAdmin()
          ? true
          : { path: '/account', query: { redirect: to.fullPath } };
      } catch (error) {
        console.error('Impossible de vérifier les droits administrateur :', error);
        return { path: '/account', query: { redirect: to.fullPath } };
      }
    }
  },
  { path: '/workshop', component: WorkshopPage },
  { path: '/confirmation', component: ConfirmationPage},
  { path: '/cgu', component: CGU}
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

const i18n = createI18n({
  legacy: false, // Composition API support
  locale: 'fr',
  fallbackLocale: 'en',
  messages: { fr, en, nl, es, de },
});


const app = createApp(App);

// Use the router instance
app.use(router);
//Use the store
app.use(store); 
//Translations
app.use(i18n);
// Create Vuetify instance and use it with the app
const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'nicoleLight',
    themes: {
      nicoleLight: {
        dark: false,
        colors: {
          primary: '#684f70',
          secondary: '#8b7890',
          background: '#faf8f3',
          surface: '#fffefa',
          'on-surface': '#342d38'
        }
      }
    }
  },
  icons: {
    iconfont: 'mdiSvg', // Ensure you configure Vuetify to use MDI iconfont
  },
});

// Mount the app with Vuetify
app.use(vuetify).mount('#app');
