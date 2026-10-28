const list=document.querySelector('#materials-list');
const status=document.querySelector('#materials-status');
const search=document.querySelector('#materials-search');
const filter=document.querySelector('#materials-filter');
const dialog=document.querySelector('#materials-dialog');
const form=document.querySelector('#materials-upload');
const message=document.querySelector('#upload-status');
const deleteDialog=document.querySelector('#materials-delete-dialog');
const deleteForm=document.querySelector('#materials-delete');
let materials=[];
let editingId=null;
let deletingId=null;
let busy=false;
const connectionMessage='자료 저장 서버에 연결되지 않았습니다. 홈페이지 운영자가 자료실 서버와 저장 공간을 연결해야 합니다.';
async function readMaterialsResponse(response){
 const text=await response.text();let data;
 try{data=JSON.parse(text);}catch{
  if(response.status===413)throw Error('파일이 서버의 업로드 용량 제한을 초과했습니다. 더 작은 파일로 시도해 주세요.');
  if(response.status>=500)throw Error('자료실 서버에서 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
  throw Error(connectionMessage);
 }
 if(!response.ok)throw Error(typeof data?.error==='string'?data.error:'자료를 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.');
 return data;
}
window.readMaterialsResponse=readMaterialsResponse;
function syncFilters(){
 const previous=filter.value;
 filter.replaceChildren(new Option('전체 교육과정',''));
 for(const category of [...new Set(materials.map(item=>item.category))].sort())filter.add(new Option(category,category));
 filter.value=[...filter.options].some(option=>option.value===previous)?previous:'';
 render();
}
function openEditor(item=null){
 if(busy)return;
 editingId=item?.id || null;form.reset();message.textContent='';
 document.querySelector('#materials-dialog-title').textContent=item?'수업 자료 수정':'수업 자료 추가';
 form.elements.title.value=item?.title || '';form.elements.category.value=item?.category || '';
 form.elements.file.required=!item;
 document.querySelector('#materials-file-label').textContent=item?'교체할 파일 (선택)':'파일 선택';
 document.querySelector('#materials-current-file').textContent=item?`현재 파일: ${item.filename} · 파일을 선택하지 않으면 현재 파일을 유지합니다.`:'';
 document.querySelector('#materials-save').textContent=item?'수정 저장':'자료 추가';
 dialog.showModal();
}
function openDelete(item){
 if(busy)return;
 deletingId=item.id;deleteForm.reset();
 document.querySelector('#materials-delete-title').textContent=`“${item.title}” 자료와 파일을 삭제할까요?`;
 document.querySelector('#delete-status').textContent='';deleteDialog.showModal();
}
function render(){
 const query=search.value.trim().toLocaleLowerCase();
 const selected=materials.filter(item=>(!filter.value || item.category===filter.value) && `${item.title} ${item.filename} ${item.category}`.toLocaleLowerCase().includes(query));
 list.replaceChildren();
 for(const item of selected){
 const row=document.createElement('article');row.className='material-row';
 const info=document.createElement('div');
 const tag=document.createElement('span');tag.className='tag';tag.textContent=item.category;
 const title=document.createElement('h3');title.textContent=item.title;
 const meta=document.createElement('p');meta.textContent=`${item.filename} · ${(item.size/1024/1024).toFixed(2)} MB · ${new Date(item.created).toLocaleDateString('ko-KR')}`;
 const actions=document.createElement('div');actions.className='material-actions';
 const link=document.createElement('a');link.className='button small';link.href=item.downloadUrl && /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(item.downloadUrl)?item.downloadUrl:`/api/materials/${encodeURIComponent(item.id)}/download`;link.textContent='다운로드 ↓';link.setAttribute('aria-label',`${item.title} 다운로드`);
 const edit=document.createElement('button');edit.type='button';edit.textContent='수정';edit.setAttribute('aria-label',`${item.title} 수정`);edit.addEventListener('click',()=>openEditor(item));
 const remove=document.createElement('button');remove.type='button';remove.className='danger-outline';remove.textContent='삭제';remove.setAttribute('aria-label',`${item.title} 삭제`);remove.addEventListener('click',()=>openDelete(item));
 info.append(tag,title,meta);actions.append(link,edit,remove);row.append(info,actions);list.append(row);
 }
 status.textContent=selected.length?`${selected.length}개의 자료`:(materials.length?'검색 결과가 없습니다.':'등록된 수업 자료가 없습니다. 자료가 등록되면 이곳에서 다운로드할 수 있습니다.');
}
async function refresh(){
 try{const data=await readMaterialsResponse(await fetch('/api/materials'));if(!Array.isArray(data))throw Error(connectionMessage);materials=data;syncFilters();}
 catch(error){status.textContent=error instanceof TypeError?'자료실에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.':error.message;}
}
function setBusy(value){busy=value;for(const button of document.querySelectorAll('.materials-dialog button'))button.disabled=value;}
search.addEventListener('input',render);filter.addEventListener('change',render);
document.querySelector('#materials-retry').addEventListener('click',refresh);
document.querySelector('#materials-add').addEventListener('click',()=>openEditor());
for(const modal of [dialog,deleteDialog]){
 modal.addEventListener('cancel',event=>{if(busy)event.preventDefault();});
 modal.addEventListener('close',()=>{if(!busy)modal.querySelector('form').reset();});
 modal.querySelector('[data-close]').addEventListener('click',()=>{if(!busy)modal.close();});
}
form.addEventListener('submit',async event=>{
 event.preventDefault();if(busy)return;
 const file=form.elements.file.files[0];
 if((!editingId && !file) || (file && (file.size===0 || file.size>20*1024*1024))){message.textContent='내용이 있는 20MB 이하 파일을 선택해 주세요.';return;}
 setBusy(true);message.textContent=file?'자료를 업로드하고 있습니다…':'수정 내용을 저장하고 있습니다…';
 try{
 const metadata={title:form.elements.title.value,category:form.elements.category.value,filename:file?.name};
 const password=form.elements.password.value;let item;
 if(file && window.uploadMaterialToCloud){
 if(editingId)metadata.replacementFor=editingId;
 item=await window.uploadMaterialToCloud(file,metadata,password,percent=>{message.textContent=`자료를 업로드하고 있습니다… ${percent}%`;});
 }else if(file){
 const headers={'Content-Type':'application/octet-stream',Authorization:`Bearer ${password}`,'X-File-Name':encodeURIComponent(file.name),'X-Material-Title':encodeURIComponent(metadata.title),'X-Material-Category':encodeURIComponent(metadata.category)};
 if(editingId)headers['X-Material-Id']=editingId;
 item=await readMaterialsResponse(await fetch('/api/materials',{method:editingId?'PUT':'POST',headers,body:file}));
 }else{
 item=await readMaterialsResponse(await fetch('/api/materials',{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:`Bearer ${password}`},body:JSON.stringify({...metadata,id:editingId})}));
 }
 if(editingId)materials=materials.map(current=>current.id===editingId?item:current);else materials.unshift(item);
 syncFilters();const saved=editingId?'자료가 수정되었습니다.':'자료가 추가되었습니다.';
 setBusy(false);dialog.close();status.textContent=saved;
 }catch(error){message.textContent=error instanceof TypeError?'연결이 끊겼습니다. 자료 목록을 확인한 후 다시 시도해 주세요.':error.message;}
 finally{setBusy(false);}
});
deleteForm.addEventListener('submit',async event=>{
 event.preventDefault();if(busy || !deletingId)return;
 const output=document.querySelector('#delete-status');setBusy(true);output.textContent='자료를 삭제하고 있습니다…';
 try{
 await readMaterialsResponse(await fetch('/api/materials',{method:'DELETE',headers:{'Content-Type':'application/json',Authorization:`Bearer ${deleteForm.elements.password.value}`},body:JSON.stringify({id:deletingId})}));
 materials=materials.filter(item=>item.id!==deletingId);syncFilters();setBusy(false);deleteDialog.close();status.textContent='자료와 파일이 삭제되었습니다.';
 }catch(error){output.textContent=error instanceof TypeError?'연결하지 못했습니다. 잠시 후 다시 시도해 주세요.':error.message;}
 finally{setBusy(false);}
});
refresh();
