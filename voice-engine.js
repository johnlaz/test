/* Natural voice engine: runs the Kokoro voice on this device, off the main thread. */
const VOICES={a:'af_heart',b:'am_michael'};
let tts=null,queue=Promise.resolve();

/* 16-bit sound is half the size of what the engine hands out, which matters when we keep it. */
function toWav(samples,rate){
const out=new DataView(new ArrayBuffer(44+samples.length*2));
const text=(at,s)=>{for(let i=0;i<s.length;i++)out.setUint8(at+i,s.charCodeAt(i))};
text(0,'RIFF');out.setUint32(4,36+samples.length*2,true);text(8,'WAVE');text(12,'fmt ');
out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,1,true);
out.setUint32(24,rate,true);out.setUint32(28,rate*2,true);out.setUint16(32,2,true);out.setUint16(34,16,true);
text(36,'data');out.setUint32(40,samples.length*2,true);
for(let i=0;i<samples.length;i++){const v=Math.max(-1,Math.min(1,samples[i]));out.setInt16(44+i*2,v<0?v*32768:v*32767,true)}
return new Blob([out],{type:'audio/wav'});
}

async function handle(m){
const t0=performance.now();
if(m.type==='load'){
const {KokoroTTS,env}=await import('./vendor/kokoro.web.js');
env.wasmPaths=new URL('./vendor/',self.location).href;
const files={};let shown=-1;
tts=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{
device:m.device,dtype:m.device==='webgpu'?'fp32':'q8',
progress_callback:p=>{if(p.status!=='progress')return;files[p.file]=p.loaded;const mb=Math.round(Object.values(files).reduce((a,b)=>a+b,0)/1e6);if(mb!==shown){shown=mb;self.postMessage({type:'progress',id:m.id,mb})}}
});
/* Say something in both voices now: it fetches each voice for offline use and gets the first slow run over with. */
for(const v of [m.voice==='a'?'b':'a',m.voice])await tts.generate('Hello.',{voice:VOICES[v]});
const t1=performance.now();
await tts.generate('I want juice.',{voice:VOICES[m.voice],speed:0.95});
return{type:'loaded',ms:performance.now()-t0,shortMs:performance.now()-t1};
}
if(!tts)throw new Error('The voice is not loaded');
const text=/[.!?…]$/.test(m.text)?m.text:m.text+'.';
const a=await tts.generate(text,{voice:VOICES[m.voice],speed:0.95});
let peak=0;for(let i=0;i<a.audio.length;i++)peak=Math.max(peak,Math.abs(a.audio[i]));
if(!(peak>0.001))throw new Error('The voice made no sound');
return{type:'audio',ms:performance.now()-t0,blob:toWav(a.audio,a.sampling_rate)};
}
self.onmessage=e=>{
const m=e.data;
queue=queue.then(()=>handle(m)).then(r=>self.postMessage(Object.assign(r,{id:m.id})),err=>self.postMessage({type:'error',id:m.id,message:String(err&&err.message||err)}));
};
