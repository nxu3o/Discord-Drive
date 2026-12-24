'use strict';
require('dotenv').config();
const fs=require('fs');
const path=require('path');
const http=require('http');
const https=require('https');
const {createApp}=require('./backend/app');
const {app,db,bot,config}=createApp();
const ssl=process.env.SSL_ENABLED==='1';
let server;
if(ssl){const cert=path.resolve(process.env.SSL_CERT_FILE||''),key=path.resolve(process.env.SSL_KEY_FILE||'');if(!fs.existsSync(cert)||!fs.existsSync(key))throw Error('SSL_CERT_FILE 및 SSL_KEY_FILE 인증서 경로를 확인하세요.');server=https.createServer({cert:fs.readFileSync(cert),key:fs.readFileSync(key)},app);}
else server=http.createServer(app);
server.listen(config.PORT,process.env.HOST||'0.0.0.0',()=>console.log(`Discord Drive Node.js 실행: ${ssl?'https':'http'}://0.0.0.0:${config.PORT}`));
async function shutdown(){server.close();try{await bot.destroy();}catch{}try{db.close();}catch{}process.exit(0);}
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
