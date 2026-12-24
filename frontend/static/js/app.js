const $=s=>document.querySelector(s);let currentFolder=null,folders=[],view='drive',sortMode='name';
const headers={'Content-Type':'application/json','X-CSRF-Token':window.CSRF_TOKEN};
document.documentElement.dataset.theme='dark';
const size=n=>n<1024?`${n} B`:n<1048576?`${(n/1024).toFixed(1)} KB`:n<1073741824?`${(n/1048576).toFixed(1)} MB`:`${(n/1073741824).toFixed(2)} GB`;
async function api(url,opts={}){const r=await fetch(url,opts);const raw=await r.text();let d;try{d=JSON.parse(raw)}catch{throw Error('서버 응답을 읽을 수 없습니다. 서버를 재시작한 뒤 다시 시도하세요.')}if(!r.ok)throw Error(d.error||'요청 실패');return d}
function status(s,err=false){$('#status').textContent=s;$('#status').className=err?'status error':'status'}
let loadVersion=0,foldersLoaded=false;
async function load(refreshFolders=true){
 const version=++loadVersion;
 try{
  const params=new URLSearchParams({q:$('#search').value});
  if(view==='recent')params.set('recent','1');
  else if(view!=='trash')params.set('folder_id',currentFolder??'');
  const url=view==='trash'?'/api/trash':'/api/files?'+params;
  const [nextFolders,rows]=await Promise.all([refreshFolders||!foldersLoaded?api('/api/folders'):Promise.resolve(folders),api(url)]);
  if(version!==loadVersion)return;
  folders=nextFolders;foldersLoaded=true;render(rows);
 }catch(e){if(version===loadVersion)status(e.message,true)}
}
function render(rows){const fragment=document.createDocumentFragment();$('#count').textContent=`${rows.length}개 항목`;$('#pageTitle').textContent=view==='trash'?'휴지통':view==='recent'?'최근 파일':'내 드라이브';
const inTrash=view==='trash';
$('#fileSectionTitle').textContent=inTrash?'휴지통에 있는 파일':'업로드된 파일';
$('#newFolder').style.display=inTrash?'none':'';
document.querySelectorAll('.upload-btn').forEach(button=>{button.style.display=inTrash?'none':''});
$('#dropzone').style.display=inTrash?'none':'';
const entries=[...(view==='drive'&&!$('#search').value?folders.filter(f=>f.parent_id===currentFolder).map(f=>({...f,isFolder:true})):[]),...rows];
 const time=v=>{if(!v)return 0;const d=new Date(/^\\d{4}-\\d\\d-\\d\\d \\d\\d:/.test(v)?v.replace(' ','T')+'Z':v);return Number.isNaN(d.getTime())?0:d.getTime()};
 entries.sort((a,b)=>{
  // 폴더 그룹을 항상 파일보다 먼저 배치하고, 각 그룹 안에서만 선택한 정렬을 적용합니다.
  const aFolder=!!a.isFolder, bFolder=!!b.isFolder;
  if(aFolder!==bFolder)return aFolder?-1:1;
  if(sortMode==='name')return String(a.name||'').localeCompare(String(b.name||''),'ko',{numeric:true,sensitivity:'base'});
  if(sortMode==='updated')return time(b.updated_at||b.created_at)-time(a.updated_at||a.created_at);
  if(sortMode==='newest')return time(b.created_at||b.updated_at)-time(a.created_at||a.updated_at);
  return time(a.created_at||a.updated_at)-time(b.created_at||b.updated_at);
 });
 entries.forEach(x=>fragment.append(addItem(x)));
if(!fragment.childNodes.length){const empty=document.createElement('div');empty.className='empty';empty.textContent='아직 파일이 없습니다.';fragment.append(empty)}
$('#items').replaceChildren(fragment);
renderPath()}
function addItem(x){const el=document.createElement('div');el.className='item';const folder=!!x.isFolder;const icon=folder?'📁':(x.name.match(/\.(png|jpg|jpeg|gif|webp)$/i)?'🖼️':x.name.match(/\.(mp4|mov|mkv)$/i)?'🎬':x.name.match(/\.pdf$/i)?'📕':'📄');
const info=document.createElement('div');info.className='item-info';const name=document.createElement('button');name.type='button';name.className='item-name';name.textContent=x.name;info.append(name);
if(!folder&&x.status){const badge=document.createElement('span');badge.className='file-integrity-status';badge.textContent=x.status==='missing'?'파일 손실':x.status==='unknown'?'확인 필요':'정상';badge.style.cssText='display:inline-block;margin-left:8px;padding:2px 7px;border-radius:10px;font-size:11px;vertical-align:middle;';badge.style.background=x.status==='missing'?'#642f35':x.status==='unknown'?'#5a4b2b':'#244b39';badge.style.color='#fff';info.append(badge)}
if(folder)name.onclick=()=>{currentFolder=x.id;load()};
else if(view==='trash')name.disabled=true;
else name.onclick=()=>openDetails(x);
const actions=document.createElement('div');actions.className='item-actions';if(folder&&view!=='trash'){const b=document.createElement('button');b.textContent='↓ ZIP 다운로드';b.title='폴더 다운로드';b.className='download-action';b.onclick=()=>downloadFolder(x.id,x.name);actions.append(b)}if(!folder){const b=document.createElement('button');b.textContent=view==='trash'?'복구':x.status==='missing'?'손실됨':'↓ 다운로드';b.title=view==='trash'?'복구':'다운로드';b.className='download-action';if(view!=='trash'&&x.status==='missing'){b.disabled=true;b.title='Discord에서 파일을 찾을 수 없습니다.'}b.onclick=async()=>{try{if(view==='trash'){await api(`/api/files/${x.id}/restore`,{method:'POST',headers});load()}else download(x.id,x.name)}catch(e){status(e.message,true)}};actions.append(b)}
if(!folder&&view!=='trash'&&x.status!=='missing'&&previewKind(x.name)){
 const preview=document.createElement('button');preview.className='preview-action';preview.textContent='◉ 미리보기';
 preview.onclick=()=>showMediaPreview(x);actions.prepend(preview);
}
if(view==='trash'){
  const purge=document.createElement('button');
  purge.type='button';purge.textContent='영구 삭제';purge.className='delete-action';
  purge.onclick=async(e)=>{
   e.preventDefault();e.stopPropagation();
   if(purge.disabled)return;
   purge.disabled=true;
   try{
    await api(`/api/trash/${x.id}`,{method:'DELETE',headers});
    status(`'${x.name}' 파일을 영구 삭제했습니다.`);
    await load(true);
   }catch(err){status(err.message,true)}
   finally{purge.disabled=false}
  };
  actions.append(purge);
}
if(view!=='trash'){
 const rename=document.createElement('button');rename.type='button';rename.textContent='✎ 편집';rename.title='이름 변경';rename.onclick=async()=>{const n=prompt('새 이름',x.name);if(!n||n===x.name)return;try{await api(folder?`/api/folders/${x.id}`:`/api/files/${x.id}`,{method:'PATCH',headers,body:JSON.stringify({name:n})});await load(true)}catch(e){status(e.message,true)}};actions.append(rename);
 const move=document.createElement('button');move.type='button';move.textContent='↗ 이동';move.title=folder?'폴더 이동':'파일 이동';move.onclick=()=>chooseMove(x,folder);actions.append(move);
 const del=document.createElement('button');
 del.type='button';del.textContent='× 삭제';del.className='delete-action';
 del.title=folder?'빈 폴더 삭제':'휴지통으로 이동';
 del.onclick=async(e)=>{
  e.preventDefault();e.stopPropagation();
  if(del.disabled)return;
  del.disabled=true;
  try{
   await api(folder?`/api/folders/${x.id}`:`/api/files/${x.id}`,{method:'DELETE',headers});
   status(folder?`'${x.name}' 폴더를 삭제했습니다.`:`'${x.name}' 파일을 휴지통으로 이동했습니다.`);
   await load(true);
  }catch(err){status(err.message,true)}
  finally{del.disabled=false}
 };
 actions.append(del);
}
const iconEl=document.createElement('span');iconEl.className='item-icon';iconEl.textContent=icon;
const fileCell=document.createElement('div');fileCell.className='file-cell';fileCell.append(iconEl,info);
const sizeCell=document.createElement('span');sizeCell.className='table-size';sizeCell.textContent=size(x.size||0);
const dateCell=document.createElement('span');dateCell.className='table-date';dateCell.textContent=formatDate(x.updated_at||x.created_at);
el.append(fileCell,sizeCell,dateCell,actions);return el}
function folderPath(id){
 const path=[],seen=new Set();
 while(id!=null&&!seen.has(id)){seen.add(id);const f=folders.find(v=>v.id===id);if(!f)break;path.unshift(f);id=f.parent_id}
 return path;
}
function renderPath(){
 const box=$('#breadcrumbs');box.replaceChildren();
 $('#goBack').hidden=view==='trash';
 if(view==='trash'){box.textContent='휴지통';return}
 const path=[{id:null,name:'내 드라이브'},...folderPath(currentFolder)];
 for(const [i,f] of path.entries()){if(i)box.append(' / ');const b=document.createElement('button');b.textContent=f.name;b.onclick=()=>{view='drive';currentFolder=f.id;load()};box.append(b)}
 $('#goBack').disabled=currentFolder==null;
}
$('#goBack').onclick=()=>{currentFolder=folders.find(f=>f.id===currentFolder)?.parent_id??null;view='drive';load()};
$('#sortSelect').value=sortMode;
$('#sortSelect').addEventListener('change',e=>{sortMode=e.target.value;load(false)});

