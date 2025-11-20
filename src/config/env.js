export const cfg = {
  PORT: process.env.PORT || 3000,
  BASE_URL: process.env.BASE_URL,
  FRONTEND_AFTER_LINK: process.env.FRONTEND_AFTER_LINK || "http://localhost:4000/linked",
  FITBIT_CLIENT_ID: process.env.FITBIT_CLIENT_ID,
  FITBIT_CLIENT_SECRET: process.env.FITBIT_CLIENT_SECRET,
  FITBIT_SCOPES: process.env.FITBIT_SCOPES
    || "profile activity heartrate sleep oxygen_saturation respiratory_rate temperature",
  COOKIE_SECRET: process.env.COOKIE_SECRET || "dev-secret",
};