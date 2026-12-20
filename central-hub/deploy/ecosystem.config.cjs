// PM2 Process Manager Config for running all 3 services on 1 DigitalOcean Droplet
// Build first: `npm run build:all` (in image-studio) and `npm run build` (in recap-studio)
// Start on server: `pm2 start central-hub/deploy/ecosystem.config.cjs && pm2 save && pm2 startup`
module.exports = {
  apps: [
    {
      name: "showcare-central-hub",
      script: "dist/central-hub.cjs",
      cwd: "/var/www/image-studio",
      env: {
        NODE_ENV: "production",
        CENTRAL_PORT: 4000,
        COOKIE_DOMAIN: ".show-ai-studio.com",
        PUBLIC_RECAP_URL: "https://recap.show-ai-studio.com",
        PUBLIC_IMAGE_URL: "https://image.show-ai-studio.com",
        INTERNAL_RECAP_URL: "http://127.0.0.1:3000",
        INTERNAL_IMAGE_URL: "http://127.0.0.1:3001",
        ALLOWED_ORIGINS: "https://recap.show-ai-studio.com,https://image.show-ai-studio.com,https://auth.show-ai-studio.com"
        // Set DATABASE_URL, CENTRAL_JWT_SECRET, ADMIN_INITIAL_PASSWORD in /var/www/image-studio/.env
      }
    },
    {
      name: "showcare-image-studio",
      script: "dist/server.cjs",
      cwd: "/var/www/image-studio",
      env: {
        NODE_ENV: "production",
        PORT: 3001,
        APP_URL: "https://image.show-ai-studio.com",
        CENTRAL_ADMIN_URL: "https://auth.show-ai-studio.com/admin",
        CENTRAL_HUB_INTERNAL_URL: "http://127.0.0.1:4000",
        REQUIRE_CENTRAL_AUTH: "true",
        ALLOWED_ORIGINS: "https://recap.show-ai-studio.com,https://image.show-ai-studio.com,https://auth.show-ai-studio.com"
      }
    },
    {
      name: "showcare-recap-studio",
      script: "npm",
      args: "start",
      cwd: "/var/www/recap-studio",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        CENTRAL_AUTH_INTERNAL_URL: "http://127.0.0.1:4000"
      }
    }
  ]
};
