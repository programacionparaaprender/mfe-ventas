// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

let domain = '';
let clientId = ''

export const environment = {
  production: false,
  AUTH0:{
    DOMAIN: domain,
    CLIENTID: clientId
  },
  firebaseConfig:{
        apiKey: "AIzaSyAxGUxcFMFIKCaUm17Yif6j81o32FjZMy4",
        authDomain: "marketplace-5c40e.firebaseapp.com",
        projectId: "marketplace-5c40e",
        storageBucket: "marketplace-5c40e.firebasestorage.app",
        storageBucketN: "marketplace-5c40e.appspot.com",
        messagingSenderId: "223159327377",
        appId: "1:223159327377:web:5ec088f8eb5b8b130dbd30"
    },
    firebase: { // Es común anidarlo bajo una propiedad 'firebase'
        apiKey: "AIzaSyAxGUxcFMFIKCaUm17Yif6j81o32FjZMy4",
        authDomain: "marketplace-5c40e.firebaseapp.com",
        projectId: "marketplace-5c40e",
        storageBucket: "marketplace-5c40e.firebasestorage.app", // Usa solo este
        messagingSenderId: "223159327377",
        appId: "1:223159327377:web:5ec088f8eb5b8b130dbd30"
    }
};
