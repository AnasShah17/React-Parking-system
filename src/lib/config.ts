// Configuration constants from environment variables

export const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost/Pms/backend/public/api',
  socketUrl: import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000',
  nodeEnv: import.meta.env.VITE_NODE_ENV || 'development',
};

// Validate required environment variables
const requiredEnvVars = ['VITE_API_BASE_URL'];

const missingEnvVars = requiredEnvVars.filter(envVar => !import.meta.env[envVar]);

if (missingEnvVars.length > 0 && config.nodeEnv === 'production') {
  console.error('Missing required environment variables:', missingEnvVars);
  throw new Error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
}

export default config;
