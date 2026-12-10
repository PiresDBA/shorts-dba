// Teleprompter com Controle Remoto — servidor Node.js sem dependências.
// Serve a página (public/index.html) e a API de controle remoto.
// Uso: node server.js  (porta 3000 por padrão, ou PORT=3000 node server.js)
//
// HTTPS: se existirem os arquivos cert.pem e key.pem nesta mesma pasta,
// o servidor sobe em HTTPS automaticamente (necessário para a câmera
// funcionar no celular pela rede local). Veja o README.md.

const http = require('http');
const https = require('https');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = parseInt(process.env.PORT || '3000', 10);
const PUBLIC_DIR = path.join(__dirname, 'public');

// ---------- Estado em memória (sem banco de dados) ----------
const DEFAULT_SCRIPT = `Seu sistema está lento e a primeira ideia é comprar uma máquina nova? Calma.

Quando alguém chega ao médico com febre, ele não opera: pede um exame. No banco de dados é igual.

Existe um relatório, o AWR, que funciona como um exame de sangue: mostra onde o banco perde tempo. Esperando o disco? Esperando outra tarefa? Ou uma conta refeita sem necessidade?

Em poucas horas eu sei onde está o problema.

E em muitos casos, não é a máquina. Comprar hardware é gastar dinheiro sem resolver nada.

Se o seu sistema está lento, me manda no DM a palavra DIAGNÓSTICO.`;

let state = {
  script: DEFAULT_SCRIPT,
  speed: 40, // px por segundo
  fontSize: 48, // px
  mirror: false,
};

let commands = []; // fila de comandos { id, type, ... }
let nextId = 1;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function sendJson(res, obj, status = 200) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function serveStatic(req, res) {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.join(PUBLIC_DIR, urlPath);
  // Proteção contra path traversal: só serve arquivos dentro de public/
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream',
      'Content-Length': data.length,
    });
    res.end(data);
  });
}

async function handler(req, res) {
  try {
    const url = new URL(req.url, 'http://localhost');

    // GET /api/poll?lastId=N — comandos novos desde N (o celular consulta a cada 600 ms)
    if (url.pathname === '/api/poll' && req.method === 'GET') {
      const lastId = parseInt(url.searchParams.get('lastId') || '0', 10) || 0;
      const list = commands.filter((c) => c.id > lastId);
      return sendJson(res, { commands: list, lastId: nextId - 1 });
    }

    // POST /api/command { type, ... } — enfileira um comando para o celular
    // Tipos: start, pause, restart, camera_on, camera_off, record_start,
    //        record_stop, settings, script
    if (url.pathname === '/api/command' && req.method === 'POST') {
      let data = {};
      try {
        data = JSON.parse(await readBody(req));
      } catch (e) {
        return sendJson(res, { error: 'JSON inválido' }, 400);
      }
      if (!data.type) return sendJson(res, { error: 'type é obrigatório' }, 400);
      const cmd = { id: nextId++, ...data, ts: Date.now() };
      commands.push(cmd);
      if (commands.length > 200) commands = commands.slice(-200);
      return sendJson(res, { ok: true, id: cmd.id });
    }

    // GET /api/state — estado compartilhado (texto, velocidade, tamanho da letra, espelho)
    if (url.pathname === '/api/state' && req.method === 'GET') {
      return sendJson(res, state);
    }

    // POST /api/state { script?, speed?, fontSize?, mirror? } — atualiza o estado
    if (url.pathname === '/api/state' && req.method === 'POST') {
      let data = {};
      try {
        data = JSON.parse(await readBody(req));
      } catch (e) {
        return sendJson(res, { error: 'JSON inválido' }, 400);
      }
      state = { ...state, ...data };
      return sendJson(res, { ok: true, state });
    }

    if (req.method === 'GET') return serveStatic(req, res);
    res.writeHead(404);
    return res.end('Not found');
  } catch (e) {
    console.error(e);
    return sendJson(res, { error: 'Erro interno' }, 500);
  }
}

function lanAddresses() {
  const out = [];
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const a of ifaces[name]) {
      if (a.family === 'IPv4' && !a.internal) out.push(a.address);
    }
  }
  return out;
}

function start() {
  const certPath = path.join(__dirname, 'cert.pem');
  const keyPath = path.join(__dirname, 'key.pem');
  const useHttps = fs.existsSync(certPath) && fs.existsSync(keyPath);
  const onRequest = (req, res) => {
    handler(req, res).catch((e) => {
      console.error(e);
      sendJson(res, { error: 'Erro interno' }, 500);
    });
  };
  const server = useHttps
    ? https.createServer({ cert: fs.readFileSync(certPath), key: fs.readFileSync(keyPath) }, onRequest)
    : http.createServer(onRequest);

  server.listen(PORT, () => {
    const proto = useHttps ? 'https' : 'http';
    console.log(`Teleprompter rodando em ${proto}://localhost:${PORT}`);
    for (const ip of lanAddresses()) {
      console.log(`Na rede local (celular): ${proto}://${ip}:${PORT}`);
    }
    if (!useHttps) {
      console.log(
        'HTTP: a câmera só funciona em localhost. Para usar a câmera no celular, crie cert.pem/key.pem (veja o README) e reinicie.'
      );
    }
  });
}

start();
