// Redirect after SDK serialization and signing. Disallow all external sockets.
import { syncBuiltinESMExports } from "node:module";
import http from "node:http";
import https from "node:https";
import net from "node:net";
for (const k of Object.keys(process.env))
  if (/_proxy$/i.test(k)) delete process.env[k];
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const opts = Array.isArray(args[0]) ? args[0][0] : args[0];
  if (!["127.0.0.1", "::1"].includes(opts.host))
    throw new Error("Offline test attempted external connection");
  return connect.apply(this, args);
};
https.request = (opts, cb) => {
  return http.request(
    {
      method: opts.method,
      hostname: "127.0.0.1",
      port: process.env.MOCK_PORT,
      path: opts.path,
      headers: { ...opts.headers, "x-original-host": opts.hostname },
    },
    cb,
  );
};
syncBuiltinESMExports();
