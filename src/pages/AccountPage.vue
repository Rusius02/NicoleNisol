<template>
  <section class="account-page page-shell">
    <header class="page-heading">
      <p class="page-kicker">{{ $t('account.label') }}</p>
      <h1 class="page-title">{{ $t('account.title') }}</h1>
      <p class="page-intro">{{ $t('account.intro') }}</p>
    </header>

    <div v-if="checkingSession" class="account-state">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <v-card v-else-if="user && !user.emailVerified" class="account-card account-card--verify" elevation="0">
      <div class="account-icon"><v-icon>mdi-email-check-outline</v-icon></div>
      <h2>{{ $t('account.verify_title') }}</h2>
      <p>{{ $t('account.verify_message', { email: user.email }) }}</p>
      <v-alert v-if="successMessage" type="success" variant="tonal" class="account-alert">
        {{ successMessage }}
      </v-alert>
      <v-alert v-if="errorMessage" type="error" variant="tonal" class="account-alert">
        {{ errorMessage }}
      </v-alert>
      <div class="account-actions">
        <v-btn color="primary" class="account-button" :loading="refreshing" @click="checkVerification">
          {{ $t('account.check_verification') }}
        </v-btn>
        <v-btn variant="text" color="primary" :loading="sendingVerification" @click="resendVerification">
          {{ $t('account.resend_verification') }}
        </v-btn>
      </div>
      <button class="text-action" type="button" @click="logout">{{ $t('account.sign_out') }}</button>
    </v-card>

    <v-card v-else-if="user" class="account-card" elevation="0">
      <div class="account-welcome">
        <div class="account-icon"><v-icon>mdi-account-check-outline</v-icon></div>
        <div>
          <p class="page-kicker">{{ $t('account.welcome') }}</p>
          <h2>{{ user.displayName || user.email }}</h2>
          <p class="account-email">{{ user.email }}</p>
        </div>
      </div>

      <v-alert v-if="errorMessage" type="error" variant="tonal" class="account-alert">
        {{ errorMessage }}
      </v-alert>

      <div class="account-actions account-actions--signed-in">
        <v-btn color="primary" class="account-button" @click="continueShopping">
          {{ $t('account.continue_shopping') }}
          <v-icon end>mdi-arrow-right</v-icon>
        </v-btn>
        <v-btn v-if="isAdmin" variant="outlined" color="primary" class="account-button" to="/admin">
          {{ $t('account.manage_site') }}
        </v-btn>
        <v-btn variant="text" color="primary" @click="logout">{{ $t('account.sign_out') }}</v-btn>
      </div>

      <div class="orders-section">
        <div class="orders-heading">
          <div>
            <p class="page-kicker">{{ $t('account.orders_eyebrow') }}</p>
            <h2>{{ $t('account.orders_title') }}</h2>
          </div>
          <v-progress-circular v-if="loadingOrders" indeterminate color="primary" size="24" />
        </div>

        <p v-if="!loadingOrders && orders.length === 0" class="empty-orders">
          {{ $t('account.no_orders') }}
        </p>

        <article v-for="order in orders" :key="order.id" class="order-row">
          <div class="order-summary">
            <strong>{{ $t('account.order_number', { id: order.id.slice(0, 8) }) }}</strong>
            <span>{{ formatDate(order.createdAt) }}</span>
          </div>
          <div class="order-summary order-summary--right">
            <span :class="['order-status', `order-status--${order.paymentStatus}`]">
              {{ statusLabel(order.paymentStatus) }}
            </span>
            <strong>{{ formatPrice(order.amount) }}</strong>
          </div>
        </article>
      </div>

      <v-alert v-if="isAdmin" type="info" variant="tonal" class="author-note">
        {{ $t('account.author_note') }}
      </v-alert>
    </v-card>

    <v-card v-else class="account-card" elevation="0">
      <div class="auth-tabs" role="tablist">
        <button
          type="button"
          :class="{ 'is-active': mode === 'login' }"
          role="tab"
          :aria-selected="mode === 'login'"
          @click="setMode('login')"
        >
          {{ $t('account.sign_in') }}
        </button>
        <button
          type="button"
          :class="{ 'is-active': mode === 'register' }"
          role="tab"
          :aria-selected="mode === 'register'"
          @click="setMode('register')"
        >
          {{ $t('account.create_account') }}
        </button>
      </div>

      <v-form class="account-form" @submit.prevent="submit">
        <template v-if="mode === 'register'">
          <v-text-field
            v-model.trim="firstName"
            :label="$t('account.first_name')"
            autocomplete="given-name"
            variant="outlined"
            required
          />
          <v-text-field
            v-model.trim="lastName"
            :label="$t('account.last_name')"
            autocomplete="family-name"
            variant="outlined"
            required
          />
        </template>

        <v-text-field
          v-model.trim="email"
          :label="$t('account.email')"
          type="email"
          autocomplete="email"
          variant="outlined"
          required
        />
        <v-text-field
          v-model="password"
          :label="$t('account.password')"
          :type="showPassword ? 'text' : 'password'"
          :autocomplete="mode === 'register' ? 'new-password' : 'current-password'"
          :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
          variant="outlined"
          :minlength="mode === 'register' ? 8 : undefined"
          required
          @click:append-inner="showPassword = !showPassword"
        />
        <p v-if="mode === 'register'" class="password-hint">
          {{ $t('account.password_hint') }}
        </p>
        <v-alert v-if="errorMessage" type="error" variant="tonal" class="account-alert">
          {{ errorMessage }}
        </v-alert>
        <v-alert v-if="successMessage" type="success" variant="tonal" class="account-alert">
          {{ successMessage }}
        </v-alert>
        <v-btn class="account-button account-submit" color="primary" type="submit" :loading="submitting">
          {{ mode === 'register' ? $t('account.create_account') : $t('account.sign_in') }}
        </v-btn>
      </v-form>

      <button v-if="mode === 'login'" class="text-action" type="button" @click="resetPassword">
        {{ $t('account.forgot_password') }}
      </button>
      <p v-if="mode === 'register'" class="privacy-note">{{ $t('account.privacy_note') }}</p>
    </v-card>
  </section>
