/* OPS JARC Testansichten – gemeinsame Helfer (nur im Speicher, keine Datenspeicherung) */
window.DC = (function(){
  var MS = 86400000;
  function today(){ var d=new Date(); return new Date(d.getFullYear(),d.getMonth(),d.getDate()); }
  function addDays(d,n){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n); }
  function addMonths(d,n){ var r=new Date(d.getFullYear(),d.getMonth()+n,d.getDate()); return r; }
  function diffDays(a,b){ return Math.round((b-a)/MS); }
  function pad(n){ return (n<10?'0':'')+n; }
  function fmt(d){ return d? pad(d.getDate())+'.'+pad(d.getMonth()+1)+'.'+d.getFullYear() : '–'; }
  function iso(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
  function parse(s){ if(!s) return null; var p=s.split('-'); return new Date(+p[0],+p[1]-1,+p[2]); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function ring(pct){ var r=56,c=2*Math.PI*r,off=c*(1-pct/100);
    return '<div class="ring"><svg viewBox="0 0 132 132"><circle class="bg" cx="66" cy="66" r="'+r+'" fill="none" stroke-width="12"/><circle class="fg" cx="66" cy="66" r="'+r+'" fill="none" stroke-width="12" stroke-linecap="round" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'"/></svg><div class="num">'+pct+'%<small>erledigt</small></div></div>'; }
  function download(name,mime,text){
    try{ var b=new Blob([text],{type:mime}); var a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){URL.revokeObjectURL(a.href); a.remove();},500);}catch(e){}
  }
  function csv(rows){ return '﻿'+rows.map(function(r){return r.map(function(c){c=String(c==null?'':c).replace(/"/g,'""'); return '"'+c+'"';}).join(';');}).join('\r\n'); }
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  return {today:today,addDays:addDays,addMonths:addMonths,diffDays:diffDays,fmt:fmt,iso:iso,parse:parse,esc:esc,ring:ring,download:download,csv:csv,clone:clone};
})();
