// Set this to the HTTPS backend origin for builds outside USB development.
const deployedOrigin = '';
export const apiOrigin = deployedOrigin || (__DEV__ ? 'http://127.0.0.1:3000' : 'https://apivibelocom.vercel.app');
