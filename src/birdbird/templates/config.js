/**
 * birdbird Web Viewer Configuration
 *
 * IMPORTANT: You must edit this file before deploying the viewer.
 * Replace the placeholder values below with your actual site information.
 */

// Only set config if not already defined (allows config.local.js to take precedence)
if (typeof window.BIRDBIRD_CONFIG === 'undefined') {
  window.BIRDBIRD_CONFIG = {
  // REQUIRED: Your R2/S3 bucket public URL
  // Find this in your Cloudflare R2 dashboard under Settings → Public Access
  // Example: 'https://pub-abc123def456.r2.dev' (rate-limited; fine for testing only)
  // Production: a custom bucket domain, or a same-origin path such as '/media'
  // served by a Worker with an R2 binding (see README)
  r2BaseUrl: 'https://REPLACE-WITH-YOUR-BUCKET.r2.dev',

  // Site title displayed in header and browser tab
  siteName: 'Bird Feeder Highlights',

  // Subtitle shown under the site title
  // Example: 'Bristol, UK • Automated bird activity highlights'
  siteSubtitle: 'Your Location • Automated bird activity highlights from motion-triggered clips',

  // Optional: Analytics code snippet (leave empty if not using analytics)
  // Example: Umami Cloud, Google Analytics, Plausible, etc.
  // This will be injected at the end of <body>
  analytics: '',

  // Optional: endpoint that receives frontend error reports as JSON POSTs
  // (fields: level, errortype, url, errortext). Leave empty to disable.
  // Example: '/ferrtrap/stamp' (relayed by a Worker; see README)
  errorReportUrl: ''
  };
}
