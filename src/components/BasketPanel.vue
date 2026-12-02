<template>
    <v-card>
      <v-card-title>Panier</v-card-title>
      <v-list>
        <v-list-item v-for="item in uniqueItems" :key="item.id">

        <v-list-item-content>
                  <!-- Avatar avec l'image du livre -->
        <v-list-item-avatar>
          <v-img style="max-height: 250px;" :src="item.imageUrl" alt="Image du livre" />
        </v-list-item-avatar>
          <v-list-item-title>
            {{ item.title }} ({{ item.count }} fois)
          </v-list-item-title>
        </v-list-item-content>

        <v-list-item-action>
          <v-btn icon="mdi-delete-outline" aria-label="Retirer du panier" @click="removeItem(item.id)"></v-btn>
        </v-list-item-action>
      </v-list-item>

      </v-list>
      <v-card-actions>
      <v-btn color="primary" @click="validateBasket">Valider mon panier</v-btn>
    </v-card-actions>
    </v-card>
  </template>
  
  <script>
  import { mapState, mapMutations } from 'vuex';
  import { groupBasketItems } from '@/utils/basketHelper.js';
  
  export default {
    computed: {
      ...mapState({
        basketItems: state => state.basket.items 
      }),
      uniqueItems() {
        const grouped = groupBasketItems(this.basketItems);
        return grouped.map(item => ({
          id: item.id,
          title: item.title,
          count: item.quantity,
          totalPrice: item.totalPrice,
          imageUrl: item.coverImagePath,
          description: item.description
        }));
      },
    },
    methods: {
      ...mapMutations({
        removeFromBasketMutation: 'removeFromBasket' 
      }),
      removeItem(id) {
        this.removeFromBasketMutation(id);
      },
      validateBasket() {
      this.$router.push('/checkout'); 
    }
    }
  };
  </script>
  