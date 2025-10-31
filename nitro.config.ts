import { defineNitroConfig } from 'nitro/config'

export default defineNitroConfig({
  srcDir: 'src/server',
  experimental: {
    tasks: true,
  },
  scheduledTasks: {
    // Run cache cleanup every day at 3 AM
    '0 3 * * *': ['cache:cleanup'],
  },
})
