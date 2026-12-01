module.exports = {
  apps: [
    {
      name: "blendlines",
      cwd: "/var/www/blended-lines",
      script: ".next/standalone/server.js",
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: 3007,
        HOSTNAME: "0.0.0.0",
        NODE_OPTIONS: "--max-old-space-size=150 --max-semi-space-size=32 --expose-gc",
        LD_PRELOAD: "/usr/lib/x86_64-linux-gnu/libjemalloc.so.2",
      },
      instances: 1,
      autorestart: true,
      max_memory_restart: "200M",
    },
  ],
};
