import { initializeApp } from "firebase/app";
import { getMessaging } from "firebase/messaging";


const firebaseConfig = {
  apiKey: "AIzaSyBv4Y9VzFsZLlAKQgKM_ZmwBoukFSTc1X4",
  authDomain: "react-notifications-6b097.firebaseapp.com",
  projectId: "react-notifications-6b097",
  storageBucket: "react-notifications-6b097.firebasestorage.app",
  messagingSenderId: "892532045316",
  appId: "1:892532045316:web:300b6dc154bda387cfa751",
  measurementId: "G-03THD6G8PD"
};



export const app = initializeApp(firebaseConfig);
export const messaging = getMessaging(app);


