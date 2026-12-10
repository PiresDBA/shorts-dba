// Uso: node render.mjs DIA
// Junta pipeline/dia-NN/short.json + gravacoes/dia-NN.mp4 e renderiza saida/dia-NN.mp4
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..');
const dia = process.argv[2];
if (!dia) {
  console.error('Uso: node render.mjs DIA');
  process.exit(1);
}
const nn = String(dia).padStart(2, '0');
const shortJson = path.join(raiz, 'pipeline', `dia-${nn}`, 'short.json');
if (!fs.existsSync(shortJson)) {
  console.error(`Não achei ${shortJson}. Produza e aprove o short antes.`);
  process.exit(1);
}
const status = (estado, msg) => {
  try {
    execSync(`python "${path.join(raiz, 'scripts', 'status.py')}" ${dia} render ${estado} "${msg}"`, {stdio: 'ignore'});
  } catch {}
};
const props = JSON.parse(fs.readFileSync(shortJson, 'utf-8'));
const gravacao = path.join(raiz, 'gravacoes', `dia-${nn}.mp4`);
if (fs.existsSync(gravacao)) {
  fs.mkdirSync(path.join(aqui, 'public'), {recursive: true});
  fs.copyFileSync(gravacao, path.join(aqui, 'public', `dia-${nn}.mp4`));
  props.videoSrc = `dia-${nn}.mp4`;
} else {
  console.warn(`Sem gravação em ${gravacao}: o apresentador sairá como placeholder.`);
}
const propsFile = path.join(raiz, 'pipeline', `dia-${nn}`, 'props.json');
fs.writeFileSync(propsFile, JSON.stringify(props, null, 2));
fs.mkdirSync(path.join(raiz, 'saida'), {recursive: true});
const saida = path.join(raiz, 'saida', `dia-${nn}.mp4`);
// Chrome headless local (baixado via curl, pois o download do Remotion falha nesta rede).
const browserExe = path.join(aqui, '.browser', 'chrome-headless-shell-linux64', 'chrome-headless-shell');
const browserFlag = fs.existsSync(browserExe) ? ` --browser-executable="${browserExe}"` : '';
status('rodando', 'renderizando');
try {
  execSync(`npx remotion render src/index.ts Short "${saida}" --props="${propsFile}"${browserFlag}`, {cwd: aqui, stdio: 'inherit'});
  status('ok', `saida/dia-${nn}.mp4`);
} catch (e) {
  status('falhou', 'erro no render');
  process.exit(1);
}
