const list=document.querySelector('#materials-list');
const status=document.querySelector('#materials-status');
const search=document.querySelector('#materials-search');
const filter=document.querySelector('#materials-filter');
let materials=[];
const connectionMessage='자료 저장 서버에 연결되지 않았습니다. 홈페이지 운영자가 자료실 서버와 저장 공간을 연결해야 합니다.';
async function readMaterialsResponse(response){
 const text=await response.text();
 let data;
 try{data=JSON.parse(text);}catch{
  if(response.status===413)throw Error('파일이 서버의 업로드 용량 제한을 초과했습니다. 더 작은 파일로 시도해 주세요.');
  if(response.status>=500)throw Error('자료실 서버에서 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
  throw Error(connectionMessage);
 }
 if(!response.ok)throw Error(typeof data?.error==='string'?data.error:'자료를 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.');
 return data;
}
window.readMaterialsResponse=readMaterialsResponse;
function render(){
 const query=search.value.trim().toLocaleLowerCase();
 const selected=materials.filter(item=>(!filter.value || item.category===filter.value) && `${item.title} ${item.filename} ${item.category}`.toLocaleLowerCase().includes(query));
 list.replaceChildren();
 for(const item of selected){
 const row=document.createElement('article'); row.className='material-row';
 const info=document.createElement('div');
 const tag=document.createElement('span');tag.className='tag';tag.textContent=item.category;
 const title=document.createElement('h3');title.textContent=item.title;
 const meta=document.createElement('p');meta.textContent=`${item.filename} · ${(item.size/1024/1024).toFixed(2)} MB · ${new Date(item.created).toLocaleDateString('ko-KR')}`;
 const link=document.createElement('a');link.className='button small';link.href=item.downloadUrl && /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(item.downloadUrl)?item.downloadUrl:`/api/materials/${encodeURIComponent(item.id)}/download`;link.textContent='다운로드 ↓';link.setAttribute('aria-label',`${item.title} 다운로드`);
 info.append(tag,title,meta);row.append(info,link);list.append(row);
 }
 status.textContent=selected.length?`${selected.length}개의 자료`:(materials.length?'검색 결과가 없습니다.':'등록된 수업 자료가 없습니다. 자료가 등록되면 이곳에서 다운로드할 수 있습니다.');
}
async function refresh(){
 try { const response=await fetch('/api/materials');const data=await readMaterialsResponse(response);if(!Array.isArray(data))throw Error(connectionMessage);materials=data;
 const previous=filter.value;filter.replaceChildren(new Option('전체 교육과정',''));for(const category of [...new Set(materials.map(item=>item.category))].sort())filter.add(new Option(category,category));filter.value=previous;render();
 }catch(error){status.textContent=error instanceof TypeError?'자료실에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.':error.message;}
}
search.addEventListener('input',render);filter.addEventListener('change',render);
document.querySelector('#materials-retry').addEventListener('click',refresh);
document.querySelector('#materials-upload').addEventListener('submit',async event=>{
 event.preventDefault();const form=event.currentTarget;const message=document.querySelector('#upload-status');const button=form.querySelector('button');const file=form.elements.file.files[0];
 if(!file || file.size===0 || file.size>20*1024*1024){message.textContent='내용이 있는 20MB 이하 파일을 선택해 주세요.';return;}
 button.disabled=true;message.textContent='자료를 업로드하고 있습니다…';
 try{
 if(window.uploadMaterialToCloud){
 await window.uploadMaterialToCloud(file,{title:form.elements.title.value,category:form.elements.category.value,filename:file.name},form.elements.password.value,percent=>{message.textContent=`자료를 업로드하고 있습니다… ${percent}%`;});
 }else{
 const response=await fetch('/api/materials',{method:'POST',headers:{'Content-Type':'application/octet-stream','Authorization':`Bearer ${form.elements.password.value}`,'X-File-Name':encodeURIComponent(file.name),'X-Material-Title':encodeURIComponent(form.elements.title.value),'X-Material-Category':encodeURIComponent(form.elements.category.value)},body:file});await readMaterialsResponse(response);
 }
 form.reset();message.textContent='자료가 등록되었습니다. 교육생이 바로 다운로드할 수 있습니다.';await refresh();}catch(error){message.textContent=error.message==='Failed to fetch'?'연결이 끊겼습니다. 등록 여부를 확인한 후 다시 시도해 주세요.':error.message;}finally{button.disabled=false;}
});
refresh();
