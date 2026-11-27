module.exports = { reactStrictMode: true, distDir: process.env.NEXT_DIST || '.next', experimental: { serverComponentsExternalPackages: ['bcryptjs', 'xlsx', 'pg', '@electric-sql/pglite'] } };
