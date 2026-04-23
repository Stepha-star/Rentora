window.RentoraApp = (() => {
    const firebaseConfig = {
        apiKey: "AIzaSyDqp19gtUKF2Fx2kRss733-zLtJpVCyyY8",
        authDomain: "rentora-cd3d7.firebaseapp.com",
        projectId: "rentora-cd3d7",
        storageBucket: "rentora-cd3d7.appspot.com"
    };

    // Initialize once
    const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(firebaseConfig);

    return {
        getApp: () => app,
        getAuth: () => firebase.auth(),
        getDB: () => firebase.firestore(),
        getStorage: () => firebase.storage ? firebase.storage() : null
    };
})();
