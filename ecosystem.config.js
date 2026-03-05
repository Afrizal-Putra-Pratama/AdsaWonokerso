module.exports = {
  apps: [{
    name: 'aduan-desa-frontend',
    script: 'npx',
    args: 'serve -s build -l 3000 --single',
    cwd: '/var/www/aduan-desa-frontend',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G'
  }]
}
