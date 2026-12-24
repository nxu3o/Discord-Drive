'use strict';
function createAuth({USERS,ADMINS,ROOT}){
 const current=req=>req.session.user_id&&USERS[req.session.user_id];
 function auth(req,res,next){if(!current(req)){if(req.path.startsWith('/api/'))return res.status(401).json({error:'인증이 필요합니다.'});return res.sendFile(require('path').join(ROOT,'frontend/templates/login.html'));}next();}
 const owner=req=>req.session.user_id;
 const isAdmin=req=>ADMINS.has(owner(req));
 return {current,auth,owner,isAdmin};
}
module.exports={createAuth};
