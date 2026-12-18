"use strict";
window.MHL = (() => {
  const $=id=>document.getElementById(id), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  const localDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-"), today=()=>localDate(new Date()), stamp=()=>new Date().toLocaleString("en-US",{month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit"});
  const clone=x=>JSON.parse(JSON.stringify(x));
  function load(key,seed){try{const v=JSON.parse(localStorage.getItem(key));return v&&v.version===seed.version?v:clone(seed)}catch{return clone(seed)}}
  function save(key,state){try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}}
  function reset(key){try{localStorage.removeItem(key)}catch{}}
  function notify(message){const t=$("toast");if(t){t.textContent=message;t.hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>t.hidden=true,5000)}}
  function persist(key,state,message){if(save(key,state))notify(message+" Saved to this browser.");else notify(message+" Not saved: browser storage unavailable or full.")}
  function deepLink(id){const u=new URL(location.href);u.searchParams.set("id",id);u.hash="";return u.href}
  function setId(id){try{history.replaceState(null,"",deepLink(id))}catch{}}
  function initial(assets){const requested=new URLSearchParams(location.search).get("id");if(requested&&assets.some(a=>a.id===requested.toUpperCase()))return requested.toUpperCase();if(requested)notify("This asset ID is not part of the fictional demo. Showing the first sample asset.");return assets[0].id}
  async function copyId(id){try{await navigator.clipboard.writeText(deepLink(id));notify("Asset-specific link copied. Program a compatible NFC tag with this URL.")}catch{prompt("Copy this asset's NFC URL:",deepLink(id))}}
  function csv(name,rows){const safe=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};const b=new Blob([rows.map(row=>row.map(safe).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(b),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify("CSV export created.")}
  function photo(file){return new Promise((resolve,reject)=>{if(!file||!file.type.startsWith("image/")||file.size>12*1024*1024){reject(new Error("Choose an image under 12 MB."));return}const r=new FileReader();r.onerror=()=>reject(new Error("Unable to read image."));r.onload=()=>{const im=new Image();im.onerror=()=>reject(new Error("Unsupported or unreadable image."));im.onload=()=>{const c=document.createElement("canvas"),ratio=Math.min(1,800/Math.max(im.width,im.height));c.width=Math.max(1,Math.round(im.width*ratio));c.height=Math.max(1,Math.round(im.height*ratio));try{c.getContext("2d").drawImage(im,0,0,c.width,c.height);resolve(c.toDataURL("image/jpeg",.65))}catch{reject(new Error("Unable to process image."))}};im.src=r.result};r.readAsDataURL(file)})}
  function photosHTML(asset){return '<div class="photo-grid">'+(asset.photos||[]).map((p,i)=>'<figure><img src="'+esc(p)+'" alt="Locally attached evidence photo '+(i+1)+'"><button type="button" class="small secondary" data-remove-photo="'+i+'">Remove</button></figure>').join("")+'</div><label class="photo-control">Attach evidence (optional)<input id="photo-input" type="file" accept="image/*"></label><small class="muted">Up to three compressed images per record. They stay in this browser. Do not attach private information.</small>'}
  function historyHTML(log){return '<div class="timeline">'+(log.length?log.map(e=>'<article><span>'+esc(e.time)+'</span><strong>'+esc(e.action)+'</strong><p>'+esc(e.detail)+'</p></article>').join(""):'<p class="muted">No activity yet.</p>')+'</div>'}
  function log(asset,action,detail){asset.log.unshift({time:stamp(),action,detail});asset.log=asset.log.slice(0,80)}
  return {$,esc,localDate,today,stamp,clone,load,save,reset,persist,notify,deepLink,setId,initial,copyId,csv,photo,photosHTML,historyHTML,log};
})();
