'use strict';
function loadUsers(){const users={}; for(let i=1;i<=10000;i++){const u=process.env[`USER_${i}_USERNAME`],p=process.env[`USER_${i}_PASSWORD`],c=process.env[`USER_${i}_CHANNEL_ID`]; if(u==null&&p==null&&c==null)continue; if(!u||!p||!c||p.length<5||!/^[0-9]+$/.test(c))throw Error(`USER_${i}_USERNAME/PASSWORD/CHANNEL_ID 설정을 확인하세요.`); if(users[u])throw Error(`중복 사용자: ${u}`); users[u]={password:p,channel_id:c};} if(!Object.keys(users).length)throw Error('.env에 USER_1_USERNAME/PASSWORD/CHANNEL_ID를 설정하세요.');return users;}
function loadConfig(){
 const USERS=loadUsers();
 const OWNER=Object.keys(USERS)[0];
 const ADMINS=new Set((process.env.ADMIN_USERS||'').split(',').map(x=>x.trim()).filter(Boolean));
 const PORT=Number(process.env.PORT||5000);
 const MAX_UPLOAD=Number(process.env.MAX_UPLOAD_BYTES||1073741824);
 const CHUNK=Number(process.env.UPLOAD_CHUNK_BYTES||6*1024*1024);
 const DISCORD_MAX=Number(process.env.DISCORD_MAX_ATTACHMENT_BYTES||8*1024*1024);
 const SESSION_SECRET=process.env.SESSION_SECRET||process.env.FLASK_SECRET_KEY;
 if(!SESSION_SECRET||SESSION_SECRET.length<32) throw Error('SESSION_SECRET(또는 기존 FLASK_SECRET_KEY)를 32자 이상으로 설정하세요.');
 if(!process.env.DISCORD_BOT_TOKEN) throw Error('DISCORD_BOT_TOKEN 설정이 필요합니다.');
 return {USERS,OWNER,ADMINS,PORT,MAX_UPLOAD,CHUNK,DISCORD_MAX,SESSION_SECRET};
}
module.exports={loadConfig};
