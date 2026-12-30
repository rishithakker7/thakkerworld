const PATH = '/shraddhakunj/contact.php';
const ALLOWED = ['name', 'email', 'phone', 'mobile', 'area', 'message', 'source'];
const MAX_BYTES = 16384;
const SUBJECT = 'Shraddha Kunj contact form';
const RECIPIENTS = Object.freeze(['info@thakkerworld.com', 'pravin@thakkerworld.com']);

function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function result(body, status = 200) {
  return new Response('<!DOCTYPE html><html><body>' + body + '</body></html>', {
    status, headers: {'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}
  });
}
async function limitedText(req) {
  if (Number(req.headers.get('content-length')) > MAX_BYTES || !req.body) throw new Error('invalid body');
  const reader = req.body.getReader();
  const decoder = new TextDecoder();
  let size = 0, out = '';
  try {
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) { await reader.cancel(); throw new Error('too large'); }
      out += decoder.decode(value,{stream:true});
    }
    return out + decoder.decode();
  } finally { reader.releaseLock(); }
}
async function submit(req, env) {
  if (req.method !== 'POST') return new Response('Method not allowed',{status:405,headers:{allow:'POST'}});
  const origin = req.headers.get('origin');
  if (origin && origin !== new URL(req.url).origin) return result('failed',403);
  if (!/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers.get('content-type') || '')) return result('failed',415);
  let form;
  try { form = new URLSearchParams(await limitedText(req)); }
  catch { return result('failed',413); }
  const fields = [];
  for (const key of ALLOWED) {
    if (form.getAll(key).length > 1) return result('failed',400);
    if (form.has(key)) fields.push([key, form.get(key).trim()]);
  }
  const data = Object.fromEntries(fields);
  const phone = data.phone || data.mobile || '';
  if (!data.name || data.name.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || '') || data.email.length > 254 || !/^\d{10,15}$/.test(phone) || fields.some(([k,v]) => v.length > (k === 'message' ? 4000 : 500))) return result('failed',400);
  // No user input is ever allowed in the recipient, sender, or subject.
  if (!env.EMAIL || !env.CONTACT_FROM) return result('failed',503);
  const html = '<table border="1" cellspacing="0" cellpadding="2">' + fields.map(([k,v]) => '<tr><th>'+escapeHTML(k)+'</th><th>'+escapeHTML(v)+'</th></tr>').join('') + '</table>';
  const text = fields.map(([k,v]) => k+': '+v).join('\n');
  try {
    const response = await env.EMAIL.send({to:[...RECIPIENTS],from:{email:env.CONTACT_FROM,name:'Shraddha Kunj'},replyTo:data.email,subject:SUBJECT,html,text});
    if (!response || !response.messageId) return result('failed',502);
    return result("<script>setTimeout(function(){window.location.href='thankyou.html'},2000);</script>");
  } catch { return result('failed',502); }
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === PATH) return submit(req,env);
    if (!['GET','HEAD'].includes(req.method)) return new Response('Method not allowed',{status:405});
    if (url.pathname === '/shraddhakunj') {
      url.pathname += '/';
      return Response.redirect(url.toString(),301);
    }
    if (url.pathname === '/') url.pathname = '/index.html';
    if (url.pathname === '/shraddhakunj/') url.pathname += 'index.html';
    return env.ASSETS.fetch(new Request(url,req));
  }
};
