// Standalone Cloudflare Worker, deliberately not active until configured.
const LIMIT=10_000_000;
function base64(bytes){let chunks=[];for(let i=0;i<bytes.length;i+=0x4000)chunks.push(String.fromCharCode(...bytes.subarray(i,i+0x4000)));return btoa(chunks.join(''));}
function allowedFile(name,b){const ext=name.split('.').pop().toLowerCase();if(ext==='pdf')return b[0]===37&&b[1]===80&&b[2]===68&&b[3]===70&&b[4]===45;if(ext==='jpg'||ext==='jpeg')return b[0]===255&&b[1]===216&&b[2]===255;if(ext==='png')return [137,80,78,71,13,10,26,10].every((x,i)=>b[i]===x);if(ext==='webp')return String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP';return false;}
export default {async fetch(request,env){
 const origin=request.headers.get('Origin')||'',origins=(env.ALLOWED_ORIGINS||'').split(',').map(x=>x.trim()).filter(Boolean);
 const headers={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'};
 if(origins.includes(origin))headers['Access-Control-Allow-Origin']=origin;
 const reply=(status,ok=false)=>new Response(JSON.stringify({ok}),{status,headers});
 if(!origins.includes(origin))return reply(403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}});
 if(new URL(request.url).pathname!=='/api/estimate'||request.method!=='POST')return reply(404);
 if(!env.RESEND_API_KEY||!env.TURNSTILE_SECRET||!env.MAIL_FROM||!env.RATE_LIMITER)return reply(503);
 try{
  const ip=request.headers.get('CF-Connecting-IP')||'unknown';
  const rate=await env.RATE_LIMITER.limit({key:ip});if(!rate.success)return reply(429);
  if(!(request.headers.get('Content-Type')||'').startsWith('multipart/form-data;'))return reply(415);
  if(Number(request.headers.get('Content-Length')||0)>LIMIT+100000)return reply(413);
  const reader=request.body?.getReader();if(!reader)return reply(400);let size=0,chunks=[];
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>LIMIT+100000){await reader.cancel();return reply(413);}chunks.push(value);}
  const form=await new Response(new Blob(chunks),{headers:{'Content-Type':request.headers.get('Content-Type')}}).formData();
  const token=form.get('token'),message=form.get('message'),files=form.getAll('files');
  if(typeof token!=='string'||!token||token.length>2048||typeof message!=='string'||!message.trim()||message.length>12000||files.length>5)return reply(400);
  const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:token,remoteip:ip})});
  const verdict=await check.json();if(!check.ok||!verdict.success||verdict.action!=='estimate'||verdict.hostname!==new URL(origin).hostname)return reply(403);
  let total=0,attachments=[];
  for(const file of files){if(!(file instanceof File)||file.size<1||(total+=file.size)>LIMIT)return reply(400);const bytes=new Uint8Array(await file.arrayBuffer());const filename=file.name.replace(/[\x00-\x1f\x7f/\\]/g,'_').slice(-150);if(!allowedFile(filename,bytes))return reply(415);attachments.push({filename,content:base64(bytes)});}
  const sent=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:env.MAIL_FROM,to:['tzteam.pl@gmail.com'],subject:'Zapytanie o remont — TZ TEAM',text:message,attachments})});
  if(!sent.ok)return reply(502);const response=await sent.json();if(!response.id)return reply(502);return reply(200,true);
 }catch{return reply(500);}
}};
