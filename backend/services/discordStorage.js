'use strict';
const crypto=require('crypto');
const {Client,GatewayIntentBits,AttachmentBuilder}=require('discord.js');
function createDiscordStorage(maxAttachmentBytes){
 const bot=new Client({intents:[GatewayIntentBits.Guilds]});
 const botReady=bot.login(process.env.DISCORD_BOT_TOKEN);
 async function ready(){await botReady;if(!bot.isReady())await new Promise((resolve,reject)=>{bot.once('ready',resolve);bot.once('error',reject)});}
 async function getChannel(id){await ready();const ch=await bot.channels.fetch(String(id));if(!ch||!ch.isTextBased()||!ch.send)throw Error('저장 채널은 메시지를 보낼 수 있는 텍스트 채널이어야 합니다.');return ch;}
 async function storeBuffer(buf,channelId,prefix='file'){const ch=await getChannel(channelId),refs=[];const hash=crypto.createHash('sha256').update(buf).digest('hex');let i=0;for(let off=0;off<buf.length||(buf.length===0&&i===0);off+=maxAttachmentBytes){const part=buf.subarray(off,Math.min(buf.length,off+maxAttachmentBytes));const digest=crypto.createHash('sha256').update(part).digest('hex');const msg=await ch.send({content:`DD1 | chunk=${i} | sha256=${digest} | bytes=${part.length}`,files:[new AttachmentBuilder(part,{name:`${prefix}-${String(i).padStart(6,'0')}.bin`})]});refs.push({message_id:String(msg.id),channel_id:String(ch.id),index:i,size:part.length,sha256:digest});i++;if(buf.length===0)break;}return {chunks:refs,size:buf.length,sha256:hash,channel_id:String(ch.id)};}
 function refsFor(row){let refs;try{refs=JSON.parse(row.discord_message_id)}catch{refs=[{message_id:String(row.discord_message_id),channel_id:String(row.discord_channel_id),index:0}]};if(!Array.isArray(refs))refs=[refs];return refs.map(x=>({...x,channel_id:String(x.channel_id||row.discord_channel_id)}));}
 async function fetchBuffer(refs){const parts=[];for(const r of [...refs].sort((a,b)=>(a.index||0)-(b.index||0))){const ch=await getChannel(r.channel_id);const msg=await ch.messages.fetch(String(r.message_id));const att=msg.attachments.first();if(!att)throw Error('저장된 첨부파일이 없습니다.');const response=await fetch(att.url);if(!response.ok)throw Error('Discord 첨부파일 다운로드 실패');const b=Buffer.from(await response.arrayBuffer());if(r.sha256&&crypto.createHash('sha256').update(b).digest('hex')!==r.sha256)throw Error('파일 조각 해시가 일치하지 않습니다.');parts.push(b);}return Buffer.concat(parts);}
 return {bot,ready,getChannel,storeBuffer,refsFor,fetchBuffer};
}
module.exports={createDiscordStorage};
