import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const kd=path.join(root,'node_modules/katex/dist');
let css=fs.readFileSync(path.join(kd,'katex.min.css'),'utf8');
css=css.replace(/src:url\(fonts\/([^)]+?)\.woff2\) format\("woff2"\)[^;}]*/g,(m,name)=>{
  const b=fs.readFileSync(path.join(kd,'fonts',name+'.woff2')).toString('base64');
  return 'src:url(data:font/woff2;base64,'+b+') format("woff2")';
});
const kjs=fs.readFileSync(path.join(kd,'katex.min.js'),'utf8');
const appCss=fs.readFileSync(path.join(import.meta.dirname,'style.css'),'utf8');
const js=fs.readFileSync(path.join(import.meta.dirname,'exam-data.js'),'utf8')+'\n'+fs.readFileSync(path.join(import.meta.dirname,'app.js'),'utf8');
if(/<\/script/i.test(js+kjs))throw new Error('script terminator inside js');
const html=`<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="dark">
<title>Grade 5 English Examination – Unit 1: At School and Family</title>
<style>${css}</style>
<style>${appCss}</style>
</head>
<body>
<div id="app"></div>
<noscript>This examination needs JavaScript to run.</noscript>
<script>${kjs}</script>
<script>${js}</script>
</body>
</html>
`;
fs.writeFileSync(path.join(root,'index.html'),html);
console.log('index.html',(html.length/1024).toFixed(0)+' KB');
