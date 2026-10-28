const list=document.querySelector('#materials-list');
const status=document.querySelector('#materials-status');
const search=document.querySelector('#materials-search');
const filter=document.querySelector('#materials-filter');
let materials=[];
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
 const link=document.createElement('a');link.className='button small';link.href=`/api/materials/${encodeURIComponent(item.id)}/download`;link.textContent='다운로드 ↓';link.setAttribute('aria-label',`${item.title} 다운로드`);
 info.append(tag,title,meta);row.append(info,link);list.append(row);
 }
 status.textContent=selected.length?`${selected.length}개의 자료`:(materials.length?'검색 결과가 없습니다.':'등록된 수업 자료가 없습니다. 자료가 등록되면 이곳에서 다운로드할 수 있습니다.');
}
async function refresh(){
 try { const response=await fetch('/api/materials');if(!response.ok)throw Error();const data=await response.json();if(!Array.isArray(data))throw Error();materials=data;
 const previous=filter.value;filter.replaceChildren(new Option('전체 교육과정',''));for(const category of [...new Set(materials.map(item=>item.category))].sort())filter.add(new Option(category,category));filter.value=previous;render();
 }catch{status.textContent='자료실에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.';}
}
search.addEventListener('input',render);filter.addEventListener('change',render);
document.querySelector('#materials-retry').addEventListener('click',refresh);
document.querySelector('#materials-upload').addEventListener('submit',async event=>{
 event.preventDefault();const form=event.currentTarget;const message=document.querySelector('#upload-status');const button=form.querySelector('button');const file=form.elements.file.files[0];
 if(!file || file.size===0 || file.size>20*1024*1024){message.textContent='내용이 있는 20MB 이하 파일을 선택해 주세요.';return;}
 button.disabled=true;message.textContent='자료를 업로드하고 있습니다…';
 try{const response=await fetch('/api/materials',{method:'POST',headers:{'Content-Type':'application/octet-stream','Authorization':`Bearer ${form.elements.password.value}`,'X-File-Name':encodeURIComponent(file.name),'X-Material-Title':encodeURIComponent(form.elements.title.value),'X-Material-Category':encodeURIComponent(form.elements.category.value)},body:file});const result=await response.json();if(!response.ok)throw Error(result.error);form.reset();message.textContent='자료가 등록되었습니다. 교육생이 바로 다운로드할 수 있습니다.';await refresh();}catch(error){message.textContent=error.message==='Failed to fetch'?'연결이 끊겼습니다. 등록 여부를 확인한 후 다시 시도해 주세요.':error.message;}finally{button.disabled=false;}
});
refresh();
