import {lines} from '../data.js';
import {playlist} from '../response.js';
export function onRequestGet({request}){
  const origin=new URL(request.url).origin;
  return playlist(lines.map(x=>typeof x==='string'?x:origin+'/live.m3u8?id='+x.id).join(''));
}
