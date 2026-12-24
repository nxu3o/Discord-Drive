'use strict';
const fs=require('fs');const path=require('path');const crypto=require('crypto');
module.exports=function registerAuthRoutes(app,ctx){
 const {ROOT,USERS,auth,owner,fail}=ctx;
app.get('/login',(req,res)=>res.sendFile(path.join(ROOT,'frontend/templates/login.html')));
const attempts=new Map();
app.post('/login',(req,res)=>{const ip=req.ip,now=Date.now(),a=(attempts.get(ip)||[]).filter(t=>now-t<Number(process.env.LOGIN_WINDOW_SECONDS||300)*1000);if(a.length>=Number(process.env.LOGIN_MAX_ATTEMPTS||8))return fail(res,'로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.',429);const {username='',password=''}=req.body||{};const user=USERS[username];if(user&&Buffer.byteLength(String(password))===Buffer.byteLength(user.password)&&crypto.timingSafeEqual(Buffer.from(String(password)),Buffer.from(user.password))){attempts.delete(ip);req.session={user_id:username,csrf:crypto.randomBytes(32).toString('hex')};res.json({ok:true});return;}a.push(now);attempts.set(ip,a);fail(res,'아이디 또는 비밀번호가 올바르지 않습니다.',401);});
app.post('/logout',auth,(req,res)=>{req.session=null;res.json({ok:true});});
app.get('/',auth,(req,res)=>{const f=path.join(ROOT,'frontend/templates/index.html');let html=fs.readFileSync(f,'utf8');html=html.replace('{{ csrf_token|tojson }}',JSON.stringify(req.session.csrf)).replaceAll('{{ username }}',String(owner(req)).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));res.type('html').send(html);});
};
