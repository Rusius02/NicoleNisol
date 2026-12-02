import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getFirebaseServices, isFirebaseConfigured } from '@/infrastructure/firebase/firebase';

const authService = {
  async register(profile, password) {
    const { auth, db } = getFirebaseServices();
    const firstName = (profile.firstName || '').trim();
    const lastName = (profile.lastName || '').trim();
    const email = (profile.email || '').trim().toLowerCase();
    if (!firstName || !lastName || !email) {
      throw new Error('Veuillez renseigner votre prénom, votre nom et une adresse e-mail.');
    }

    const credential = await createUserWithEmailAndPassword(auth, email, password);
    const displayName = `${firstName} ${lastName}`;

    try {
      await updateProfile(credential.user, { displayName });
      await setDoc(doc(db, 'userProfiles', credential.user.uid), {
        firstName,
        lastName,
        email,
        role: 'customer',
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        await deleteUser(credential.user);
      } catch (cleanupError) {
        throw new Error(`${error.message} Le compte incomplet n’a pas pu être annulé : ${cleanupError.message}`);
      }
      throw error;
    }

    await authService.sendVerificationEmail(credential.user);
    return credential.user;
  },

  async login(email, password) {
    const { auth } = getFirebaseServices();
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return credential.user;
  },

  async logout() {
    const { auth } = getFirebaseServices();
    await signOut(auth);
  },

  async sendVerificationEmail(user) {
    const actionCodeSettings = {
      url: `${window.location.origin}/account`,
      handleCodeInApp: false,
    };
    await sendEmailVerification(user, actionCodeSettings);
  },

  async resendVerificationEmail() {
    const user = await authService.getCurrentUser();
    if (!user) throw new Error('Connectez-vous pour renvoyer le lien de vérification.');
    if (user.emailVerified) return;
    await authService.sendVerificationEmail(user);
  },

  async sendPasswordReset(email) {
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!normalizedEmail) throw new Error('Saisissez votre adresse e-mail.');
    const { auth } = getFirebaseServices();
    await sendPasswordResetEmail(auth, normalizedEmail, {
      url: `${window.location.origin}/account`,
      handleCodeInApp: false,
    });
  },

  async refreshCurrentUser() {
    const user = await authService.getCurrentUser();
    if (!user) return null;
    await reload(user);
    await user.getIdToken(true);
    return user;
  },

  async getCurrentUser() {
    if (!isFirebaseConfigured()) return null;
    const { auth } = getFirebaseServices();
    await auth.authStateReady();
    return auth.currentUser;
  },

  async isAdmin() {
    const { auth } = getFirebaseServices();
    await auth.authStateReady();
    if (!auth.currentUser) return false;
    const token = await auth.currentUser.getIdTokenResult();
    return token.claims.admin === true;
  },

  subscribe(onChange, onError) {
    if (!isFirebaseConfigured()) {
      onChange(null);
      return () => {};
    }
    return onAuthStateChanged(getFirebaseServices().auth, onChange, onError);
  },

  clearLegacySession() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
  },
};

export default authService;
