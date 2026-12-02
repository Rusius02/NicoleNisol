import {
  collection,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import { getFirebaseServices } from '@/infrastructure/firebase/firebase';

export const orderService = {
  async getMine(userId) {
    const { db } = getFirebaseServices();
    const snapshot = await getDocs(query(
      collection(db, 'orders'),
      where('userId', '==', userId),
      limit(50),
    ));

    return snapshot.docs
      .map((order) => ({ id: order.id, ...order.data() }))
      .sort((left, right) => (
        (right.createdAt?.toMillis() || 0) - (left.createdAt?.toMillis() || 0)
      ));
  },
};
