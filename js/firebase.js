import{initializeApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import{getFirestore}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import{getAuth}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import{CFG}from"./config.js";
const app=initializeApp(CFG.fb);export const db=getFirestore(app),auth=getAuth(app);
