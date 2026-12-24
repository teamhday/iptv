import {readFileSync,writeFileSync} from 'node:fs';
const source=readFileSync('source.m3u8','utf8');
const config=JSON.parse(readFileSync('backups.json','utf8'));
const lines=source.split(/(\r\n|\n|\r)/);
const channels=Object.create(null);
for(const [id,{primary,backups}] of Object.entries(config)){
  if(!/^[a-z0-9-]+$/.test(id)||!Array.isArray(backups)) throw Error('Sai cấu hình '+id);
  if(!backups.length) continue;
  const urls=[primary,...backups];
  if(new Set(urls).size!==urls.length || urls.some(u=>typeof u!=='string'||!/https?:\/\//.test(u)||/\s/.test(u)||!['http:','https:'].includes(new URL(u).protocol))) throw Error('URL lỗi hoặc trùng '+id);
  const indexes=lines.flatMap((s,i)=>s.trim()===primary?[i]:[]);
  if(indexes.length!==1) throw Error('Cần đúng một URL chính trong source.m3u8 cho '+id);
  lines[indexes[0]]={id};
  channels[id]=urls;
}
writeFileSync('data.js','export const lines='+JSON.stringify(lines)+';\nexport const channels='+JSON.stringify(channels)+';\n');
console.log('Kênh có dự phòng',Object.keys(channels));
