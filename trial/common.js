'use strict';
const $=id=>document.getElementById(id), icon=k=>'<svg aria-hidden="true" class="ic"><use href="#i-'+k+'"/></svg>';
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const ar=n=>String(n).replace(/[0-9]/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]);
 const branches={shami:'الشامي',shukri:'شكري'};
 const tz='Africa/Cairo',getDay=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const pretty=iso=>new Intl.DateTimeFormat('ar-EG',{timeZone:tz,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(iso+'T12:00:00Z'));
 const clock=t=>new Intl.DateTimeFormat('ar-EG',{timeZone:tz,hour:'numeric',minute:'2-digit'}).format(new Date(t));
 const read=k=>{try{return localStorage.getItem('dawaa.'+k)||''}catch{return ''}};
 const save=(k,val)=>{try{localStorage.setItem('dawaa.'+k,val)}catch{}};
 // The trial copy opens on its first day until that day comes.
 const TRIAL=window.DAWAA_TRIAL||'',siteDay=()=>TRIAL>getDay()?TRIAL:getDay();

let branch=read('branch')==='shukri'?'shukri':'shami',iso=siteDay(),list,session=null,off=false;
