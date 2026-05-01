//it runs seperately from react app so normal imports not works here and also needs firebaseconfig again 
importScripts("https://www.gstatic.com/firebasejs/12.12.1/firebase-app-compat.js");//gives firebase object
importScripts("https://www.gstatic.com/firebasejs/12.12.1/firebase-messaging-compat.js");//loads firebase messaging


//identify the specific firebase project
const firebaseConfig = {
  apiKey: "AIzaSyBv4Y9VzFsZLlAKQgKM_ZmwBoukFSTc1X4",
  authDomain: "react-notifications-6b097.firebaseapp.com",
  projectId: "react-notifications-6b097",
  storageBucket: "react-notifications-6b097.firebasestorage.app",
  messagingSenderId: "892532045316",
  appId: "1:892532045316:web:300b6dc154bda387cfa751",
  measurementId: "G-03THD6G8PD"
};


  firebase.initializeApp(firebaseConfig);//initialize firebase inside service worker
  const messaging = firebase.messaging();//This creates a Firebase Messaging instance inside the service worker.
  // messaging object is used to listen for background push messages.


  //this used callback for background messages
  //When Firebase sends a push notification and app is in the background, this function runs.
  //payload contains data from firebase
  messaging.onBackgroundMessage((payload) => {
    console.log("Received background message ", payload);
    const notificationTitle = payload.notification.title || "";
    const notificationOptions = {
      body: payload.notification.body || "",
      icon: payload.notification.icon || "/icons.svg",
     
    };

    self.registration.showNotification(notificationTitle, notificationOptions);

    //self.registration means the current registered service worker.
    //showNotification() tells the browser Display a notification using this title and these options

  });