</template>

<script>
import authService from '@/services/authService';
import { orderService } from '@/services/orderService';

export default {
  name: 'AccountPage',
  data() {
    return {
      user: null,
      isAdmin: false,
      checkingSession: true,
      loadingOrders: false,
      submitting: false,
      refreshing: false,
      sendingVerification: false,
      mode: 'login',
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      showPassword: false,
      errorMessage: '',
      successMessage: '',
      orders: [],
      unsubscribeAuth: null,
    };
  },
  mounted() {
    this.unsubscribeAuth = authService.subscribe(
      (user) => {
        this.user = user;
        this.checkingSession = false;
        this.isAdmin = false;
        if (user?.emailVerified) {
          this.loadAccount(user);
        }
      },
      (error) => {
        this.checkingSession = false;
        this.errorMessage = error.message || this.$t('account.session_error');
      },
    );
  },
  beforeUnmount() {
    if (this.unsubscribeAuth) this.unsubscribeAuth();
  },
  methods: {
    setMode(mode) {
      this.mode = mode;
      this.errorMessage = '';
      this.successMessage = '';
    },
    async loadAccount(user) {
      try {
        this.isAdmin = await authService.isAdmin();
        await this.fetchOrders(user.uid);
      } catch (error) {
        this.errorMessage = error.message || this.$t('account.load_error');
      }
    },
    async fetchOrders(userId) {
      this.loadingOrders = true;
      try {
        this.orders = await orderService.getMine(userId);
      } catch (error) {
        this.errorMessage = error.message || this.$t('account.orders_error');
      } finally {
        this.loadingOrders = false;
      }
    },
    async submit() {
      this.errorMessage = '';
      this.successMessage = '';
      if (this.mode === 'register' && this.password.length < 8) {
        this.errorMessage = this.$t('account.error_weak_password');
        return;
      }
      this.submitting = true;
      try {
        if (this.mode === 'register') {
          await authService.register({
            firstName: this.firstName,
            lastName: this.lastName,
            email: this.email,
          }, this.password);
          this.successMessage = this.$t('account.verification_sent');
        } else {
          await authService.login(this.email, this.password);
          const user = await authService.refreshCurrentUser();
          this.user = user;
          if (user && !user.emailVerified) {
            this.successMessage = this.$t('account.verify_message', { email: user.email });
          } else if (user) {
            await this.loadAccount(user);
          }
        }
      } catch (error) {
        this.errorMessage = this.authErrorMessage(error);
      } finally {
        this.submitting = false;
      }
    },
    async resendVerification() {
      this.errorMessage = '';
      this.successMessage = '';
      this.sendingVerification = true;
      try {
        await authService.resendVerificationEmail();
        this.successMessage = this.$t('account.verification_sent');
      } catch (error) {
        this.errorMessage = this.authErrorMessage(error);
      } finally {
        this.sendingVerification = false;
      }
    },
    async checkVerification() {
      this.errorMessage = '';
      this.refreshing = true;
      try {
        this.user = await authService.refreshCurrentUser();
        if (this.user?.emailVerified) {
          this.successMessage = this.$t('account.verification_complete');
          await this.loadAccount(this.user);
        } else {
          this.errorMessage = this.$t('account.still_unverified');
        }
      } catch (error) {
        this.errorMessage = this.authErrorMessage(error);
      } finally {
        this.refreshing = false;
      }
    },
    async resetPassword() {
      this.errorMessage = '';
      this.successMessage = '';
      try {
        await authService.sendPasswordReset(this.email);
        this.successMessage = this.$t('account.reset_sent');
      } catch (error) {
        this.errorMessage = this.authErrorMessage(error);
      }
    },
    async logout() {
      try {
        await authService.logout();
        this.orders = [];
        this.isAdmin = false;
      } catch (error) {
        this.errorMessage = this.authErrorMessage(error);
      }
    },
    continueShopping() {
      const redirect = this.$route.query.redirect;
      if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')) {
        this.$router.replace(redirect);
      } else {
        this.$router.push('/shop');
      }
    },
    formatDate(timestamp) {
      if (!timestamp?.toDate) return this.$t('account.pending_date');
      return new Intl.DateTimeFormat(this.$i18n.locale, { dateStyle: 'medium' }).format(timestamp.toDate());
    },
    formatPrice(amount) {
      return new Intl.NumberFormat(this.$i18n.locale, {
        style: 'currency',
        currency: 'EUR',
      }).format((Number(amount) || 0) / 100);
    },
    statusLabel(status) {
      return this.$t(`account.order_status.${status}`) || this.$t('account.order_status.pending');
    },
    authErrorMessage(error) {
      const codeMessages = {
        'auth/email-already-in-use': 'account.error_email_used',
        'auth/invalid-email': 'account.error_email_invalid',
        'auth/invalid-credential': 'account.error_credentials',
        'auth/weak-password': 'account.error_weak_password',
        'auth/too-many-requests': 'account.error_too_many',
        'auth/network-request-failed': 'account.error_network',
      };
      return codeMessages[error.code]
        ? this.$t(codeMessages[error.code])
        : error.message || this.$t('account.error_generic');
    },
  },
};
</script>

