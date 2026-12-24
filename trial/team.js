'use strict';
const menu=$('teamDialog'),body=$('teamBody');
const closeMenu=()=>{if(menu.open)menu.close();body.replaceChildren()};
$('tdClose').onclick=closeMenu;
menu.onclick=e=>{if(e.target===menu)closeMenu()};
menu.oncancel=e=>{e.preventDefault();closeMenu()};
boot();
