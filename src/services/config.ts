// Set this to the HTTPS backend origin for builds outside USB development.
const deployedOrigin = '';
export const apiOrigin = deployedOrigin || (__DEV__ ? 'https://apivibelocom.vercel.app' : '');
