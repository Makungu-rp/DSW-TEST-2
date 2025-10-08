
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';


const firebaseConfig = {
  apiKey: "AIzaSyDGimd-UC3jNDC2Qv1iRaPPnenfXDUlqfo",
  authDomain: "shopez-65e62.firebaseapp.com",
  databaseURL: "https://shopez-65e62-default-rtdb.firebaseio.com", 
  projectId: "shopez-65e62",
  storageBucket: "shopez-65e62.appspot.com",
  messagingSenderId: "391258718177",
  appId: "1:391258718177:web:30e28a36c672d77a43dca0"
};

const app = initializeApp(firebaseConfig);


export const auth = getAuth(app);
export const db = getDatabase(app);
