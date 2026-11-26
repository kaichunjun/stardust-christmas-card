const $=selector=>document.querySelector(selector);
const themes=[['玫瑰粉','#e9adca',331],['香槟金','#e4ca96',42],['冰蓝','#aed2ed',207],['松针绿','#a5d4bd',151],['丁香紫','#d1b6ee',270]];
const defaults={title:'Merry Christmas',message:'have a good day, always.',color:0,photo:''};
let card={...defaults},busy=false;
const query=new URLSearchParams(location.hash.slice(1));
for(const [key,limit] of [['title',42],['message',80]])if(query.has(key))card[key]=query.get(key).slice(0,limit);
const index=Number(query.get('color'));
if(Number.isInteger(index)&&themes[index])card.color=index;
const initialPhoto=query.get('photo')||'';
if(initialPhoto.length<12000&&/^[A-Za-z0-9_\-]+$/.test(initialPhoto))card.photo=initialPhoto;
function refresh(){
 $('h1').textContent=card.title||defaults.title;$('#subtitle').textContent=card.message;
 setHue(themes[card.color][2]);$('.photo').hidden=!card.photo;$('.remove').hidden=!card.photo;
 if(card.photo)$('.photo img').src='data:image/jpeg;base64,'+card.photo.replaceAll('-','+').replaceAll('_','/');
 else $('.photo img').removeAttribute('src');
 [...$('#colors').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===card.color));
 $('textarea').hidden=true;$('#feedback').textContent='';
}
function updateUrl(){const params=new URLSearchParams();for(const key of Object.keys(defaults))if(card[key]!==defaults[key])params.set(key,card[key]);
 const url=new URL(location.href);url.hash=params.toString();history.replaceState(null,'',url);return url.href}
function rotation(){document.querySelector('#rotate span').textContent=rotating?'正在旋转':'开始旋转';$('#rotate').setAttribute('aria-pressed',rotating)}
$('#rotate').onclick=()=>{rotating=!rotating;rotation()};rotation();
themes.forEach(([name,color],i)=>{const b=document.createElement('button');b.className='swatch';b.style.setProperty('--c',color);b.setAttribute('aria-label',name);b.title=name;b.onclick=()=>{card.color=i;refresh()};$('#colors').append(b)});
for(const key of ['title','message']){const el=$('#'+key);el.value=card[key];el.oninput=()=>{card[key]=el.value;refresh()}}
$('#edit').onclick=()=>$('dialog').showModal();$('.close').onclick=$('#preview').onclick=()=>$('dialog').close();$('dialog').onclose=updateUrl;
$('.remove').onclick=()=>{card.photo='';$('#file').value='';refresh()};
$('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;busy=true;$('#share').disabled=true;$('#feedback').textContent='正在制作照片挂饰…';
 const src=URL.createObjectURL(file);
 try{const img=new Image();img.src=src;await img.decode();
 const canvas=document.createElement('canvas'),context=canvas.getContext('2d');const side=Math.min(img.width,img.height);
 for(const size of [188,144,100,72]){
 canvas.width=canvas.height=size;context.fillStyle='#fff';context.fillRect(0,0,size,size);context.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,size,size);
 const data=canvas.toDataURL('image/jpeg',.55).split(',')[1];if(data.length<6000){card.photo=data.replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');break;}}
 refresh();updateUrl();
 }catch{$('#feedback').textContent='这张照片暂时读不到，请选 JPG、PNG 或 WebP。'}finally{URL.revokeObjectURL(src);busy=false;$('#share').disabled=false}
};
$('#share').onclick=async()=>{if(busy)return;const url=updateUrl();try{await navigator.clipboard.writeText(url);$('#feedback').textContent='链接已复制，可以发给同学啦。'}catch{const box=$('textarea');box.value=url;box.hidden=false;box.focus();box.select();$('#feedback').textContent='长按或按 Ctrl / ⌘ + C 复制链接。'}};
refresh();
