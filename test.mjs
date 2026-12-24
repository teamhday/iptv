import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {onRequestGet as list} from './functions/playlist.m3u8.js';
import {onRequestGet as live} from './functions/live.m3u8.js';
const origin='https://test.invalid';
const call=(fn,path)=>fn({request:new Request(origin+path)});
let expected=readFileSync('source.m3u8','utf8');
globalThis.fetch=()=>{throw Error('offline')};
for(const [id,c] of Object.entries(JSON.parse(readFileSync('backups.json','utf8')))){
 const path='/live.m3u8?id='+id;
 if(!c.backups.length){assert.equal((await call(live,path)).status,404);continue}
 expected=expected.replace(c.primary,()=>origin+path);
 const urls=[c.primary,...c.backups];
 for(const target of [0,1,urls.length]){
   const calls=[];
   globalThis.fetch=async url=>{
     calls.push(url);
     if(url===urls[target]) return new Response('#EXTM3U\n#EXTINF:5,\nclip.ts');
     return target===1?new Response('error',{status:502}):new Response('<html>login</html>');
   };
   const res=await call(live,path);
   assert.deepEqual(calls,urls.slice(0,target+1));
   assert.equal(res.status,target===urls.length?503:302);
   assert.equal(res.headers.get('Location'),urls[target]??null);
   assert.equal(res.headers.get('Cache-Control'),'no-store');
 }
 globalThis.fetch=async u=>{if(u===c.primary)throw Error('network');return new Response('#EXTM3U\n')};
 assert.equal((await call(live,path)).headers.get('Location'),urls[1]);
}
assert.equal(await call(list,'/playlist.m3u8').text(),expected);
for(const path of ['/live.m3u8','/live.m3u8?id=__proto__','/live.m3u8?id=unknown_id'])assert.equal((await call(live,path)).status,404);
console.log('OK',expected.match(/^#EXTINF/gm).length,'offline 302 tests');
