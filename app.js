/*

* Rentora Firebase Application
* ---
* Initializes Firebase once and exposes
* the services required by the Rentora app.
  */

window.RentoraApp = (() => {

// --------------------------------------------------
// FIREBASE CONFIGURATION
// --------------------------------------------------

const firebaseConfig = {

    apiKey: "AIzaSyDqp19gtUKF2Fx2kRss733-zLtJpVCyyY8",

    authDomain:
        "rentora-cd3d7.firebaseapp.com",

    databaseURL:
        "https://rentora-cd3d7-default-rtdb.firebaseio.com",

    projectId:
        "rentora-cd3d7",

    storageBucket:
        "rentora-cd3d7.appspot.com",

    messagingSenderId:
        "88770046073",

    appId:
        "1:88770046073:web:2e1eb7294700d8232a4ca8"
};


// --------------------------------------------------
// FIREBASE INITIALIZATION
// --------------------------------------------------

let app;

try {

    if (firebase.apps.length > 0) {

        app = firebase.app();

    } else {

        app = firebase.initializeApp(firebaseConfig);
    }

    console.log(
        "Rentora Firebase initialized successfully."
    );

} catch (error) {

    console.error(
        "Rentora Firebase initialization failed:",
        error
    );
}


// --------------------------------------------------
// FIREBASE SERVICES
// --------------------------------------------------

function getApp() {

    return app;
}


function getAuth() {

    if (!app) {
        console.error(
            "Firebase app is not initialized."
        );

        return null;
    }

    return firebase.auth();
}


function getDB() {

    if (!app) {
        console.error(
            "Firebase app is not initialized."
        );

        return null;
    }

    return firebase.firestore();
}


function getStorage() {

    /*
     * Firebase Storage is optional.
     *
     * If firebase-storage.js has not been loaded,
     * this returns null instead of crashing the app.
     */

    if (
        typeof firebase !== "undefined" &&
        typeof firebase.storage === "function"
    ) {

        return firebase.storage();
    }

    return null;
}


// --------------------------------------------------
// ERROR HANDLER
// --------------------------------------------------

function handleError(
    operation,
    error,
    showAlert = false
) {

    console.error(
        `[Rentora ${operation} Error]`,
        error
    );

    let message =
        "An unexpected error occurred.";

    if (error && error.code) {

        switch (error.code) {

            case "auth/email-already-in-use":
                message =
                    "This email is already registered.";
                break;

            case "auth/invalid-email":
                message =
                    "Please enter a valid email address.";
                break;

            case "auth/user-not-found":
                message =
                    "No account was found with this email.";
                break;

            case "auth/wrong-password":
                message =
                    "Incorrect password.";
                break;

            case "auth/invalid-credential":
                message =
                    "Incorrect email or password.";
                break;

            case "auth/weak-password":
                message =
                    "Password is too weak. Use at least 6 characters.";
                break;

            case "auth/network-request-failed":
                message =
                    "Network error. Check your internet connection.";
                break;

            case "auth/too-many-requests":
                message =
                    "Too many attempts. Please try again later.";
                break;

            case "permission-denied":
                message =
                    "Firebase permission denied. Check your Firestore security rules.";
                break;

            default:
                if (error.message) {
                    message = error.message;
                }
        }
    } else if (error && error.message) {

        message = error.message;
    }


    if (showAlert) {

        alert(
            `${operation} failed.\n\n${message}`
        );
    }

    return message;
}


// --------------------------------------------------
// CLOUDINARY
// --------------------------------------------------

function getCloudinaryEndpoint() {
    const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
    const productionUrl = "https://rentora-backend-3pyq.onrender.com/api/cloudinary/upload";
    return isLocal ? "http://localhost:3001/api/cloudinary/upload" : productionUrl;
}


// --------------------------------------------------
// PUBLIC API
// --------------------------------------------------

return {
    isReady: () => !!app,
    getApp,
    getAuth,
    getDB,
    getStorage,
    getCloudinaryEndpoint,
    handleError
};

})();
