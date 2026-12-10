# Teleprompter com Controle Remoto (Node.js)

Versão portátil do teleprompter: o **celular** mostra o texto e grava, e o **computador** controla tudo à distância (começar, pausar, câmera, gravação). Não precisa instalar nada — é só Node.js puro, sem `npm install` e sem banco de dados.

## Como rodar

Pré-requisito: Node.js 18 ou mais recente instalado.

```bash
cd teleprompter-node
node server.js
```

Ou, se preferir:

```bash
npm start
```

O servidor sobe na porta **3000** por padrão. Para outra porta:

```bash
PORT=8080 node server.js
```

## Como abrir

### No computador

Abra no navegador:

```
http://localhost:3000
```

Escolha **"Sou o computador"** — é o painel de controle.

### No celular

O celular e o computador precisam estar **na mesma rede Wi-Fi**.

1. No computador, veja o endereço da rede local que o servidor mostra ao iniciar, por exemplo:
   ```
   Na rede local (celular): http://192.168.1.10:3000
   ```
   (Se não aparecer, descubra o IP do computador: no Windows, `ipconfig`; no Linux/Mac, `ip addr` ou `ifconfig`.)
2. No navegador do celular, abra esse endereço (`http://192.168.1.10:3000`, trocando pelo IP do seu computador).
3. Escolha **"Sou o celular"** — é a tela de leitura com a câmera.

O papel escolhido fica salvo em cada aparelho: na próxima vez a página já abre direto no papel certo. Para trocar, use **"Trocar o papel deste aparelho"** nos Ajustes (celular) ou no fim do painel (computador).

## Como usar

1. **No celular**, ligue a câmera (o botão aparece nos Ajustes — toque na tela de leitura para ver o botão "Ajustes"). A janelinha da câmera abre embaixo, à direita, e pode ser arrastada com o dedo para onde quiser — ela fica onde você soltar.
2. **No computador**, clique em **"Iniciar gravação"**. Um clique só: a gravação começa **e** o texto já começa a rolar junto. **"Parar gravação"** para a gravação e pausa a rolagem.
3. Depois de parar, o celular mostra a tela de revisão do vídeo: **Baixar** (salva o arquivo), **Gravar de novo** ou **Descartar vídeo**.
4. O texto que já vem carregado é o roteiro do Dia 1 ("Sistema lento? Não comece comprando máquina"). Para usar outro roteiro, cole o texto no editor dos Ajustes (celular) ou na caixa de texto do painel (computador) e envie para o celular.

## A câmera e o HTTPS — leia com atenção

O navegador só libera a câmera em contexto seguro. Isso significa:

- **No computador, `http://localhost:3000` funciona** — localhost é considerado seguro.
- **No celular, `http://192.168.1.10:3000` NÃO libera a câmera.** O Chrome bloqueia o acesso à câmera em HTTP na rede local. Não é defeito do programa: é uma regra do navegador.

Para a câmera funcionar no celular, use **HTTPS**. O servidor já faz isso sozinho: se existirem os arquivos `cert.pem` e `key.pem` nesta mesma pasta, ele sobe em HTTPS automaticamente (e avisa no terminal).

### Criando o certificado (autoassinado, grátis)

No terminal, dentro da pasta `teleprompter-node` (troque `192.168.1.10` pelo IP do seu computador na rede local):

```bash
openssl req -x509 -newkey rsa:2048 -keyout key.pem -out cert.pem -days 365 -nodes \
  -subj "/CN=teleprompter" \
  -addext "subjectAltName=IP:192.168.1.10"
```

Depois reinicie o servidor (`node server.js`). Ele vai mostrar:

```
Teleprompter rodando em https://localhost:3000
Na rede local (celular): https://192.168.1.10:3000
```

No celular, abra `https://192.168.1.10:3000`. O navegador vai avisar que o certificado não é confiável (é normal: foi você quem criou). Toque em **"Avançado"** e depois em **"Continuar para 192.168.1.10 (não seguro)"**. A partir daí a câmera funciona.

> Dica: se o IP do computador mudar (o roteador pode trocar o IP), gere o certificado de novo com o IP novo.

## Arquivos do projeto

```
teleprompter-node/
├── package.json          # nome e script de início (npm start)
├── server.js             # servidor HTTP/HTTPS + API de controle remoto
├── public/
│   └── index.html        # o aplicativo inteiro (tela do celular + painel do computador)
└── README.md             # este arquivo
```

### API (para referência)

- `GET /api/poll?lastId=N` — comandos novos desde N (o celular consulta a cada 600 ms).
- `POST /api/command` — enfileira um comando: `start`, `pause`, `restart`, `camera_on`, `camera_off`, `record_start`, `record_stop`, `settings`, `script`.
- `GET /api/state` — estado compartilhado (texto, velocidade, tamanho da letra, espelho).
- `POST /api/state` — atualiza o estado compartilhado.

Tudo fica só na memória do servidor: ao reiniciar, os comandos somem e o texto volta ao roteiro do Dia 1 (o texto que você colou no celular fica salvo no próprio celular).
