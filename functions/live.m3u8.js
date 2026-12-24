import {channels} from '../data.js';
import {playlist} from '../response.js';
export function onRequestGet({request}){
  const id=new URL(request.url).searchParams.get('id');
  if(!id || !Object.prototype.hasOwnProperty.call(channels,id)) return new Response('Unknown channel',{status:404});
  return playlist('#EXTM3U\n'+channels[id].map(url=>'#EXT-X-STREAM-INF:BANDWIDTH=6000000\n'+url+'\n').join(''));
}
