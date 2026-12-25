export function parse(raw){
 const lines=raw.split(/(\r\n|\n|\r)/), channels=[];
 let meta;
 for(const [i,line] of lines.entries()){
  const s=line.trim();
  if(s.startsWith('#EXTINF:')){
   if(meta)throw Error('Thiếu link');
   meta=s;continue;
  }
  if(!s||s.startsWith('#'))continue;
  if(!meta||!valid(s))throw Error('Link không hợp lệ ở dòng '+(1+i/2));
  const name=meta.slice(meta.lastIndexOf(',')+1).trim();
  const group=meta.match(/group-title="([^"]*)"/i)?.[1]||'Khác';
  const id=encodeURIComponent(name);
  if(!name||channels.some(c=>c.id===id))throw Error('Tên kênh trùng hoặc trống');
  channels.push({name,group,id,i,url:s});meta=null;
 }
 if(meta||!channels.length)throw Error('Playlist thiếu dữ liệu');
 return {lines,channels};
}
export function valid(s){
 try{return typeof s==='string'&&/^https?:\/\//i.test(s)&&!/[\s\x00-\x1f\x7f]/.test(s)&&!new URL(s).username&&!new URL(s).password&&s.length<=8192}catch{return false}
}
