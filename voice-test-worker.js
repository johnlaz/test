/* Temporary speed test: runs the Kokoro voice on this device. Not used by the app itself. */
let tts=null;
self.onmessage=async e=>{
const m=e.data;
try{
const t0=performance.now();
if(m.type==='load'){
const {KokoroTTS}=await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js');
const files={};let shown=-1;
tts=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{
device:m.device,dtype:m.device==='webgpu'?'fp32':'q8',
progress_callback:p=>{if(p.status!=='progress')return;files[p.file]=p.loaded;const mb=Math.round(Object.values(files).reduce((a,b)=>a+b,0)/1e6);if(mb!==shown){shown=mb;self.postMessage({type:'progress',mb})}}
});
self.postMessage({type:'loaded',ms:performance.now()-t0});
}else{
const out=await tts.generate(m.text,{voice:m.voice,speed:0.95});
const ms=performance.now()-t0;
self.postMessage({type:'audio',ms,dur:out.audio.length/out.sampling_rate,blob:out.toBlob()});
}
}catch(err){self.postMessage({type:'error',message:String(err&&err.message||err)})}
};
