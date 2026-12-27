// Start Spider so teammates on the same network can join: npm run tim -- /path/to/project
import { networkInterfaces } from "node:os";
const ip = Object.values(networkInterfaces()).flat().find((i) => i.family === "IPv4" && !i.internal)?.address;
process.env.SPIDER_HOST ??= "0.0.0.0";
if (ip) process.env.SPIDER_PUBLIC ??= `http://${ip}:${process.env.SPIDER_PORT ?? 4747}`;
await import("../packages/local-daemon/src/server.ts");
