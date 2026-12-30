import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Readable} from 'node:stream';
import worker from './src/worker.mjs';
const ROOT = fileURLToPath(new URL('./public/',import.meta.url));
const PORT = Number(process.env.PORT || 8789);
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.map':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.eot':'application/vnd.ms-fontobject','.pdf':'application/pdf','.mp4':'video/mp4'};
const env = {
  CONTACT_FROM:'preview@example.invalid',
  EMAIL:{async send(msg){console.log('Local mock enquiry accepted for '+msg.to.join(', ')+' — no email sent.'); return {messageId:'local-preview'};}},
  ASSETS:{async fetch(req) {
    let target;
    try {target=path.resolve(ROOT,'.'+decodeURIComponent(new URL(req.url).pathname));} catch {return new Response('Not found',{status:404});}
    if (!target.startsWith(ROOT)) return new Response('Not found',{status:404});
    try {
      const s = await stat(target);
      if (!s.isFile()) return new Response('Not found',{status:404});
      return new Response(req.method === 'HEAD' ? null : Readable.toWeb(createReadStream(target)),{headers:{'content-type':mime[path.extname(target).toLowerCase()] || 'application/octet-stream','content-length':String(s.size)}});
    } catch {return new Response('Not found',{status:404});}
  }}
};
// Preserve the browser's actual loopback origin, not a hard-coded IP alias.
export function previewRequest(req, port) {
  const host = req.headers.host;
  if (!['127.0.0.1:'+port,'localhost:'+port].includes(host) ||
      !req.url.startsWith('/') || req.url.startsWith('//')) {
    throw new Error('Invalid preview host or path');
  }
  const init = {method:req.method,headers:req.headers};
  if (!['GET','HEAD'].includes(req.method)){init.body=Readable.toWeb(req);init.duplex='half';}
  return new Request('http://'+host+req.url,init);
}
export async function handlePreview(req, res) {
  try {
    const response=await worker.fetch(previewRequest(req, PORT),env);
    res.writeHead(response.status,Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(res); else res.end();
  } catch {res.writeHead(500);res.end('Preview error');}
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  http.createServer(handlePreview).listen(PORT,'127.0.0.1',
    ()=>console.log('Local preview: http://127.0.0.1:'+PORT+'/ (email is MOCK ONLY)'));
}
