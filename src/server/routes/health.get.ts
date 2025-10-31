import { defineHandler } from "nitro/h3";

export default defineHandler(() => {
  return {
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "ipx-server",
    uptime: process.uptime(),
  };
});
