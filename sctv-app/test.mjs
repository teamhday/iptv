import app from './dist/_worker.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {parse} from './parser.js';
const raw=fs.readFileSync('sctv.m3u8','utf8'), {channels}=parse(raw);
const base='https://sctvb.pages.dev', env={ADMIN_KEY:'x'.repeat(30),GH_REPO:'test/test',GH_TOKEN:'mock'};
const get=p=>app.fetch(new Request(new URL(p,base)),env);
const playlist=await (await get('/playlist.m3u')).text();
const dynamic=parse(playlist);
assert.deepEqual(dynamic.lines.filter(x=>!x.startsWith('https://')),parse(raw).lines.filter(x=>!/^https?:/.test(x)));
for(const [i,c] of channels.entries()){
 const link=dynamic.channels[i].url;
 assert.ok(link.startsWith(base+'/live.m3u8?id='));
 const r=await get(link);assert.equal(r.status,302);assert.equal(r.headers.get('location'),new URL(c.url).href);
}
let saved;
globalThis.fetch=async (url,opts)=>{
 assert.ok(url.startsWith('https://api.github.com/repos/test/test/contents/sctv-app/sctv.m3u8'));
 if(opts.method==='PUT'){saved=Buffer.from(JSON.parse(opts.body).content,'base64').toString();return Response.json({content:{sha:'new'}})}
 return Response.json({sha:'s',content:Buffer.from(raw).toString('base64')});
};
const post=(p,b,key=env.ADMIN_KEY)=>app.fetch(new Request(base+'/api/'+p,{method:'POST',headers:{Origin:base,Authorization:'Bearer '+key},body:JSON.stringify(b)}),env);
assert.equal((await post('list',{},'bad')).status,401);
assert.equal((await (await post('list',{})).json()).channels.length,channels.length);
const edit={id:channels[0].id,sha:'s',url:'https://example.org/new.m3u8?a=1&b=2'};
assert.equal((await post('save',{...edit,sha:'stale'})).status,409);
assert.equal((await post('save',edit)).status,200);
assert.equal(saved,raw.replace(channels[0].url,edit.url));
console.log('OK',channels.length,'dynamic URLs, metadata, redirects, auth, mock GitHub update');


const originalKey=env.ADMIN_KEY;
env.ADMIN_KEY='01234567';
assert.equal((await post('list',{})).status,200);
assert.equal((await post('list',{},'01234568')).status,401);
assert.equal((await post('list',{},'1234567')).status,401);
for(const invalid of ['1234567','123456789','1234567a']){
 env.ADMIN_KEY=invalid;
 assert.equal((await post('list',{})).status,503);
}
env.ADMIN_KEY=originalKey;
const second=fs.existsSync('../sctv.m3u')?fs.readFileSync('../sctv.m3u','utf8'):'#EXTM3U\n#EXTINF:-1,VTV1\nhttps://example.org/old';
const other=parse(second);
let count=0;
globalThis.fetch=async (url,opts)=>{
 const write=opts.method==='PUT';
 assert.equal(url,'https://api.github.com/repos/test/test/contents/sctv.m3u'+(write?'':'?ref=main'));
 if(write){
  const lines=other.lines.slice();lines[other.channels[0].i]=edit.url;
  assert.equal(Buffer.from(JSON.parse(opts.body).content,'base64').toString(),lines.join(''));
  count++;return Response.json({content:{sha:'updated'}});
 }
 return Response.json({sha:'second',content:Buffer.from(second).toString('base64')});
};
assert.equal((await post('list',{list:'../other'})).status,400);
const result=await (await post('list',{list:'root'})).json();
assert.equal(result.channels.length,other.channels.length);
assert.equal((await post('save',{...edit,list:'root'})).status,409);
assert.equal((await post('save',{...edit,list:'root',sha:result.sha,id:result.channels[0].id})).status,200);
assert.equal(count,1);
assert.equal(await (await get('/playlist.m3u')).text(),playlist);
console.log('OK second list',result.channels.length);
