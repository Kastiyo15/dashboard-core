import {bindMenu,bindDialog,createToast} from '../js/index.js';
const $=id=>document.getElementById(id);
const toast=createToast($('toast')),menu=bindMenu($('menu-trigger'),$('options')),settings=bindDialog($('settings'));
$('theme').addEventListener('change',e=>document.body.dataset.theme=e.target.value);
$('save').onclick=()=>toast.show('Changes saved (demo)');
$('undo-demo').onclick=()=>toast.show('Item removed (demo)',{actionLabel:'Undo',onAction:()=>toast.show('Item restored (demo)')});
$('dialog-trigger').onclick=e=>settings.open(e.currentTarget);
$('filter').onclick=e=>{const b=e.currentTarget;b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));};
$('options').addEventListener('click',e=>{const b=e.target.closest('[role=menuitem]');if(b)toast.show(b.textContent+' (demo)');});
