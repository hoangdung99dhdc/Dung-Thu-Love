(async()=>{
const $=id=>document.getElementById(id), c=window.COUPLE_CONFIG||{};
const msg=t=>{$('coupleStatus').textContent=t};
if(!c.url||!c.key||!window.supabase){msg('Hòm thư đang chờ kết nối Supabase. Album cũ vẫn hoạt động trên thiết bị này.');return;}
const s=window.supabase.createClient(c.url,c.key);let user=null,members=[];
const checked=async p=>{const {data,error}=await p;if(error)throw error;return data};
const run=fn=>async e=>{e?.preventDefault();try{await fn()}catch(err){msg(err.message||'Có lỗi xảy ra.')}};
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
const btn=(text,fn)=>{const n=el('button',text);n.type='button';n.onclick=run(async()=>{n.disabled=true;try{await fn()}finally{n.disabled=false}});return n};
const name=id=>members.find(m=>m.id===id)?.name||'Người thương';
async function refresh(){
if(!user)return;
const letters=await checked(s.rpc('list_love_letters'));$('letterList').replaceChildren();
for(const l of letters){const card=el('article');card.className='love-card';card.append(el('h3',(l.sender===user.id?'📤 ':'💌 ')+l.title),el('p',name(l.sender)+' → '+name(l.recipient)+' · '+new Date(l.created_at).toLocaleString('vi-VN')));
if(l.body!==null){const body=el('p',l.body);body.style.whiteSpace='pre-wrap';card.append(body);if(l.sender===user.id)card.append(el('small',l.opened?'Đã mở thư':'Chưa mở · '+l.attempts+'/2 lượt'));}
else {card.append(el('strong',l.attempts>=2?'🔒 Đã hết lượt mở thư':`🔐 Còn ${2-l.attempts}/2 lượt`),el('p',l.question));if(l.attempts<2)l.options.forEach((o,i)=>card.append(btn('ABCD'[i]+'. '+o,async()=>{if(!confirm('Chốt đáp án này?'))return;card.querySelectorAll('button').forEach(b=>b.disabled=true);try{const correct=await checked(s.rpc('try_love_letter',{p_id:l.id,p_choice:i}));msg(correct?'Mở thư thành công 💗':'Chưa đúng rồi!');await refresh()}finally{card.querySelectorAll('button').forEach(b=>b.disabled=false)}})));}
$('letterList').append(card)}
if(!letters.length)$('letterList').append(el('p','Chưa có thư. Viết lá thư đầu tiên nhé!'));
const posts=await checked(s.from('couple_posts').select('*').order('created_at',{ascending:false}).limit(100));$('sharedList').replaceChildren();
for(const p of posts){const card=el('article');card.className='love-card';card.append(el('small',name(p.author)+' · '+new Date(p.created_at).toLocaleString('vi-VN')),el('p',p.content));if(p.kind==='photo'){const data=await checked(s.storage.from('couple-photos').createSignedUrl(p.path,600));const img=el('img');img.src=data.signedUrl;img.alt=p.content||'Ảnh kỷ niệm';img.loading='lazy';card.append(img)}if(p.author===user.id)card.append(btn('Xóa',async()=>{if(!confirm('Xóa kỷ niệm chung này?'))return;await checked(s.from('couple_posts').delete().eq('id',p.id));if(p.path)await checked(s.storage.from('couple-photos').remove([p.path]));await refresh()}));$('sharedList').append(card)}
}
async function session(){const {data}=await s.auth.getSession();user=data.session?.user||null;$('coupleLogin').hidden=!!user;$('couplePrivate').hidden=true;if(!user){$('coupleLogin').hidden=false;$('letterList').replaceChildren();$('sharedList').replaceChildren();msg('Đăng nhập để vào thế giới riêng.');return;}members=await checked(s.from('couple_members').select('id,name'));if(members.length!==2||!members.some(m=>m.id===user.id)){await s.auth.signOut();user=null;$('coupleLogin').hidden=false;msg('Tài khoản chưa được cấp quyền cho cặp đôi.');return;}$('couplePrivate').hidden=false;msg('Xin chào '+name(user.id)+' 💗');await refresh()}
$('coupleLogin').onsubmit=run(async()=>{await checked(s.auth.signInWithPassword({email:$('coupleEmail').value,password:$('couplePassword').value}));$('couplePassword').value='';await session()});
$('coupleLogout').onclick=run(async()=>{await checked(s.auth.signOut());await session()});$('coupleRefresh').onclick=run(refresh);
$('letterForm').onsubmit=run(async()=>{await checked(s.rpc('send_love_letter',{p_title:$('letterTitle').value,p_question:$('letterQuestion').value,p_options:[0,1,2,3].map(i=>$('option'+i).value),p_answer:Number($('letterAnswer').value),p_body:$('letterBody').value}));$('letterForm').reset();msg('Đã gửi thư 💌');await refresh()});
$('sharedForm').onsubmit=run(async()=>{await checked(s.from('couple_posts').insert({kind:$('sharedKind').value,content:$('sharedText').value.trim()}));$('sharedForm').reset();msg('Đã chia sẻ 💗');await refresh()});
$('sharedPhotoForm').onsubmit=run(async()=>{const f=$('sharedPhoto').files[0];if(!f)return;if(f.size>5242880||!['image/jpeg','image/png','image/webp','image/gif'].includes(f.type))throw Error('Chọn ảnh JPG, PNG, WebP hoặc GIF tối đa 5 MB.');const path=user.id+'/'+crypto.randomUUID();await checked(s.storage.from('couple-photos').upload(path,f,{contentType:f.type}));try{await checked(s.from('couple_posts').insert({kind:'photo',content:$('sharedCaption').value,path}))}catch(e){await s.storage.from('couple-photos').remove([path]);throw e}$('sharedPhotoForm').reset();msg('Đã thêm ảnh chung!');await refresh()});
await run(session)();
})();
