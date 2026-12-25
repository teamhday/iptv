import fs from 'node:fs';
import {parse} from './parser.js';
const raw=fs.readFileSync('sctv.m3u8','utf8');
const {channels}=parse(raw);
fs.mkdirSync('dist',{recursive:true});
fs.copyFileSync('public/index.html','dist/index.html');
fs.writeFileSync('dist/_worker.js','const raw='+JSON.stringify(raw)+';\n'+fs.readFileSync('parser.js','utf8').replaceAll('export function','function')+'\n'+fs.readFileSync('worker.js','utf8'));
console.log('SCTV',channels.length);
