'use strict';
const crypto=require('crypto');
function requestSecurity(req,res,next){res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Cache-Control':req.path.startsWith('/api/')?'no-store':'private, no-cache'});if(['POST','PUT','PATCH','DELETE'].includes(req.method)&&req.path.startsWith('/api/')){const token=req.get('X-CSRF-Token');if(!token||!req.session.csrf||Buffer.byteLength(token)!==Buffer.byteLength(req.session.csrf)||!crypto.timingSafeEqual(Buffer.from(token),Buffer.from(req.session.csrf)))return res.status(403).json({error:'잘못된 요청입니다. 페이지를 새로고침해 주세요.'});}next();}
module.exports={requestSecurity};
