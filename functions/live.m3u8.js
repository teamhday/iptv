import {channels} from '../data.js';

async function available(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  let reader;
  try {
    const res = await fetch(url, {
      redirect: 'follow', signal: controller.signal,
      headers: {Accept: 'application/vnd.apple.mpegurl, application/x-mpegURL, */*'}
    });
    reader = res.body?.getReader();
    if (!res.ok || !reader) return false;
    let prefix = '';
    const decoder = new TextDecoder();
    while (prefix.length < 1024) {
      const {done, value} = await reader.read();
      if (done) break;
      prefix += decoder.decode(value.subarray(0, 1024), {stream:true});
      if (prefix.trimStart().length >= 7) break;
    }
    return prefix.trimStart().startsWith('#EXTM3U');
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
    if (reader) reader.cancel().catch(() => {});
  }
}

export async function onRequestGet({request}) {
  const id = new URL(request.url).searchParams.get('id');
  const headers = {'Cache-Control':'no-store', 'Access-Control-Allow-Origin':'*'};
  if (!id || !Object.prototype.hasOwnProperty.call(channels,id))
    return new Response('Unknown channel',{status:404,headers});
  for (const [index,url] of channels[id].entries()) {
    if (await available(url))
      return new Response(null,{status:302,headers:{...headers,Location:url,'X-IPTV-Source':String(index+1)}});
  }
  return new Response('No HLS source available',{status:503,headers});
}
export const onRequestHead = onRequestGet;