// 새 폴더 생성
$('#newFolder').addEventListener('click',async()=>{
 const name=prompt('새 폴더 이름을 입력하세요.');
 if(name===null)return;
 const clean=name.trim();
 if(!clean){status('폴더 이름을 입력해 주세요.',true);return}
 if(clean.length>120){status('폴더 이름은 120자 이하로 입력해 주세요.',true);return}
 const button=$('#newFolder');button.disabled=true;
 try{
  await api('/api/folders',{method:'POST',headers,body:JSON.stringify({name:clean,parent_id:currentFolder})});
  status(`폴더 '${clean}'을(를) 만들었습니다.`);
  await load(true);
 }catch(e){status(e.message,true)}finally{button.disabled=false}
});

function chooseMove(x,folder){
 const dlg=$('#moveDialog'),box=$('#folderChoices');box.replaceChildren();$('#moveName').textContent=x.name;
 const options=[{id:null,name:'내 드라이브'},...folders.filter(f=>!folder||!folderPath(f.id).some(p=>p.id===x.id))];
 for(const f of options){const b=document.createElement('button');b.textContent=f.id==null?f.name:'내 드라이브 / '+folderPath(f.id).map(p=>p.name).join(' / ');
 b.onclick=async()=>{try{await api(folder?`/api/folders/${x.id}`:`/api/files/${x.id}`,{method:'PATCH',headers,body:JSON.stringify(folder?{name:x.name,parent_id:f.id}:{folder_id:f.id})});dlg.close();await load()}catch(e){status(e.message,true);dlg.close()}};box.append(b)}
 dlg.showModal();
}
$('#cancelMove').onclick=()=>$('#moveDialog').close();
let downloading=false;
async function download(id,name){
 if(downloading)return;downloading=true;
 const panel=$('#uploadPanel');
 const update=(p,caption)=>{$('#uploadTitle').textContent='다운로드 중 · '+name;$('#uploadPercent').textContent=p==null?'…':p+'%';$('#progressBar').style.width=(p??0)+'%';$('#uploadCaption').textContent=caption;panel.hidden=false};
 try{
 update(null,'서버에서 파일 준비 중');
 const r=await fetch(`/api/files/${id}/download`);if(!r.ok){let message='다운로드 실패';try{message=(await r.json()).error||message}catch{}throw Error(message)}
 const total=Number(r.headers.get('content-length'));const reader=r.body.getReader(),parts=[];let received=0;
 while(true){const {done,value}=await reader.read();if(done)break;parts.push(value);received+=value.length;update(total?Math.min(100,Math.floor(received/total*100)):null,size(received)+' 받음')}
 const url=URL.createObjectURL(new Blob(parts));const a=document.createElement('a');a.href=url;a.download=name||'download';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
 }catch(e){status(e.message,true)}finally{panel.hidden=true;downloading=false}
}
function formatDate(value){
 if(!value)return '—';
 const date=new Date(/^\d{4}-\d\d-\d\d \d\d:/.test(value)?value.replace(' ','T')+'Z':value);
 return Number.isNaN(date.getTime())?'—':date.toLocaleString('ko-KR',{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
}
const dialog=$('#detailDialog');
$('#closeDetail').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
async function openDetails(file){
 $('#detailName').textContent=file.name;
 $('#detailMeta').replaceChildren();
 $('#detailHash').hidden=true;
 $('#chunkRows').replaceChildren();
 const addMessage=s=>{const tr=document.createElement('tr');const td=document.createElement('td');td.colSpan=4;td.textContent=s;tr.append(td);$('#chunkRows').replaceChildren(tr)};
 addMessage('불러오는 중…');
 if(!dialog.open)dialog.showModal();
 try{
  const d=await api(`/api/files/${file.id}/details`);
  const entries=[['크기',size(d.size)],['청크 수',d.chunks.length?`${d.chunks.length}개`:'—'],['업로드 일시',formatDate(d.created_at)],['채널 ID',d.channel_id||'—'],['무결성 상태',d.status==='missing'?'파일 손실':d.status==='unknown'?'확인 필요':'정상'],['마지막 검사',formatDate(d.integrity_checked_at)]];
  for(const [label,value] of entries){const dt=document.createElement('dt');const dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;$('#detailMeta').append(dt,dd)}
  if(d.sha256&&d.sha256!=='chunked'){$('#detailHash').textContent='SHA-256: '+d.sha256;$('#detailHash').hidden=false}
  if(!d.chunks.length){addMessage('청크 정보가 없습니다.');return}
  $('#chunkRows').replaceChildren();
  for(const c of d.chunks){const tr=document.createElement('tr');for(const value of [c.index,'조각 '+c.index,c.size==null?'—':size(c.size),c.sha256||'—']){const td=document.createElement('td');td.textContent=value;td.title=String(value);tr.append(td)}$('#chunkRows').append(tr)}
 }catch(e){addMessage(e.message)}
}
function uploadProgress(name,percent,caption){
 $('#uploadPanel').hidden=false;
 $('#uploadTitle').textContent=(percent===100?'업로드 완료 · ':'업로드 중 · ')+name;
 const p=Math.max(0,Math.min(100,Math.floor(percent)));
 $('#uploadPercent').textContent=p+'%';
 $('#progressBar').style.width=p+'%';
 $('.progress-track').setAttribute('aria-valuenow',p);
 $('#uploadCaption').textContent=caption;
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function putPart(url,blob,filename,index,total,onProgress){let last;
for(let attempt=1;attempt<=5;attempt++){
 try{await new Promise((resolve,reject)=>{const xhr=new XMLHttpRequest();xhr.open('PUT',url);xhr.setRequestHeader('X-CSRF-Token',window.CSRF_TOKEN);xhr.setRequestHeader('Content-Type','application/octet-stream');
 xhr.upload.onprogress=e=>{if(e.lengthComputable){onProgress(e.loaded);status(`${filename}: 조각 ${index+1}/${total} 전송 중 · 재시도 ${attempt}/5`)}};
 xhr.onload=()=>{let d={};try{d=JSON.parse(xhr.responseText)}catch{};if(xhr.status>=200&&xhr.status<300)resolve();else reject(Error(d.error||`HTTP ${xhr.status}`))};
 xhr.onerror=()=>reject(Error('네트워크 오류'));xhr.send(blob)});
 return;
 }catch(e){last=e;if(attempt<5){status(`${filename}: 조각 ${index+1} 실패, ${attempt}번째 재시도 대기…`,true);await sleep(Math.min(1000*2**(attempt-1),10000))}}
}
throw last||Error('조각 업로드 실패')}
async function uploadOne(file,targetFolder=currentFolder){
 const fingerprint=[file.name,file.size,file.lastModified,file.type].join('|');
 const init=await api('/api/uploads/init',{method:'POST',headers,body:JSON.stringify({filename:file.name,size:file.size,mime_type:file.type||'application/octet-stream',fingerprint,folder_id:targetFolder})});
 const {upload_id,chunk_size,total_parts,received}=init;const done=new Set(received);
 const completedBytes=()=>[...done].reduce((n,i)=>n+Math.min(chunk_size,Math.max(0,file.size-i*chunk_size)),0);
 uploadProgress(file.name,file.size?completedBytes()/file.size*99:0,`${done.size}/${total_parts}개 조각 저장 완료`);
 if(init.resumed)status(`${file.name}: 중단된 업로드 이어받기 (${done.size}/${total_parts}개 조각)`);
 for(let i=0;i<total_parts;i++){if(done.has(i))continue;const blob=file.slice(i*chunk_size,Math.min(file.size,(i+1)*chunk_size));await putPart(`/api/uploads/${upload_id}/parts/${i}`,blob,file.name,i,total_parts,loaded=>uploadProgress(file.name,file.size?(completedBytes()+loaded)/file.size*99:0,`조각 ${i+1}/${total_parts} 전송 및 저장 중`));done.add(i);uploadProgress(file.name,file.size?completedBytes()/file.size*99:0,`${done.size}/${total_parts}개 조각 저장 완료`);status(`${file.name}: Discord 저장 ${done.size}/${total_parts}개 조각`)}
 uploadProgress(file.name,99,'업로드 마무리 중');
 await api(`/api/uploads/${upload_id}/complete`,{method:'POST',headers,body:JSON.stringify({})});
 uploadProgress(file.name,100,'업로드 완료');
 localStorage.removeItem('dd-upload-'+fingerprint);
 status('');
}
let uploading=false;
async function ensureUploadFolder(path){
 let parent=currentFolder;
 for(const part of path.split('/').filter(Boolean)){
  let found=folders.find(f=>f.parent_id===parent&&f.name===part);
  if(!found){found=await api('/api/folders',{method:'POST',headers,body:JSON.stringify({name:part,parent_id:parent})});folders.push(found)}
  parent=found.id;
 }
 return parent;
}
async function uploadFiles(list){
 if(uploading||!list.length)return;
 uploading=true;
 try{
  for(const file of list){try{
   const rel=file.webkitRelativePath||file.relativePath||file.name;
   const parts=rel.split('/');const target=parts.length>1?await ensureUploadFolder(parts.slice(0,-1).join('/')):currentFolder;
   const named=new File([file],parts[parts.length-1],{type:file.type,lastModified:file.lastModified});
   uploadProgress(rel,0,'업로드 준비 중');await uploadOne(named,target);
  }catch(e){$('#uploadTitle').textContent='업로드 실패 · '+file.name;$('#uploadCaption').textContent=e.message;status(`${file.name}: ${e.message} · 같은 파일을 다시 선택하면 이어받기를 시도합니다.`,true);break}}
  await load();
 }finally{if(!$('#uploadTitle').textContent.startsWith('업로드 실패'))$('#uploadPanel').hidden=true;uploading=false;$('#fileInput').value='';$('#folderInput').value=''}
}
async function downloadFolder(id,name){
 try{status('폴더를 ZIP으로 준비하고 있습니다.');const r=await fetch(`/api/folders/${id}/download`);if(!r.ok){let d={};try{d=await r.json()}catch{}throw Error(d.error||'폴더 다운로드 실패')}
 const blob=await r.blob(),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(name||'folder')+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);status('폴더 다운로드가 완료되었습니다.');
 }catch(e){status(e.message,true)}
}
// 파일 선택과 드래그 앤 드롭
$('#fileInput').addEventListener('change',e=>uploadFiles([...e.target.files]));
$('#folderInput').addEventListener('change',e=>uploadFiles([...e.target.files]));
const drop=$('#dropzone');
drop.addEventListener('click',()=>$('#fileInput').click());
drop.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#fileInput').click()}});
['dragenter','dragover'].forEach(type=>drop.addEventListener(type,e=>{e.preventDefault();drop.classList.add('drag')}));
['dragleave','drop'].forEach(type=>drop.addEventListener(type,e=>{e.preventDefault();drop.classList.remove('drag')}));
drop.addEventListener('drop',async e=>{
 const files=[];
 async function walk(entry,path=''){
  if(entry.isFile){await new Promise(resolve=>entry.file(file=>{Object.defineProperty(file,'relativePath',{value:path+file.name});files.push(file);resolve()},resolve));}
  else if(entry.isDirectory){const reader=entry.createReader();let all=[];while(true){const batch=await new Promise(resolve=>reader.readEntries(resolve,()=>resolve([])));if(!batch.length)break;all.push(...batch)}for(const child of all)await walk(child,path+entry.name+'/');}
 }
 const entries=[...(e.dataTransfer.items||[])].map(i=>i.webkitGetAsEntry?.()).filter(Boolean);
 if(entries.length){for(const entry of entries)await walk(entry)}else files.push(...e.dataTransfer.files);
 if(files.length)uploadFiles(files);
});

function previewKind(name){
 const ext=name.split('.').pop().toLowerCase();
 if(['png','jpg','jpeg','gif','webp','bmp','svg'].includes(ext))return 'image';
 if(['mp4','webm','mov','ogv'].includes(ext))return 'video';
 if(['mp3','wav','aac','ogg','m4a','flac'].includes(ext))return 'audio';
 if(ext==='pdf')return 'pdf';
 if(['html','htm'].includes(ext))return 'html';
 if('txt md csv log c h cpp hpp java py js jsx ts tsx css xml json php rb go rs sql yaml yml sh ps1 swift kt ini toml'.split(' ').includes(ext))return 'text';
 if('doc docx xls xlsx ppt pptx xps pages numbers key odt ods odp rtf tiff tif psd ai eps ps dxf ttf avi wmv mkv flv mpeg mpg mpeg4 3gp zip rar tar gz gzip tgz'.split(' ').includes(ext))return 'converted';
 return null;
}
async function showMediaPreview(file){
 const kind=previewKind(file.name);if(!kind)return;
 const dlg=document.createElement('dialog');dlg.className='media-preview';
 const head=document.createElement('header');const title=document.createElement('strong');title.textContent=file.name;
 const close=document.createElement('button');close.textContent='닫기';close.onclick=()=>dlg.close();head.append(title,close);
 const body=document.createElement('div');body.className='media-preview-body';dlg.append(head,body);document.body.append(dlg);
 dlg.addEventListener('close',()=>dlg.remove(),{once:true});dlg.showModal();
 const url=`/api/files/${file.id}/preview`;
 if(['text','html','converted','pdf'].includes(kind)){
  body.textContent='불러오는 중…';
  try{const r=await fetch(url);if(!r.ok){let message='미리보기를 불러오지 못했습니다.';try{message=(await r.json()).error||message}catch{}throw Error(message)}
   const type=r.headers.get('content-type')||'';
   if(type.includes('application/json')){
    const data=await r.json();body.replaceChildren();
    if(data.entries){const list=document.createElement('ul');for(const entry of data.entries){const item=document.createElement('li');item.textContent=entry.name+' · '+size(entry.size);list.append(item)}body.append(list)}
    else if(data.sheets){for(const sheet of data.sheets){const heading=document.createElement('h3');heading.textContent=sheet.name;const table=document.createElement('table');table.className='preview-sheet';for(const row of sheet.rows){const tr=table.insertRow();for(const value of row)tr.insertCell().textContent=value}body.append(heading,table)}}
    else{const pre=document.createElement('pre');pre.textContent=data.text||'표시할 내용이 없습니다.';body.append(pre)}
   }else if(type.includes('text/plain')){
    const content=await r.text();
    if(kind==='html'){const frame=document.createElement('iframe');frame.title=file.name;frame.setAttribute('sandbox','');frame.srcdoc=content;body.replaceChildren(frame)}
    else{const pre=document.createElement('pre');pre.textContent=content;body.replaceChildren(pre)}
   }else{const blob=await r.blob();const objectUrl=URL.createObjectURL(blob);dlg.addEventListener('close',()=>URL.revokeObjectURL(objectUrl),{once:true});
    const el=document.createElement(type.startsWith('image/')?'img':type.startsWith('video/')?'video':'iframe');if(el.tagName==='VIDEO')el.controls=true;el.src=objectUrl;el.title=file.name;body.replaceChildren(el)}
  }catch(e){body.textContent=e.message}
 }else{
  const el=document.createElement(kind==='image'?'img':kind==='video'?'video':kind==='audio'?'audio':'iframe');
  if(kind==='video'||kind==='audio')el.controls=true;
  if(kind==='pdf')el.title=file.name;
  el.src=url;el.addEventListener('error',()=>{body.textContent='미리보기를 불러오지 못했습니다.'});body.append(el);
 }
}

async function setupIntegrityControls(){
 const check=$('#integrityCheck');
 const cleanup=$('#integrityCleanup');
 const panel=$('#integrityPanel'),track=$('#integrityTrack');
 let checking=false,activeScanId=null,progressTimer=null,closingScan=false;
 const stopProgress=()=>{if(progressTimer){clearInterval(progressTimer);progressTimer=null}};
 const setProgress=value=>{
  const p=Math.max(0,Math.min(100,Math.floor(value)));
  $('#integrityPercent').textContent=p+'%';
  $('#integrityBar').style.width=p+'%';
  track.setAttribute('aria-valuenow',String(p));
 };
 $('#closeIntegrity').onclick=async()=>{
  if(checking&&activeScanId){
   closingScan=true;
   $('#closeIntegrity').disabled=true;
   $('#integrityTitle').textContent='검사 중단 중…';
   $('#integrityCaption').textContent='진행 중인 Discord 확인 요청을 중단하고 있습니다.';
   try{await api('/api/integrity/cancel',{method:'POST',headers,body:JSON.stringify({scan_id:activeScanId})})}catch{}
  }
  panel.hidden=true;
 };
 try{const admin=await api('/api/admin/status');cleanup.hidden=!admin.is_admin}catch{}
 check.onclick=async()=>{
  if(checking)return;
  checking=true;closingScan=false;
  activeScanId=crypto.randomUUID();
  const scanId=activeScanId;
  check.disabled=true;cleanup.disabled=true;
  check.querySelector('span:last-child').textContent='검사 중…';
  panel.hidden=false;
  $('#closeIntegrity').disabled=false;
  $('#integrityTitle').textContent='무결성 검사 중';
  setProgress(0);
  $('#integrityBar').style.transition='width .35s ease';
  track.classList.remove('indeterminate');
  track.setAttribute('aria-label','무결성 검사 진행 중');
  $('#integrityCaption').textContent='Discord 메시지 확인 중';
  // 서버가 진행률을 스트리밍하지 않으므로 완료 전에는 92%에서 대기합니다.
  let progress=0;
  progressTimer=setInterval(()=>{
   if(progress<92){progress+=Math.max(0.15,(92-progress)*0.035);setProgress(progress)}
  },120);
  const finishProgress=()=>new Promise(resolve=>{
   stopProgress();
   const start=Number.parseFloat($('#integrityPercent').textContent)||0;
   const began=performance.now(),duration=900;
   const tick=()=>{
    const t=Math.min(1,(performance.now()-began)/duration);
    setProgress(start+(100-start)*(1-Math.pow(1-t,3)));
    if(t<1)requestAnimationFrame(tick);else resolve();
   };
   requestAnimationFrame(tick);
  });
  try{
   const result=await api('/api/integrity/check',{method:'POST',headers,body:JSON.stringify({scan_id:scanId})});
   if(closingScan||activeScanId!==scanId){stopProgress();return}
   await finishProgress();
   if(closingScan||activeScanId!==scanId)return;
   track.setAttribute('aria-label','무결성 검사 완료');
   $('#integrityTitle').textContent='무결성 검사 완료';
   const summary=document.createElement('div');summary.className='integrity-summary';
   const metrics=[['전체',result.checked,'total'],['정상',result.available,'available'],['손실',result.missing,'missing'],['확인 불가',result.unknown,'unknown']];
   for(const [label,value,kind] of metrics){const item=document.createElement('span');item.className='integrity-metric '+kind;const strong=document.createElement('strong');strong.textContent=`${label} ${value}개`;item.append(strong);summary.append(item)}
   $('#integrityCaption').replaceChildren(summary);
   status(`무결성 검사 완료 · 전체 ${result.checked}개 / 정상 ${result.available}개 / 손실 ${result.missing}개 / 확인 불가 ${result.unknown}개`);
   await load();
  }catch(e){
   stopProgress();
   if(closingScan||activeScanId!==scanId)return;
   if(e.message==='요청 실패'||e.message.includes('409')){
    $('#integrityTitle').textContent='무결성 검사 중단됨';
    $('#integrityPercent').textContent='중단';
    $('#integrityCaption').textContent='검사가 중단되었습니다. 파일 상태는 변경하지 않았습니다.';
    status('무결성 검사가 중단되었습니다.');
   }else{
    track.setAttribute('aria-label','무결성 검사 실패');
    $('#integrityTitle').textContent='무결성 검사 실패';
    $('#integrityPercent').textContent='!';
    $('#integrityCaption').textContent=e.message;
    status(e.message,true);
   }
  }finally{
   stopProgress();
   if(activeScanId===scanId){
    checking=false;activeScanId=null;
    check.disabled=false;cleanup.disabled=false;
    check.querySelector('span:last-child').textContent='파일 무결성 검사';
    $('#closeIntegrity').disabled=false;
   }
  }
 };
 cleanup.onclick=async()=>{
  cleanup.disabled=true;
  try{const result=await api('/api/admin/missing',{method:'DELETE',headers});status(`손실된 DB 기록 ${result.deleted}개를 정리했습니다.`);await load()}
  catch(e){status(e.message,true)}finally{cleanup.disabled=false}
 };
}
document.querySelectorAll('.sidebar nav .nav[data-view]').forEach(button=>{
 button.addEventListener('click',()=>{
  const nextView=button.dataset.view;
  if(!['drive','recent','trash'].includes(nextView))return;
  view=nextView;
  currentFolder=null;
  document.querySelectorAll('.sidebar nav .nav[data-view]').forEach(item=>{
   const active=item===button;
   item.classList.toggle('active',active);
   item.setAttribute('aria-current',active?'page':'false');
  });
  $('#search').value='';
  load(false);
 });
});
$('#logout').addEventListener('click', async () => {
 const button=$('#logout');
 if(button.disabled)return;
 button.disabled=true;
 try {
  await api('/logout',{method:'POST',headers});
  window.location.assign('/login');
 } catch(e) {
  status(e.message,true);
  button.disabled=false;
 }
});
$('#search').addEventListener('input',()=>{
 if(view==='trash')return;
 if(view==='recent')load(false);else load(false);
});

setupIntegrityControls();load();
