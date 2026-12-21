// Base URL of the Node/Express backend.
// Locally this falls back to http://localhost:5000. When deploying, set
// REACT_APP_API_URL (e.g. https://api.speakingsouls.in) before `npm run build`.
export const API_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5000').replace(/\/$/, '');

// Placeholder content (sample artists / testimonials) is shown only while
// developing, never in a production build.
export const SHOW_PLACEHOLDERS = process.env.NODE_ENV !== 'production';
