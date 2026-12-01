/* Testansicht: Digitales Brandschutzbuch – fiktive Daten */
(function(){
  var D=window.DC, T=D.today();
  function mk(){
    return {
      tab:'ov', open:null, jf:'alle',
      checks:[
        {id:1,n:'Feuerlöscher: Sichtkontrolle (Standort, Plombe, Zugänglichkeit)',w:'Haustechnik',iv:90,last:-40},
        {id:2,n:'Fluchtwege und Notausgänge: frei und gekennzeichnet',w:'Haustechnik',iv:30,last:-12},
        {id:3,n:'Brandschutztüren und Feststellanlagen: Funktionskontrolle',w:'Haustechnik',iv:90,last:-110},
        {id:4,n:'Brandmeldeanlage: Funktionskontrolle der Zentrale',w:'Brandschutzbeauftragter',iv:30,last:-8},
        {id:5,n:'Sicherheitsbeleuchtung: Sichtkontrolle',w:'Haustechnik',iv:30,last:-31},
        {id:6,n:'Rauch- und Wärmeabzug: Funktionstest',w:'Externe Firma',iv:180,last:-150},
        {id:7,n:'Räumungsübung und Unterweisung',w:'Brandschutzbeauftragter',iv:365,last:-200}
      ],
      journal:[
        {d:-8,c:4,t:'Brandmeldeanlage: Funktionskontrolle der Zentrale',r:'ok',b:'Keine Störungen, Alarmtest erfolgreich',by:'M. Beispiel'},
        {d:-12,c:2,t:'Fluchtwege und Notausgänge: frei und gekennzeichnet',r:'ok',b:'',by:'S. Muster'},
        {d:-31,c:5,t:'Sicherheitsbeleuchtung: Sichtkontrolle',r:'mangel',b:'Leuchte im Stiegenhaus Kellergeschoß ohne Funktion',by:'S. Muster'},
        {d:-40,c:1,t:'Feuerlöscher: Sichtkontrolle (Standort, Plombe, Zugänglichkeit)',r:'ok',b:'',by:'S. Muster'},
        {d:-110,c:3,t:'Brandschutztüren und Feststellanlagen: Funktionskontrolle',r:'mangel',b:'Türschließer Tür T-07 schließt nicht vollständig',by:'M. Beispiel'}
      ],
      defects:[
        {id:'M-001',t:'Sicherheitsleuchte Stiegenhaus Kellergeschoß defekt',q:'Sicherheitsbeleuchtung',p:'mittel',s:'beauftragt',d:-31},
        {id:'M-002',t:'Türschließer T-07 schließt nicht vollständig',q:'Brandschutztüren',p:'hoch',s:'offen',d:-110}
      ],
      nextId:3
    };
  }
  var S=mk(), root=document.getElementById('app');
  function info(c){ var last=D.addDays(T,c.last), next=D.addDays(last,c.iv), days=D.diffDays(T,next);
    return {last:last,next:next,days:days,st:days<0?'bad':(days<=14?'warn':'ok')}; }
  var PC={hoch:'bad',mittel:'warn',niedrig:'gray'};
  function stats(){
    var over=0,soon=0; S.checks.forEach(function(c){var i=info(c); if(i.st==='bad')over++; else if(i.st==='warn')soon++;});
    var od=S.defects.filter(function(x){return x.s!=='erledigt';});
    return {over:over,soon:soon,openD:od.length,hi:od.filter(function(x){return x.p==='hoch';}).length,pct:Math.round((S.checks.length-over)/S.checks.length*100),n:S.journal.length};
  }
  function head(st){
    return '<div class="app-head"><div><h2>Brandschutzbuch · Verwaltungsgebäude Beispielstraße 5 (fiktiv)</h2><div class="sub">Brandschutzbeauftragter: M. Beispiel (fiktiv) · Eigenkontrollen laufend dokumentiert</div></div>'+
      '<div class="facts"><div class="fact '+(st.over?'bad':'ok')+'"><b>'+st.over+'</b><span>Kontrollen überfällig</span></div><div class="fact '+(st.hi?'bad':'ok')+'"><b>'+st.openD+'</b><span>Mängel offen</span></div><div class="fact ok"><b>'+st.n+'</b><span>Eintragungen</span></div></div></div>';
  }
  var TABS=[['ov','Übersicht'],['plan','Kontrollplan'],['jr','Eintragungen'],['mg','Mängel']];
  function tabs(st){
    var cnt={plan:st.over?'<span class="cnt red">'+st.over+'</span>':(st.soon?'<span class="cnt amber">'+st.soon+'</span>':''),mg:st.openD?'<span class="cnt amber">'+st.openD+'</span>':'',jr:'<span class="cnt">'+st.n+'</span>'};
    return '<div class="app-tabs" role="tablist">'+TABS.map(function(t){return '<button class="app-tab" role="tab" data-tab="'+t[0]+'" aria-selected="'+(S.tab===t[0])+'">'+t[1]+(cnt[t[0]]||'')+'</button>';}).join('')+'</div>';
  }
  function pOv(st){
    var rows=S.checks.map(function(c){return {c:c,i:info(c)};}).sort(function(a,b){return a.i.days-b.i.days;}).slice(0,4);
    var td=[]; if(st.over) td.push(['bad',st.over+' Kontrolle(n) überfällig — jetzt durchführen und eintragen.']); if(st.hi) td.push(['bad',st.hi+' Mangel/Mängel mit hoher Priorität offen.']); if(st.soon) td.push(['warn',st.soon+' Kontrolle(n) in den nächsten 14 Tagen fällig.']); if(!td.length) td.push(['','Keine offenen Punkte.']);
    return '<h3>Übersicht</h3><p class="lead">Das Brandschutzbuch dokumentiert die betriebliche Eigenkontrolle: wer hat wann was kontrolliert, mit welchem Ergebnis, und was wurde daraufhin veranlasst. Die digitale Führung rechnet Fälligkeiten automatisch und macht Lücken sofort sichtbar.</p>'+
      '<div class="kpis"><div class="kpi '+(st.over?'bad':'ok')+'"><b>'+st.pct+'%</b><span>Kontrollen im Intervall</span></div><div class="kpi '+(st.over?'bad':'ok')+'"><b>'+st.over+'</b><span>überfällig</span></div><div class="kpi '+(st.soon?'warn':'ok')+'"><b>'+st.soon+'</b><span>in 14 Tagen fällig</span></div><div class="kpi '+(st.hi?'bad':'warn')+'"><b>'+st.openD+'</b><span>offene Mängel</span></div></div>'+
      '<div class="two-col"><div class="box"><h4>Als Nächstes fällig</h4><ul class="todo">'+rows.map(function(r){return '<li class="'+(r.i.st==='ok'?'':r.i.st)+'">'+D.esc(r.c.n)+' — <strong>'+(r.i.days<0?(-r.i.days)+' Tage überfällig':'in '+r.i.days+' Tagen')+'</strong></li>';}).join('')+'</ul></div>'+
      '<div class="box"><h4>Handlungsbedarf</h4><ul class="todo">'+td.map(function(t){return '<li class="'+t[0]+'">'+t[1]+'</li>';}).join('')+'</ul></div></div>'+
      '<div class="hint"><strong>Hinweis:</strong> Nach Fachliteratur ergeben sich Anforderungen und Inhalt des Brandschutzbuchs aus der TRVB O 119 (Pkt. 4.6.9); geführt wird es vom Brandschutzbeauftragten im Rahmen der betrieblichen Eigenkontrolle. Kontrollpunkte und Intervalle in dieser Testansicht sind frei erfundene Beispiele — maßgeblich sind das Brandschutzkonzept und die Vorgaben für das jeweilige Objekt.</div>';
  }
  function pPlan(){
    var rows=S.checks.map(function(c){var i=info(c),lab=i.st==='bad'?'Überfällig':(i.st==='warn'?'Bald fällig':'In Ordnung');
      return '<tr><td><strong>'+D.esc(c.n)+'</strong></td><td>'+D.esc(c.w)+'</td><td class="nowrap">alle '+c.iv+' Tage</td><td class="nowrap">'+D.fmt(i.last)+'</td><td class="nowrap">'+D.fmt(i.next)+'</td><td><span class="chip '+i.st+'">'+lab+'</span></td><td><button class="btn-mini" data-new="'+c.id+'">Kontrolle eintragen</button></td></tr>';}).join('');
    var form='';
    if(S.open){ var c=S.checks.filter(function(x){return x.id===S.open;})[0];
      form='<form class="addform" id="entry"><h4>Eintragung: '+D.esc(c.n)+'</h4><div class="form-grid" style="grid-template-columns:1fr 1fr 1fr">'+
        '<div class="field"><label for="e-d">Datum</label><input id="e-d" type="date" value="'+D.iso(T)+'" max="'+D.iso(T)+'" required></div>'+
        '<div class="field"><label for="e-r">Ergebnis</label><select id="e-r"><option value="ok">in Ordnung</option><option value="mangel">Mangel festgestellt</option></select></div>'+
        '<div class="field"><label for="e-n">Kontrolliert von</label><input id="e-n" required placeholder="Name" value="M. Beispiel"></div>'+
        '<div class="field" style="grid-column:1/-1"><label for="e-b">Bemerkung / festgestellter Mangel</label><input id="e-b" placeholder="optional bei „in Ordnung“, Pflicht bei Mangel"></div></div>'+
        '<div style="margin-top:12px;display:flex;gap:8px"><button class="btn-solid" type="submit">Eintragen</button><button class="btn-ghost" type="button" data-cancel="1">Abbrechen</button></div></form>'; }
    return '<h3>Kontrollplan</h3><p class="lead">Jeder Kontrollpunkt hat Zuständigkeit, Intervall und automatische Fälligkeit. Klicken Sie auf „Kontrolle eintragen“ — die Eintragung landet im Journal, und bei einem Mangel entsteht automatisch ein Mängel-Eintrag.</p>'+
      '<div class="tbl-scroll"><table class="tbl" style="min-width:860px"><thead><tr><th>Kontrollpunkt</th><th>Zuständig</th><th>Intervall</th><th>Letzte Kontrolle</th><th>Nächste Fälligkeit</th><th>Status</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+form;
  }
  function pJr(){
    var L=S.journal.filter(function(j){return S.jf==='alle'||j.r===S.jf;}).sort(function(a,b){return b.d-a.d;});
    return '<h3>Eintragungen (Journal)</h3><p class="lead">Chronologisches Protokoll aller Kontrollen — unveränderbar nachvollziehbar und jederzeit auswertbar, etwa bei einer Behördenkontrolle oder gegenüber der Versicherung.</p>'+
      '<div class="toolbar"><select id="jf" aria-label="Filter"><option value="alle"'+(S.jf==='alle'?' selected':'')+'>Alle Eintragungen</option><option value="ok"'+(S.jf==='ok'?' selected':'')+'>Nur „in Ordnung“</option><option value="mangel"'+(S.jf==='mangel'?' selected':'')+'>Nur Mängel</option></select><span class="grow"></span><button class="btn-ghost" id="csv">Als CSV exportieren</button></div>'+
      '<div class="tbl-scroll"><table class="tbl"><thead><tr><th>Datum</th><th>Kontrollpunkt</th><th>Ergebnis</th><th>Bemerkung</th><th>Von</th></tr></thead><tbody>'+
      (L.map(function(j){return '<tr><td class="nowrap">'+D.fmt(D.addDays(T,j.d))+'</td><td>'+D.esc(j.t)+'</td><td><span class="chip '+(j.r==='ok'?'ok':'bad')+'">'+(j.r==='ok'?'in Ordnung':'Mangel')+'</span></td><td>'+D.esc(j.b)+'</td><td class="nowrap">'+D.esc(j.by)+'</td></tr>';}).join('')||'<tr><td colspan="5" class="empty">Keine Einträge.</td></tr>')+'</tbody></table></div>';
  }
  function pMg(){
    return '<h3>Mängel</h3><p class="lead">Aus Kontrollen entstandene Mängel mit Priorität und Status — bis zur Behebung offen sichtbar.</p>'+
      '<div class="tbl-scroll"><table class="tbl"><thead><tr><th>ID</th><th>Mangel</th><th>Bereich</th><th>Priorität</th><th>Festgestellt</th><th>Status</th></tr></thead><tbody>'+
      (S.defects.map(function(x,i){return '<tr><td class="nowrap"><strong>'+x.id+'</strong></td><td>'+D.esc(x.t)+'</td><td>'+D.esc(x.q)+'</td><td><span class="chip '+PC[x.p]+'">'+x.p+'</span></td><td class="nowrap">'+D.fmt(D.addDays(T,x.d))+'</td><td><select data-ds="'+i+'" aria-label="Status '+x.id+'">'+['offen','beauftragt','erledigt'].map(function(k){return '<option'+(x.s===k?' selected':'')+'>'+k+'</option>';}).join('')+'</select></td></tr>';}).join('')||'<tr><td colspan="6" class="empty">Keine Mängel.</td></tr>')+'</tbody></table></div>';
  }
  function render(){ var st=stats(); var p={ov:pOv,plan:pPlan,jr:pJr,mg:pMg}[S.tab](st);
    root.innerHTML=head(st)+'<div class="app-layout">'+tabs(st)+'<section class="app-panel" role="tabpanel">'+p+'</section></div>'; }
  root.addEventListener('click',function(e){
    var t=e.target.closest('[data-tab]'); if(t){S.tab=t.dataset.tab; S.open=null; render(); return;}
    var n=e.target.closest('[data-new]'); if(n){S.open=+n.dataset.new; render(); var f=document.getElementById('entry'); if(f) f.scrollIntoView({behavior:'smooth',block:'center'}); return;}
    if(e.target.closest('[data-cancel]')){S.open=null; render(); return;}
    if(e.target.id==='csv'){ var rows=[['Datum','Kontrollpunkt','Ergebnis','Bemerkung','Von']].concat(S.journal.map(function(j){return [D.fmt(D.addDays(T,j.d)),j.t,j.r==='ok'?'in Ordnung':'Mangel',j.b,j.by];})); D.download('brandschutzbuch-testansicht.csv','text/csv;charset=utf-8',D.csv(rows)); }
  });
  root.addEventListener('change',function(e){ var el=e.target;
    if(el.dataset.ds){ S.defects[+el.dataset.ds].s=el.value; render(); }
    if(el.id==='jf'){ S.jf=el.value; render(); } });
  root.addEventListener('submit',function(e){
    if(e.target.id!=='entry') return; e.preventDefault();
    var c=S.checks.filter(function(x){return x.id===S.open;})[0];
    var dt=D.parse(document.getElementById('e-d').value)||T, r=document.getElementById('e-r').value, b=document.getElementById('e-b').value.trim(), by=document.getElementById('e-n').value.trim();
    if(r==='mangel' && !b){ document.getElementById('e-b').focus(); document.getElementById('e-b').setAttribute('placeholder','Bitte den Mangel beschreiben'); return; }
    var off=D.diffDays(T,dt);
    S.journal.push({d:off,c:c.id,t:c.n,r:r,b:b,by:by});
    if(off>c.last) c.last=off;
    if(r==='mangel'){ S.defects.push({id:'M-'+('00'+S.nextId).slice(-3),t:b,q:c.n.split(':')[0],p:'mittel',s:'offen',d:off}); S.nextId++; }
    S.open=null; S.tab= r==='mangel'?'mg':'jr'; render();
  });
  var rb=document.getElementById('reset'); if(rb) rb.addEventListener('click',function(){S=mk(); render();});
  render();
})();
