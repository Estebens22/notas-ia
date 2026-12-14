'use strict';

// Ejerce una app Express EN PROCESO sin abrir sockets:
// usa un servidor http efímero en memoria vía inject manual.
// Implementado con http.IncomingMessage/ServerResponse simulados
// a través de la propia app como handler (app(req,res)).

const http = require('http');

// Hace una petición real contra la app usando un servidor que escucha
// en un puerto efímero de loopback SOLO si se permite; si el sandbox
// rechaza sockets, cae a inyección en memoria.
function request(app, method, pathname, { body, raw, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const payload = raw != null ? raw : (body != null ? JSON.stringify(body) : undefined);
    const hdrs = { ...headers };
    if (payload != null && !hdrs['content-type']) hdrs['content-type'] = 'application/json';

    const server = http.createServer(app);
    server.on('error', (err) => {
      // Sandbox puede rechazar bind: caer a inyección en memoria.
      injectInMemory(app, method, pathname, payload, hdrs).then(resolve, reject);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      const req = http.request({ host: '127.0.0.1', port, method, path: pathname, headers: hdrs }, (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          server.close();
          let json = null;
          try { json = data ? JSON.parse(data) : null; } catch { /* no json */ }
          resolve({ status: res.statusCode, text: data, json });
        });
      });
      req.on('error', reject);
      if (payload != null) req.write(payload);
      req.end();
    });
  });
}

// Fallback: construye req/res falsos y llama app(req,res) directo.
function injectInMemory(app, method, pathname, payload, headers) {
  return new Promise((resolve) => {
    const { Readable } = require('stream');
    const req = new Readable({ read() {} });
    req.method = method;
    req.url = pathname;
    req.headers = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
    if (payload != null) { req.push(payload); }
    req.push(null);

    let statusCode = 200;
    const chunks = [];
    const res = {
      statusCode: 200,
      _headers: {},
      setHeader(k, v) { this._headers[k.toLowerCase()] = v; },
      getHeader(k) { return this._headers[k.toLowerCase()]; },
      removeHeader(k) { delete this._headers[k.toLowerCase()]; },
      writeHead(code, hdrs) { statusCode = code; this.statusCode = code; if (hdrs) Object.assign(this._headers, hdrs); },
      write(c) { if (c) chunks.push(Buffer.from(c)); return true; },
      end(c) {
        if (c) chunks.push(Buffer.from(c));
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = text ? JSON.parse(text) : null; } catch { /* */ }
        resolve({ status: this.statusCode || statusCode, text, json });
      },
      on() {}, once() {}, emit() {},
    };
    app(req, res);
  });
}

module.exports = request;
