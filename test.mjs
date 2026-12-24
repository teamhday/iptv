import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {onRequestGet as list} from './functions/playlist.m3u8.js';
import {onRequestGet as live} from './functions/live.m3u8.js';
globalThis.fetch=()=>{throw Error('Không được gọi nguồn')};
const origin='https://test.invalid';
const call=(fn,path)=>fn({request:new Request(origin+path)});
let expected=readFileSync('source.m3u8','utf8');
for(const [id,c] of Object.entries(JSON.parse(readFileSync('backups.json','utf8')))){
 const path='/live.m3u8?id='+id;
 const response=call(live,path);
 if(!c.backups.length){assert.equal(response.status,404);continue}
 expected=expected.replace(c.primary,()=>origin+path);
 assert.deepEqual((await response.text()).trim().split('\n').filter(s=>!s.startsWith('#')),[c.primary,...c.backups]);
}
assert.equal(await call(list,'/playlist.m3u8').text(),expected);
for(const path of ['/live.m3u8','/live.m3u8?id=__proto__','/live.m3u8?id=unknown_id'])assert.equal(call(live,path).status,404);
console.log('OK',expected.match(/^#EXTINF/gm).length);
