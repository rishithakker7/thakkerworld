import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { previewRequest } from '../preview.mjs';
import worker from '../src/worker.mjs';
const fields = new URLSearchParams({name:'Test Enquiry',phone:'9876543210',email:'test@example.invalid',message:'Testing'});
function makeRequest(host, origin) {
  const data=Buffer.from(fields.toString());
  const req=Readable.from([data]);
  Object.assign(req,{
    method:'POST',url:'/shraddhakunj/contact.php',
    headers:{host,origin,'content-type':'application/x-www-form-urlencoded','content-length':String(data.length)}
  });
  return req;
}
for(const host of ['localhost:8792','127.0.0.1:8792']){
  test('browser POST succeeds from '+host,async()=>{
    const sent=[];
    const req=previewRequest(makeRequest(host,'http://'+host),8792);
    const r=await worker.fetch(req,{
      CONTACT_FROM:'preview@example.invalid',
      EMAIL:{async send(msg){sent.push(msg);return {messageId:'mock-test'};}}
    });
    assert.equal(r.status,200);
    assert.match(await r.text(),/thankyou\.html/);
    assert.deepEqual(sent[0].to,['info@thakkerworld.com','pravin@thakkerworld.com']);
    assert.equal(sent[0].replyTo,'test@example.invalid');
  });
}
test('unrecognized Host is refused by the local preview adapter',()=>{
  assert.throws(()=>previewRequest(makeRequest('other.example:8792','http://other.example:8792'),8792));
});
test('actual cross-origin browser POST still blocked',async()=>{
  const req=previewRequest(makeRequest('localhost:8792','http://other.example'),8792);
  const r=await worker.fetch(req,{});
  assert.equal(r.status,403);
});
