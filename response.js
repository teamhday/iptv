export function playlist(body){
  return new Response(body,{headers:{
    'Content-Type':'application/vnd.apple.mpegurl; charset=utf-8',
    'Cache-Control':'no-store','Access-Control-Allow-Origin':'*'
  }});
}
