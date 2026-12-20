// The app's screens. Any other path that isn't a file answers 404 (with the app's not-found page).
// Same list as services/pages.ts and public/sitemap.xml; tests/routes.test.ts fails if they differ.
export const APP_ROUTES = /^\/(|journal|companion|mindful|library|progress|settings|about|your-data)\/?$/;
