const current=parse(raw);
const headers={'Cache-Control':'no-store','Access-Control-Allow-Origin':'*'};
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
function encode(text){
 let str='';
 for(const b of new TextEncoder().encode(text))str+=String.fromCharCode(b);
 return btoa(str);
}
async function admin(req,env){
 const u=new URL(req.url);
 if(req.method!=='POST'||req.headers.get('Origin')!==u.origin)return json({error:'Yêu cầu không hợp lệ'},403);
 if(!env.ADMIN_KEY||(env.ADMIN_KEY.length<20&&!/^[0-9]{8}$/.test(env.ADMIN_KEY)))return json({error:'ADMIN_KEY cần đúng 8 chữ số hoặc ít nhất 20 ký tự.'},503);
 if(req.headers.get('Authorization')!=='Bearer '+env.ADMIN_KEY)return json({error:'Sai mã quản trị.'},401);
 if(!env.GH_TOKEN||!/^[-\w.]+\/[-\w.]+$/.test(env.GH_REPO||''))return json({error:'Thiếu GH_TOKEN hoặc GH_REPO.'},503);
 const {id,url,sha,list='tv'}=await req.json();
 if(list!=='tv'&&list!=='root')return json({error:'Danh sách không hợp lệ.'},400);
 const path=list==='tv'?'sctv-app/sctv.m3u8':'sctv.m3u';
 const api='https://api.github.com/repos/'+env.GH_REPO+'/contents/'+path;
 const h={Authorization:'Bearer '+env.GH_TOKEN,Accept:'application/vnd.github+json','User-Agent':'SCTV-Pages','Content-Type':'application/json'};
 const get=await fetch(api+'?ref=main',{headers:h,redirect:'error'});
 if(!get.ok)return json({error:'GitHub '+get.status+' · Kiểm tra kho, quyền đọc và nhánh main.'},502);
 const file=await get.json();
 const src=new TextDecoder('utf-8',{ignoreBOM:true}).decode(Uint8Array.from(atob(file.content),x=>x.charCodeAt(0)));
 const {channels,lines}=parse(src);
 if(u.pathname==='/api/list')return json({list,path,sha:file.sha,channels:channels.map(c=>({...c,active:list==='root'||current.channels.some(t=>t.id===c.id&&t.url===c.url)}))});

 if(sha!==file.sha)return json({error:'Tệp đã thay đổi. Mở lại danh sách trước khi lưu.'},409);
 const channel=channels.find(c=>c.id===id);
 if(!channel||!valid(url)||new URL(url).origin===u.origin)return json({error:'Kiểm tra kênh và link nguồn HTTP hoặc HTTPS bên ngoài.'},400);
 if(channel.url===url)return json({error:'Link chưa thay đổi.'},400);
 lines[channel.i]=lines[channel.i].replace(channel.url,()=>url);
 const put=await fetch(api,{method:'PUT',headers:h,redirect:'error',body:JSON.stringify({message:'Cập nhật '+channel.name+' trong '+path,branch:'main',sha,content:encode(lines.join(''))})});
 if(!put.ok)return json({error:'GitHub '+put.status+' · Kiểm tra quyền ghi và tải lại danh sách.'},put.status===409?409:502);
 return json({sha:(await put.json()).content.sha});
}
export default {async fetch(req,env){
 const u=new URL(req.url), p=u.pathname;
 if(['/api/list','/api/save'].includes(p)){
  try{return await admin(req,env)}catch{return json({error:'Không đọc hoặc ghi được tệp. Kiểm tra lại GitHub.'},502)}
 }
 if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405});
 if(['/playlist.m3u','/playlist.m3u8','/sctv.m3u8'].includes(p)){
  const lines=current.lines.slice();
  for(const c of current.channels)lines[c.i]=u.origin+'/live.m3u8?id='+c.id;
  return new Response(req.method==='HEAD'?null:lines.join(''),{headers:{...headers,'Content-Type':'application/vnd.apple.mpegurl; charset=utf-8'}});
 }
 if(p==='/live.m3u8'){
  const c=current.channels.find(c=>c.id===encodeURIComponent(u.searchParams.get('id')||''));
  if(c)return new Response(null,{status:302,headers:{...headers,Location:new URL(c.url).href}});
 }
 if(p==='/'||p==='/index.html')return env.ASSETS.fetch(req);
 return new Response('Không tìm thấy',{status:404,headers});
}};

