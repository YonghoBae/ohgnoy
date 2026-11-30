// next.config.js
module.exports = {
    images: {
      domains: ['raw.githubusercontent.com'],
    },
    // Old links to removed routes.
    async redirects() {
      return [
        { source: '/portfolio', destination: '/portfolio-pdf', permanent: true },
        { source: '/studys/:path*', destination: 'https://ohgnoy-digitalgarden.vercel.app/', permanent: true },
      ];
    },
  };
