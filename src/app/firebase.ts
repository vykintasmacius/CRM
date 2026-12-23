import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

export const firebaseConfig = {
  apiKey: 'AIzaSyCQmcndUeSvud6qAQG8rn5hcU2IqD3uzFY',
  authDomain: 'mini-crm-ea147.firebaseapp.com',
  databaseURL: 'https://mini-crm-ea147-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'mini-crm-ea147',
  storageBucket: 'mini-crm-ea147.firebasestorage.app',
  messagingSenderId: '605704414591',
  appId: '1:605704414591:web:abacfad9bef6852afe664a',
};

export const auth = getAuth(initializeApp(firebaseConfig));
