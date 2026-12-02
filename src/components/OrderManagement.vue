<template>
    <v-container>
      <v-row>
        <v-col cols="12">
          <v-card>
            <v-card-text>
              <v-alert v-if="errorMessage" type="error" dense>{{ errorMessage }}</v-alert>
              <v-data-table :headers="headers" :items="orders" item-value="id">
                <template v-slot:[`item.createdAt`]="{ item }">
                  {{ formatDate(item.raw.createdAt) }}
                </template>
                <template v-slot:[`item.books`]="{ item }">
                  <ul class="order-books">
                    <li v-for="book in item.raw.books || []" :key="book.bookId">
                      {{ book.title }} × {{ book.quantity }}
                    </li>
                  </ul>
                </template>
                <template v-slot:[`item.shipping`]="{ item }">
                  <div v-if="item.raw.shipping" class="shipping-details">
                    <strong>{{ item.raw.shipping.fullName }}</strong>
                    <span>{{ item.raw.shipping.addressLine1 }} {{ item.raw.shipping.addressLine2 }}</span>
                    <span>
                      {{ item.raw.shipping.postalCode }} {{ item.raw.shipping.city }},
                      {{ item.raw.shipping.country }}
                    </span>
                    <span>{{ item.raw.shipping.phoneNumber }}</span>
                    <span>{{ item.raw.customerEmail }}</span>
                  </div>
                </template>
                <template v-slot:[`item.amount`]="{ item }">
                  {{ formatPrice(item.raw.amount) }}
                </template>
                <template v-slot:[`item.paymentStatus`]="{ item }">
                  <v-chip
                    size="small"
                    :color="item.raw.paymentStatus === 'paid' ? 'success' : item.raw.paymentStatus === 'failed' ? 'error' : 'warning'"
                    variant="tonal"
                  >
                    {{ statusLabel(item.raw.paymentStatus) }}
                  </v-chip>
                </template>
              </v-data-table>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </template>
  
  <script>
  import { adminService } from '@/services/adminService';

  export default {
    name: 'OrderManagement',
    data() {
      return {
        dialog: false,
        headers: [
        { title: 'Commande', key: 'id' },
        { title: 'Date', key: 'createdAt' },
        { title: 'Articles', key: 'books' },
        { title: 'Livraison', key: 'shipping' },
        { title: 'Montant', key: 'amount' },
        { title: 'État du paiement', key: 'paymentStatus' },
      ],
        orders: [],
        errorMessage: '',
        editedOrder: {},
      };
    },
    mounted() {
    this.fetchOrders();
  },
    methods: {
      formatDate(timestamp) {
        const date = timestamp && typeof timestamp.toDate === 'function'
          ? timestamp.toDate()
          : timestamp ? new Date(timestamp) : null;
        return date && !Number.isNaN(date.getTime())
          ? new Intl.DateTimeFormat('fr-BE', { dateStyle: 'medium' }).format(date)
          : '—';
      },
      formatPrice(amount) {
        return new Intl.NumberFormat('fr-BE', {
          style: 'currency',
          currency: 'EUR',
        }).format((Number(amount) || 0) / 100);
      },
      statusLabel(status) {
        return ({
          pending: 'En attente',
          paid: 'Payée',
          failed: 'Échec du paiement',
        })[status] || status || 'Inconnu';
      },
      async fetchOrders() {
        try {
          const result = await adminService.getOrders();
          this.orders = Array.isArray(result) ? result : result.orders;
          this.errorMessage = '';
        } catch (error) {
          this.errorMessage = error.message || 'Impossible de charger les commandes.';
          console.error('Error fetching orders:', error);
        }
      },
    },
  };
  </script>
  
  <style scoped>
  /* Custom styles for your table and dialogs */
  .v-card {
    min-height: 400px;
  }

    .order-books {
      min-width: 150px;
      margin: 0;
      padding-left: 1rem;
    }

    .shipping-details {
      display: grid;
      min-width: 190px;
      gap: 0.15rem;
      padding: 0.5rem 0;
    }

    .shipping-details span {
      color: var(--color-muted);
    }
  </style>
  