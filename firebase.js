import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyABq_XYjLYqq4hZEW_k3ueP1dQNeYtY6yk",
  authDomain: "innings-lab.firebaseapp.com",
  projectId: "innings-lab",
  storageBucket: "innings-lab.firebasestorage.app",
  messagingSenderId: "67834429135",
  appId: "1:67834429135:web:8861ded033cd3d0fac01ba"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
