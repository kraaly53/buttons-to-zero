const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage();await p.goto(require('url').pathToFileURL(process.cwd()+'/ButtonsToZeroClassic.html').href)
const bad=[]
// Portrait then landscape, including heights reduced by browser toolbars.
for(const [width,height] of [[320,568],[360,560],[360,640],[375,553],[375,667],[390,664],[390,844],[412,732],[430,932],
[568,320],[640,320],[667,331],[667,375],[740,360],[844,340],[844,390],[932,430],[1024,600],[1366,768]]){
await p.setViewportSize({width,height})
for(const mode of [0,1]){
const r=await p.evaluate(m=>{open(m,0);$('restart').click();$('hint').click()
const box=e=>e.getBoundingClientRect(),all=[...document.querySelectorAll('#play .bar,#top,#grid,#tools,#msg')],de=document.documentElement
const hit=all.some((x,i)=>all.some((y,j)=>{if(j<=i)return false;const a=box(x),c=box(y);return a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1}))
return {tile:Math.min(...[...document.querySelectorAll('.tile')].map(t=>Math.min(box(t).width,box(t).height))),wide:de.scrollWidth-innerWidth,tall:de.scrollHeight-innerHeight,hit}},mode)
if(!mode)console.log(width+'x'+height,r.tile.toFixed(1)+'px')
if(r.tile<44||r.wide>0||r.tall>0||r.hit)bad.push([width,height,mode,r])}
// Other screens may scroll down but never sideways. Home shows its longest state, with Continue.
await p.evaluate(()=>play(0))
for(const name of ['home','packs','stats','help','settings']){
const r=await p.evaluate(n=>{render(n);const de=document.documentElement;return {wide:de.scrollWidth-innerWidth,tall:de.scrollHeight-innerHeight}},name)
if(r.wide>0)bad.push([width,height,name,r]);if(name==='home'&&r.tall>0)console.log('  Home scrolls by',r.tall)}}
assert.deepEqual(bad,[]);console.log('Layout verified.')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
