// Always point to the Render backend.
// VITE_API_URL can override this in any environment (set in Vercel dashboard or local .env).
export const API_BASE = import.meta.env.VITE_API_URL || 'https://faculty-milestone-manager.onrender.com';
