// In dev mode, use empty string so requests go through Vite's dev server proxy (/api -> localhost:3000)
// In production, use empty string for same-origin requests, or VITE_API_URL if configured
export const API_BASE = import.meta.env.VITE_API_URL || '';