<style scoped>
.account-page {
  min-height: 70vh;
}

.account-card {
  width: min(100%, 720px);
  margin: 0 auto;
  padding: clamp(1.4rem, 4vw, 2.5rem);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  box-shadow: var(--shadow-soft);
}

.account-card--verify {
  max-width: 640px;
  text-align: center;
}

.account-state {
  display: grid;
  min-height: 250px;
  place-items: center;
}

.account-icon {
  display: grid;
  width: 58px;
  height: 58px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 50%;
  background: var(--color-lavender);
  color: var(--color-plum);
  font-size: 1.5rem;
}

.account-card h2 {
  margin: 0.3rem 0;
  color: var(--color-plum-dark);
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 600;
}

.account-card--verify > p,
.account-email {
  color: var(--color-muted);
  line-height: 1.7;
}

.password-hint {
  margin: -1rem 0 1rem;
  color: var(--color-muted);
  font-size: 0.875rem;
}

.account-tabs,
.auth-tabs {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}

.auth-tabs {
  margin-bottom: 1.75rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--color-border);
}

.auth-tabs button {
  padding: 0.75rem 1rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--color-muted);
  font-weight: 700;
}

.auth-tabs button.is-active {
  background: var(--color-lavender);
  color: var(--color-plum-dark);
}

.account-form {
  display: grid;
  gap: 0.25rem;
}

.account-button {
  min-height: 46px;
  padding-inline: 1.3rem;
  border-radius: 999px;
  font-weight: 700;
}

.account-submit {
  width: 100%;
  margin-top: 0.25rem;
}

.account-alert {
  margin-bottom: 1rem;
  text-align: left;
}

.account-actions {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1.4rem;
}

.account-actions--signed-in {
  justify-content: flex-start;
  margin-top: 1rem;
}

.text-action {
  display: block;
  margin: 1rem auto 0;
  border: 0;
  background: transparent;
  color: var(--color-plum);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.privacy-note {
  margin: 1rem 0 0;
  color: var(--color-muted);
  font-size: 0.8rem;
  line-height: 1.6;
  text-align: center;
}

.orders-section {
  margin-top: 2.5rem;
  padding-top: 1.75rem;
  border-top: 1px solid var(--color-border);
}

.orders-heading,
.order-row,
.order-summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.orders-heading {
  margin-bottom: 1rem;
}

.orders-heading .page-kicker {
  margin-bottom: 0.25rem;
}

.orders-heading h2 {
  margin: 0;
  font-size: 1.7rem;
}

.order-row {
  padding: 1rem 0;
  border-top: 1px solid var(--color-border);
}

.order-summary {
  align-items: flex-start;
  flex-direction: column;
}

.order-summary span {
  color: var(--color-muted);
  font-size: 0.86rem;
}

.order-summary--right {
  align-items: flex-end;
}

.order-status {
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  background: var(--color-lavender);
  color: var(--color-plum-dark) !important;
  font-size: 0.75rem !important;
  font-weight: 700;
}

.order-status--paid {
  background: #e8eee1;
  color: #536b49 !important;
}

.order-status--failed {
  background: #f8e9e9;
  color: #a64050 !important;
}

.empty-orders {
  margin: 0;
  color: var(--color-muted);
}

.author-note {
  margin-top: 1.5rem;
}

@media (max-width: 520px) {
  .order-row {
    align-items: flex-start;
  }

  .account-actions--signed-in {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
