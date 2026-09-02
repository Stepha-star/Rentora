const RentoraApp = (function() {
    /**
     * A centralized error handler. In a real production app, this could be
     * expanded to log errors to a remote service like Sentry or Firebase Crashlytics.
     * @param {string} context - The context of the error (e.g., 'Firebase Init').
     * @param {Error} error - The error object.
     */
    function handleError(context, error, isUserVisible = false) {
        console.error(`[RentoraApp Error] in ${context}:`, error);

        // If the error is auth/operation-not-allowed, it's almost always because the
        // sign-in method is disabled in the Firebase console.
        if (error.code === 'auth/operation-not-allowed') {
            alert('Authentication Error: The Email/Password sign-in method is not enabled. Please enable it in the Firebase Console -> Authentication -> Sign-in method.');
        } else if (isUserVisible) {
            alert(`Error: ${error.message}`);
        }
    }

    // Replace with your Firebase project's configuration object.
    // You can find this in the Firebase console:
    // Project settings > General > Your apps > Web app > Firebase SDK snippet > Config
    const firebaseConfig = {
      apiKey: "AIzaSyDqp19gtUKF2Fx2kRss733-zLtJpVCyyY8",
      authDomain: "rentora-cd3d7.firebaseapp.com",
      databaseURL: "https://rentora-cd3d7-default-rtdb.firebaseio.com",
      projectId: "rentora-cd3d7",
      storageBucket: "rentora-cd3d7.appspot.com",
      messagingSenderId: "88770046073",
      appId: "1:88770046073:web:2e1eb7294700d8232a4ca8"
    };

    let isConfigValid = true;
    // Check if placeholder values are still there.
    if (firebaseConfig.apiKey.startsWith("AIzaS...") || firebaseConfig.projectId === "rentora-project") {
        console.warn("Firebase config contains placeholder values. The app will not connect to Firebase correctly.");
        isConfigValid = false;
    }

    // --- Cloudinary Endpoint ---
    // ❗ IMPORTANT: You must deploy your 'cloudinary_upload_server' and replace the placeholder URL below.
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const CLOUDINARY_PRODUCTION_URL = 'https://rentora-backend-3pyq.onrender.com/api/cloudinary/upload'; // Production upload service
    const CLOUDINARY_ENDPOINT = isLocal ? 'http://localhost:3001/api/cloudinary/upload' : CLOUDINARY_PRODUCTION_URL;

    if (!isLocal && CLOUDINARY_PRODUCTION_URL.includes('your-cloudinary-server-url')) {
        console.error("CRITICAL: Cloudinary endpoint is not configured for production. Image uploads will fail on the live site.");
        isConfigValid = false;
    }

    let app = null;
    try {
        // Only initialize if the config is valid and firebase is available.
        if (isConfigValid && typeof firebase !== 'undefined' && typeof firebase.initializeApp === 'function') {
            app = firebase.initializeApp(firebaseConfig);
        } else if (!isConfigValid) {
            throw new Error("Firebase configuration is incomplete or contains placeholder values.");
        } else {
            throw new Error("Firebase SDK is not loaded. Check the script tags in your HTML.");
        }
    } catch (e) {
        // Fallback for already initialized app in some contexts
        if (e.code === 'app/duplicate-app') {
            app = firebase.app();
        } else {
            // Make the error highly visible to the user/developer.
            // This is critical for signup/login pages where nothing would appear to work.
            handleError('Initialization', e, true);
        }
    }

    function getService(serviceName, factoryFn) {
        if (!app) throw new Error(`Firebase is not initialized. Cannot get ${serviceName}.`);
        return factoryFn();
    }

    return {
        isReady: () => !!app,
        getAuth: () => getService('Authentication', () => firebase.auth()),
        getDB: () => getService('Firestore', () => firebase.firestore()),
        getStorage: () => getService('Storage', () => firebase.storage()),
        handleError: handleError, // Expose the error handler
        getCloudinaryEndpoint: () => CLOUDINARY_ENDPOINT,
    };
})();