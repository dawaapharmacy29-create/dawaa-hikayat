'use strict';
// "تم النشر" opens a ready WhatsApp message; nothing is stored on a server.
const menu=$('teamDialog'),body=$('teamBody');
const closeMenu=()=>{menu.close();body.replaceChildren()};
function reportText(){
 const d=day.branches[branch],n=$('doctor').value.trim();
 return '✅ تم نشر عروض '+pretty(day.date)+'\nالفرع: '+branches[branch]+'\nالدكتور: '+n+'\n'+d.title+'\nالساعة: '+clock(Date.now());
}
document.addEventListener('click',e=>{
 if(!e.target.closest('[data-action="record"]'))return;
 $('teamTitle').textContent='تم النشر في فرع '+branches[branch];
 body.innerHTML='<form id="doneForm"><label>اسم الدكتور<input id="doctor" autocomplete="name" maxlength="60" required placeholder="اكتب اسمك"></label><p>هيفتح واتساب برسالة جاهزة. اختار جروب الفريق وابعتها.</p><button class="primary">'+icon('share')+'افتح واتساب</button></form>';
 $('doctor').value=read('doctor');
 $('doneForm').onsubmit=ev=>{ev.preventDefault();if(!$('doctor').value.trim())return $('doctor').focus();save('doctor',$('doctor').value.trim());window.open('https://wa.me/?text='+encodeURIComponent(reportText()),'_blank','noopener');closeMenu()};
 menu.showModal();
});
$('tdClose').onclick=closeMenu;
menu.onclick=e=>{if(e.target===menu)closeMenu()};
menu.oncancel=e=>{e.preventDefault();closeMenu()};
boot();
