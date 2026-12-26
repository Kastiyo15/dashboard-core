import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bindMenu,bindDialog,createToast} from '../js/index.js';
// Lightweight DOM doubles exercise bindings/lifecycle; not a browser rendering test.
class Node extends EventTarget {
  constructor(doc,rect={left:10,top:10,right:110,bottom:50,width:100,height:40}){super();this.ownerDocument=doc;this.rect=rect;this.attrs=new Map();this.style={};this.dataset={};this.children=[];this.isConnected=true;this.hidden=false;this.open=false;}
  getBoundingClientRect(){return this.rect;}
  getAttribute(k){return this.attrs.get(k)??null;}
  setAttribute(k,v){this.attrs.set(k,String(v));}
  removeAttribute(k){this.attrs.delete(k);}
  contains(e){return e===this||this.children.some(x=>x.contains(e));}
  focus(){this.ownerDocument.activeElement=this;}
  closest(){return null;}
  querySelectorAll(){return this.children;}
  querySelector(){return this.children[0]??null;}
  replaceChildren(...children){this.children=children;}
  showModal(){this.open=true;}
  close(){this.open=false;this.dispatchEvent(new Event('close'));}
}
function doc(){const d=new EventTarget();d.defaultView=new EventTarget();d.defaultView.matchMedia=()=>({matches:true});d.documentElement={clientWidth:320,clientHeight:640};d.createElement=()=>new Node(d);return d;}
function key(k){const e=new Event('keydown',{cancelable:true});Object.defineProperty(e,'key',{value:k});return e;}
test('menu opens near trigger, keyboard moves and Escape restores, destroy unbinds',()=>{
 const d=doc(),trigger=new Node(d),menu=new Node(d),first=new Node(d),last=new Node(d);menu.replaceChildren(first,last);menu.id='menu';trigger.focus();
 const binding=bindMenu(trigger,menu);trigger.dispatchEvent(new Event('click'));assert.equal(trigger.getAttribute('aria-expanded'),'true');assert(!menu.hidden);assert.equal(d.activeElement,first);menu.dispatchEvent(key('ArrowDown'));assert.equal(d.activeElement,last);menu.dispatchEvent(key('Escape'));assert(menu.hidden);assert.equal(d.activeElement,trigger);binding.destroy();trigger.dispatchEvent(new Event('click'));assert.equal(trigger.getAttribute('aria-expanded'),null);
});
test('dialog initial heading focus prevents select focus and restores trigger',()=>{
 const d=doc(),trigger=new Node(d),dialog=new Node(d),heading=new Node(d);dialog.replaceChildren(heading);trigger.focus();
 const binding=bindDialog(dialog);binding.open(trigger);assert(dialog.open);assert.equal(d.activeElement,heading);assert.equal(heading.getAttribute('autofocus'),'');binding.close();assert(!dialog.open);assert.equal(d.activeElement,trigger);binding.destroy();assert.equal(heading.getAttribute('autofocus'),null);
});
test('toast plain text, actionable persistence, undo once and focus restoration',()=>{
 const d=doc(),trigger=new Node(d),host=new Node(d);trigger.focus();let calls=0;
 const toast=createToast(host);toast.show('<b>Removed</b>',{actionLabel:'Undo',onAction:()=>calls++});
 const [status,action]=host.children;assert.equal(status.textContent,'<b>Removed</b>');assert(!host.hidden);assert(!action.hidden);action.focus();action.dispatchEvent(new Event('click'));assert(host.hidden);assert.equal(d.activeElement,trigger);assert.equal(calls,1);action.dispatchEvent(new Event('click'));assert.equal(calls,1);toast.destroy();assert.equal(host.children.length,0);
});
