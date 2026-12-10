# Teleprompter com Controle Remoto

O celular mostra o texto e grava; o computador controla tudo à distância
(começar, pausar, câmera, gravação, salvar/descartar). Duas versões do mesmo
projeto:

## `node/` — versão portátil (recomendada para usar fora do Muse)

Zero dependências, só Node.js 18+. O servidor é `server.js` e o aplicativo
inteiro é `public/index.html`.

```bash
cd node
node server.js
```

- Computador: `http://localhost:3000` → "Sou o computador"
- Celular (mesma Wi-Fi): `http://<IP-do-computador>:3000` → "Sou o celular"

A câmera do celular só funciona em HTTPS na rede local. Se existirem
`cert.pem` e `key.pem` na pasta, o servidor sobe em HTTPS automaticamente.
Ver o `node/README.md` completo (criação do certificado autoassinado incluída).

> Esta versão é um retrato de 2026-12-10 e não inclui as correções feitas
> depois no artefato do Muse (upload automático do take para o servidor,
> "Vídeos salvos" no painel do computador, proteção do "Gravar de novo").
> Para essas, ver `muse-artifact/`.

## `muse-artifact/` — versão com controle remoto (código-fonte)

Código-fonte da versão que roda como espaço no Muse: cliente React
(`client/src/App.tsx`), servidor com ações (`server/src/actions.ts`) e
migrações Drizzle (`drizzle/`). Inclui upload automático do take para o
servidor ao parar a gravação e a seção "Vídeos salvos" no painel do
computador, com Assistir e Baixar.

Não inclui: `node_modules/`, banco de dados (`app.db`), vídeos gravados
(`blobs/`), builds gerados (`dist/`) nem credenciais. Para rodar, é preciso
o ambiente de build do artefato (Bun + TypeScript).

## Preferências de gravação (decididas pelo Alexandre)

- Telefone deitado (paisagem), para cortar depois na edição.
- Linha de leitura ativa no topo da tela, junto à lente da câmera.
- Prévia da câmera embaixo à direita, com o apresentador em pé (não de lado).
- Iniciar/pausar/salvar/descartar controlados pelo mouse do computador.
- Camisa social (não camiseta) nas gravações.
