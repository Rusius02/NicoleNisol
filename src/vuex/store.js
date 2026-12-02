import { createStore } from 'vuex';
import createPersistedState from 'vuex-persistedstate';

const store = createStore({
  state: {
    basket: {
      items: [] // Initial basket items
    }
  },
  mutations: {
    // Mutation to add an item to the basket
    addToBasket(state, item) {
      state.basket.items.push(item);
    },
    // Mutation to remove an item from the basket
    removeFromBasket(state, bookId) {
      state.basket.items = state.basket.items.filter(item => item.id !== bookId);
    }
    // Add more mutations as needed
  },
  plugins: [
    createPersistedState({
      storage: window.localStorage, // Use localStorage to persist
    }),
  ],
});

export default store;
