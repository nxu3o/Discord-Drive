'use strict';
const path=require('path');
const express=require('express');
const cookieSession=require('cookie-session');
const {loadConfig}=require('./config');
const {createDatabase}=require('./database');
const {createDiscordStorage}=require('./services/discordStorage');
const {createAuth}=require('./middleware/auth');
const {requestSecurity}=require('./middleware/requestSecurity');
const registerAuthRoutes=require('./routes/auth.routes');
const registerFileRoutes=require('./routes/files.routes');
const registerUploadRoutes=require('./routes/uploads.routes');
const registerAdminRoutes=require('./routes/admin.routes');
const registerDownloadRoutes=require('./routes/download.routes');
function asyncRoute(fn){return(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(error=>{console.error(error);if(!res.headersSent)res.status(502).json({error:'요청을 처리하지 못했습니다.'});});}
function fail(res,message,code=400){return res.status(code).json({error:message});}
function createApp(){
 const ROOT=path.resolve(__dirname,'..');
 const config=loadConfig();
 const {USERS,OWNER,ADMINS,SESSION_SECRET,DISCORD_MAX,CHUNK,MAX_UPLOAD}=config;
 const db=createDatabase(ROOT);
 for(const table of ['folders','files','upload_sessions'])db.prepare(`UPDATE ${table} SET owner_id=? WHERE owner_id=''`).run(OWNER);
 const discord=createDiscordStorage(DISCORD_MAX);
 const {bot,storeBuffer,refsFor,fetchBuffer,getChannel}=discord;
 const app=express();app.disable('x-powered-by');app.use(express.json({limit:'2mb'}));
 app.use(cookieSession({name:'discord_drive.sid',keys:[SESSION_SECRET],httpOnly:true,sameSite:'lax',secure:process.env.COOKIE_SECURE==='1',maxAge:7*86400000}));
 app.use('/static',express.static(path.join(ROOT,'frontend/static'),{maxAge:'1h'}));
 app.use(requestSecurity);
 const {auth,owner,isAdmin}=createAuth({USERS,ADMINS,ROOT});
 const ownedFolder=(id,userId)=>db.prepare('SELECT id FROM folders WHERE id=? AND owner_id=?').get(id,userId);
 const ownedUpload=(id,userId)=>db.prepare('SELECT * FROM upload_sessions WHERE id=? AND owner_id=? AND completed=0').get(id,userId);
 const ctx={ROOT,db,USERS,OWNER,ADMINS,CHUNK,MAX_UPLOAD,auth,owner,isAdmin,ownedFolder,ownedUpload,fail,asyncRoute,storeBuffer,refsFor,fetchBuffer,getChannel};
 registerAuthRoutes(app,ctx);
 registerFileRoutes(app,ctx);
 registerUploadRoutes(app,ctx);
 registerAdminRoutes(app,ctx);
 registerDownloadRoutes(app,ctx);
 return {app,db,bot,config};
}
module.exports={createApp};
