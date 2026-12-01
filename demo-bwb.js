/* Testansicht: Digitales Bauwerksbuch – fiktive Daten */
(function(){
  var D=window.DC, T=D.today();
  function mk(){
    return {
      obj:{name:'Musterhaus Beispielgasse 12 (fiktiv)',adresse:'1xxx Wien – Beispieldaten',baujahr:1898,flaeche:420,klein:false,adresspunkte:1},
      docs:[
        {n:'Baubewilligung (Originalbau)',j:'1897',s:'digital'},
        {n:'Benützungsbewilligung / Kollaudierung',j:'1898',s:'papier'},
        {n:'Bewilligung Aufstockung Dachgeschoß',j:'1994',s:'digital'},
        {n:'Fertigstellungsanzeige Dachgeschoß',j:'1996',s:'fehlt'},
        {n:'Bescheid Fassadensanierung',j:'2008',s:'papier'}
      ],
      parts:[
        {n:'Fassade, Zierelemente, Gesimse',g:'Gebäudehülle',iv:24,last:-120,q:'ZT'},
        {n:'Dach und Dachrinnen',g:'Gebäudehülle',iv:12,last:-400,q:'Baumeister (planend)'},
        {n:'Auskragende Bauteile (Balkone, Erker)',g:'Gebäudehülle',iv:12,last:-60,q:'ZT'},
        {n:'Fenster Straßenseite',g:'Gebäudehülle',iv:36,last:-200,q:'Baumeister (planend)'},
        {n:'Stiegenhaus und Geländer',g:'Erschließung',iv:12,last:-340,q:'Baumeister (planend)'},
        {n:'Tragwerk: Decken',g:'Tragwerk',iv:60,last:-45,q:'ZT'},
        {n:'Kellergewölbe und Fundament',g:'Tragwerk',iv:60,last:-45,q:'ZT'}
      ],
      defects:[
        {id:'BG-001',b:'Fassade',t:'Lose Putzteile im Bereich Gesimse 2. OG, Gefahr von Abstürzen',p:'hoch',m:'Abklopfen, Sicherung, Gerüst für Sanierung beauftragen',s:'beauftragt',f:60},
        {id:'BG-002',b:'Stiegenhaus',t:'Geländer im 3. OG wackelt am Wandanschluss',p:'hoch',m:'Befestigung erneuern, Standfestigkeit prüfen lassen',s:'offen',f:30},
        {id:'BG-003',b:'Dach',t:'Rinnenhaken vereinzelt korrodiert',p:'mittel',m:'Austausch im Zuge der Dachwartung',s:'offen',f:120},
        {id:'BG-004',b:'Keller',t:'Haarrisse im Kellergewölbe, Beobachtung',p:'niedrig',m:'Rissmonitoring, Kontrolle bei Folgeprüfung',s:'erledigt',f:-20}
      ],
      reg:[false,false,false,false],
      tab:'ov', filt:{s:'alle',p:'alle'}
    };
  }
  var S=mk(); var root=document.getElementById('app');

  function deadline(){
    var o=S.obj;
    if(o.klein) return {k:'ex',txt:'Ausgenommen (Kleingartenhaus / Kleingartenwohnhaus)'};
    if(o.flaeche<=50) return {k:'ex',txt:'Ausgenommen (bebaute Grundfläche höchstens 50 m²)'};
    if(o.baujahr<1919) return {k:'d',date:new Date(2027,11,31),txt:'31.12.2027 (Errichtung vor 1.1.1919)'};
    if(o.baujahr<1945) return {k:'d',date:new Date(2030,11,31),txt:'31.12.2030 (Errichtung 1.1.1919 bis 1.1.1945)'};
    return {k:'no',txt:'Keine generelle Pflicht für Bestand ab 1945 – die Behörde kann das Bauwerksbuch in begründeten Fällen verlangen'};
  }
  function partInfo(p){
    var last=D.addDays(T,p.last), next=D.addMonths(last,p.iv), days=D.diffDays(T,next);
    var st=days<0?'bad':(days<=90?'warn':'ok');
    return {last:last,next:next,days:days,st:st};
  }
  var DOCS={digital:['Vorhanden, digitalisiert','ok'],papier:['Vorhanden, nur Papier','warn'],beantragt:['Fehlt – Planarchiv beantragt','blue'],fehlt:['Fehlt','bad']};
  function stats(){
    var dd=S.docs.filter(function(d){return d.s==='digital';}).length;
    var docPct=Math.round(dd/S.docs.length*100);
    var over=0,soon=0; S.parts.forEach(function(p){var i=partInfo(p); if(i.st==='bad')over++; else if(i.st==='warn')soon++;});
    var partPct=Math.round((S.parts.length-over)/S.parts.length*100);
    var openDef=S.defects.filter(function(x){return x.s!=='erledigt';});
    var hi=openDef.filter(function(x){return x.p==='hoch';}).length;
    var defPct=Math.round((S.defects.length-openDef.length)/S.defects.length*100);
    var regN=S.reg.filter(Boolean).length, regPct=Math.round(regN/4*100);
    var total=Math.round((docPct+partPct+defPct+regPct)/4);
    return {docPct:docPct,over:over,soon:soon,partPct:partPct,openDef:openDef.length,hi:hi,defPct:defPct,regN:regN,regPct:regPct,total:total,missing:S.docs.filter(function(d){return d.s==='fehlt';}).length,paper:S.docs.filter(function(d){return d.s==='papier';}).length};
  }

  function head(st){
    var dl=deadline(), facts='';
    if(dl.k==='d'){ var days=D.diffDays(T,dl.date); var cls=days<0?'bad':(days<400?'warn':'ok');
      facts+='<div class="fact '+cls+'"><b>'+(days<0?'überschritten':days)+'</b><span>'+(days<0?'Frist':'Tage bis Stichtag')+'</span></div>'; }
    else facts+='<div class="fact"><b>–</b><span>Kein Stichtag</span></div>';
    facts+='<div class="fact ok"><b>'+st.total+'%</b><span>Vollständigkeit</span></div>';
    facts+='<div class="fact '+(st.hi?'bad':'ok')+'"><b>'+st.hi+'</b><span>Gebrechen hoch/offen</span></div>';
    return '<div class="app-head"><div><h2>'+D.esc(S.obj.name)+'</h2><div class="sub">'+D.esc(S.obj.adresse)+' · Baujahr '+S.obj.baujahr+' · '+S.obj.flaeche+' m² bebaute Fläche</div></div><div class="facts">'+facts+'</div></div>';
  }
  var TABS=[['ov','Übersicht'],['obj','Objektdaten'],['docs','Unterlagen'],['plan','Prüfplan'],['def','Baugebrechen'],['reg','Registrierung']];
  function tabs(st){
    var cnt={docs:st.missing?'<span class="cnt red">'+st.missing+'</span>':'',plan:st.over?'<span class="cnt red">'+st.over+'</span>':(st.soon?'<span class="cnt amber">'+st.soon+'</span>':''),def:st.openDef?'<span class="cnt amber">'+st.openDef+'</span>':'',reg:'<span class="cnt">'+st.regN+'/4</span>'};
    return '<div class="app-tabs" role="tablist">'+TABS.map(function(t){return '<button class="app-tab" role="tab" data-tab="'+t[0]+'" aria-selected="'+(S.tab===t[0])+'">'+t[1]+(cnt[t[0]]||'')+'</button>';}).join('')+'</div>';
  }

  function pOv(st){
    var dl=deadline(), box, todos=[];
    if(dl.k==='ex') box='<div class="status-box ok"><b>Keine Bauwerksbuch-Pflicht nach §128a Abs. 3:</b> '+D.esc(dl.txt)+'.</div>';
    else if(dl.k==='no') box='<div class="status-box warn"><b>Hinweis:</b> '+D.esc(dl.txt)+'.</div>';
    else { var days=D.diffDays(T,dl.date); box='<div class="status-box '+(days<0?'bad':(days<400?'warn':'ok'))+'"><b>Stichtag: '+D.esc(dl.txt)+'.</b><br>'+(days<0?'Die Frist ist abgelaufen.':'Noch '+days+' Tage. Erstellung, Erstüberprüfung und Registrierung müssen bis dahin abgeschlossen sein.')+'</div>'; }
    if(st.missing) todos.push(['bad',st.missing+' Unterlage(n) fehlen – Planarchiv-Einsicht bei der MA 37 frühzeitig beantragen.']);
    if(st.paper) todos.push(['warn',st.paper+' Unterlage(n) liegen nur auf Papier vor – digitalisieren.']);
    if(st.over) todos.push(['bad',st.over+' Prüfung(en) überfällig – Folgeprüfung beauftragen.']);
    if(st.soon) todos.push(['warn',st.soon+' Prüfung(en) in den nächsten 90 Tagen fällig.']);
    if(st.hi) todos.push(['bad',st.hi+' Baugebrechen mit hoher Priorität offen.']);
    if(st.regN<4 && dl.k==='d') todos.push(['warn','Registrierung nicht abgeschlossen ('+st.regN+' von 4 Schritten).']);
    if(!todos.length) todos.push(['','Aktuell keine offenen Punkte.']);
    return '<h3>Übersicht</h3><p class="lead">Der aktuelle Stand des Bauwerksbuchs auf einen Blick — berechnet aus den Daten der anderen Reiter. Ändern Sie dort etwas, aktualisiert sich diese Ansicht sofort.</p>'+
      '<div class="overview-top">'+D.ring(st.total)+box+'</div>'+
      '<div class="kpis"><div class="kpi '+(st.missing?'bad':'ok')+'"><b>'+st.docPct+'%</b><span>Unterlagen digital vollständig</span></div>'+
      '<div class="kpi '+(st.over?'bad':(st.soon?'warn':'ok'))+'"><b>'+st.over+'</b><span>Prüfungen überfällig</span></div>'+
      '<div class="kpi '+(st.hi?'bad':'warn')+'"><b>'+st.openDef+'</b><span>Baugebrechen offen</span></div>'+
      '<div class="kpi '+(st.regN===4?'ok':'warn')+'"><b>'+st.regN+'/4</b><span>Registrierungsschritte</span></div></div>'+
      '<div class="box"><h4>Nächste Schritte</h4><ul class="todo">'+todos.map(function(t){return '<li class="'+t[0]+'">'+t[1]+'</li>';}).join('')+'</ul></div>'+
      '<div class="hint"><strong>Hinweis:</strong> Diese Ansicht dient dem <em>Führen</em> und Organisieren. Das Bauwerksbuch selbst erstellen und die Erstüberprüfung durchführen dürfen ausschließlich befugte Personen (Ziviltechniker, gerichtlich beeidete Sachverständige, Berechtigte nach den Berufsvorschriften).</div>';
  }
  function pObj(){
    var o=S.obj, dl=deadline();
    return '<h3>Objektdaten und Stichtag</h3><p class="lead">Baujahr und Fläche bestimmen, ob und bis wann ein Bauwerksbuch nötig ist. Probieren Sie es aus — der Stichtag oben rechnet live mit.</p>'+
      '<div class="form-grid">'+
      '<div class="field"><label for="f-bj">Errichtungsjahr</label><input id="f-bj" type="number" min="1500" max="2100" value="'+o.baujahr+'" data-obj="baujahr"></div>'+
      '<div class="field"><label for="f-fl">Bebaute Grundfläche (m²)</label><input id="f-fl" type="number" min="1" max="100000" value="'+o.flaeche+'" data-obj="flaeche"></div>'+
      '<div class="field"><label for="f-ap">Anzahl Adresspunkte (Bauwerke)</label><input id="f-ap" type="number" min="1" max="20" value="'+o.adresspunkte+'" data-obj="adresspunkte"></div>'+
      '<div class="field"><label>&nbsp;</label><label class="check"><input type="checkbox" '+(o.klein?'checked':'')+' data-obj="klein"> Kleingartenhaus / Kleingartenwohnhaus</label></div>'+
      '</div><div class="status-box '+(dl.k==='d'?'warn':'ok')+'" style="margin-top:20px;max-width:760px"><b>Ergebnis:</b> '+D.esc(dl.txt)+'.</div>'+
      '<div class="hint">Je Adresspunkt ist die Erstellungsbestätigung einzeln zu registrieren, auch wenn mehrere Bauwerke in einem Bauwerksbuch zusammengefasst sind.</div>';
  }
  function pDocs(){
    var rows=S.docs.map(function(d,i){
      var opts=Object.keys(DOCS).map(function(k){return '<option value="'+k+'"'+(d.s===k?' selected':'')+'>'+DOCS[k][0]+'</option>';}).join('');
      return '<tr><td>'+D.esc(d.n)+'</td><td class="nowrap">'+d.j+'</td><td><select data-doc="'+i+'" aria-label="Status '+D.esc(d.n)+'">'+opts+'</select></td><td><span class="chip '+DOCS[d.s][1]+'">'+DOCS[d.s][0].split(',')[0]+'</span></td></tr>';
    }).join('');
    return '<h3>Unterlagen</h3><p class="lead">Baubewilligungen, Fertigstellungsanzeigen und Benützungsbewilligungen sind Pflichtbestandteil des Bauwerksbuchs. Fehlende Unterlagen können im Planarchiv der Behörde eingesehen werden.</p>'+
      '<div class="tbl-scroll"><table class="tbl"><thead><tr><th>Dokument</th><th>Jahr</th><th>Status ändern</th><th>Ampel</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
      '<div class="hint"><strong>Praxis:</strong> Ein bestimmtes Dateiformat ist nicht vorgeschrieben. Pläne müssen nicht zwingend maßstäblich sein; leichte Verzerrungen etwa beim Abfotografieren sind tolerierbar, solange der Plan lesbar bleibt.</div>';
  }
  function pPlan(){
    var rows=S.parts.map(function(p,i){
      var f=partInfo(p), lab=f.st==='bad'?'Überfällig':(f.st==='warn'?'Bald fällig':'In Ordnung');
      return '<tr><td><strong>'+D.esc(p.n)+'</strong><br><span style="color:var(--muted);font-size:12px">'+p.g+'</span></td>'+
        '<td><select data-iv="'+i+'" aria-label="Intervall '+D.esc(p.n)+'">'+[12,24,36,60].map(function(m){return '<option value="'+m+'"'+(p.iv===m?' selected':'')+'>alle '+(m/12)+' Jahr'+(m>12?'e':'')+'</option>';}).join('')+'</select></td>'+
        '<td class="nowrap">'+D.fmt(f.last)+'</td><td class="nowrap">'+D.fmt(f.next)+'<br><span style="font-size:11.5px;color:var(--muted)">'+(f.days<0?(-f.days)+' Tage überfällig':'in '+f.days+' Tagen')+'</span></td>'+
        '<td>'+D.esc(p.q)+'</td><td><span class="chip '+f.st+'">'+lab+'</span></td><td><button class="btn-mini" data-done="'+i+'">Prüfung heute erfassen</button></td></tr>';
    }).join('');
    return '<h3>Prüfplan mit Intervallen</h3><p class="lead">Zu prüfen sind Bauteile, deren Zustandsverschlechterung Menschen gefährden kann — Gebäudehülle, Erschließung und Tragwerk. Intervalle und Qualifikation der prüfenden Personen legt die sachverständige Person bauteilspezifisch fest. Die Fälligkeiten rechnet die Ansicht automatisch.</p>'+
      '<div class="tbl-scroll"><table class="tbl" style="min-width:860px"><thead><tr><th>Bauteil</th><th>Intervall</th><th>Letzte Prüfung</th><th>Nächste Fälligkeit</th><th>Prüfer-Qualifikation</th><th>Status</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
      '<div class="hint"><strong>Beispieldaten:</strong> Intervalle und Qualifikationen sind frei erfunden. Pauschale Intervalle sind in der Realität nicht möglich — sie werden individuell durch die sachverständige Person festgelegt.</div>';
  }
  function pDef(){
    var L=S.defects.filter(function(x){return (S.filt.s==='alle'||x.s===S.filt.s)&&(S.filt.p==='alle'||x.p===S.filt.p);});
    var pc={hoch:'bad',mittel:'warn',niedrig:'gray'};
    var rows=L.map(function(x){
      var idx=S.defects.indexOf(x); var fr=D.addDays(T,x.f);
      var opts=['offen','beauftragt','erledigt'].map(function(k){return '<option'+(x.s===k?' selected':'')+'>'+k+'</option>';}).join('');
      return '<tr><td class="nowrap"><strong>'+x.id+'</strong></td><td>'+D.esc(x.b)+'</td><td>'+D.esc(x.t)+'</td><td><span class="chip '+pc[x.p]+'">'+x.p+'</span></td><td>'+D.esc(x.m)+'</td><td class="nowrap">'+D.fmt(fr)+'</td><td><select data-ds="'+idx+'" aria-label="Status '+x.id+'">'+opts+'</select></td></tr>';
    }).join('');
    return '<h3>Verzeichnis der Baugebrechen und Maßnahmenplan</h3><p class="lead">Jedes Gebrechen erhält eine eindeutige ID, eine Priorität und eine zugeordnete Maßnahme. So bleibt Verortung und Behebung nachvollziehbar.</p>'+
      '<div class="toolbar"><select id="fs" aria-label="Status filtern">'+['alle','offen','beauftragt','erledigt'].map(function(k){return '<option value="'+k+'"'+(S.filt.s===k?' selected':'')+'>Status: '+k+'</option>';}).join('')+'</select>'+
      '<select id="fp" aria-label="Priorität filtern">'+['alle','hoch','mittel','niedrig'].map(function(k){return '<option value="'+k+'"'+(S.filt.p===k?' selected':'')+'>Priorität: '+k+'</option>';}).join('')+'</select><span class="grow"></span><button class="btn-ghost" id="csv">Als CSV exportieren</button></div>'+
      '<div class="tbl-scroll"><table class="tbl" style="min-width:900px"><thead><tr><th>ID</th><th>Bauteil</th><th>Gebrechen</th><th>Priorität</th><th>Maßnahme</th><th>Frist</th><th>Status</th></tr></thead><tbody>'+(rows||'<tr><td colspan="7" class="empty">Keine Einträge für diesen Filter.</td></tr>')+'</tbody></table></div>'+
      '<form class="addform" id="addDef"><h4>Neues Baugebrechen erfassen</h4><div class="form-grid">'+
      '<div class="field"><label for="n-b">Bauteil</label><input id="n-b" required placeholder="z. B. Balkon 2. OG"></div>'+
      '<div class="field"><label for="n-p">Priorität</label><select id="n-p"><option>hoch</option><option selected>mittel</option><option>niedrig</option></select></div>'+
      '<div class="field"><label for="n-f">Frist in Tagen</label><input id="n-f" type="number" min="1" value="90"></div>'+
      '<div class="field full" style="grid-column:1/-1"><label for="n-t">Beschreibung des Gebrechens</label><input id="n-t" required placeholder="Was wurde festgestellt?"></div>'+
      '<div class="field full" style="grid-column:1/-1"><label for="n-m">Maßnahme</label><input id="n-m" required placeholder="Was soll geschehen?"></div></div>'+
      '<div style="margin-top:12px"><button class="btn-solid" type="submit">Eintrag hinzufügen</button></div></form>';
  }
  var REGSTEPS=[
    ['Erstellungsbestätigung der befugten Person liegt vor','PDF, qualifiziert elektronisch signiert (z. B. mit ID Austria). Eingescannte Unterschriften genügen nicht.'],
    ['Bestätigung der Erstüberprüfung liegt vor','Von der prüfenden Person unterfertigt (bei Bestandsgebäuden).'],
    ['Registrierung in der Bauwerksbuchdatenbank durchgeführt','Je Adresspunkt. Hochgeladen werden die Bestätigungen — nicht das Bauwerksbuch selbst.'],
    ['Registrierungsbestätigung (E-Mail) abgelegt','Aufbewahren — wird bei späteren Bauvorhaben benötigt.']
  ];
  function pReg(){
    return '<h3>Registrierung (§128c BO)</h3><p class="lead">Die Registrierung ist Voraussetzung dafür, dass die Behörde die Erfüllung der Pflicht kontrollieren kann. Haken Sie die Schritte ab:</p>'+
      '<div style="display:flex;flex-direction:column;gap:14px;max-width:760px">'+REGSTEPS.map(function(r,i){return '<label class="check box" style="padding:14px 16px"><input type="checkbox" data-reg="'+i+'" '+(S.reg[i]?'checked':'')+'><span><strong>'+r[0]+'</strong><br><span style="color:var(--muted);font-size:12.5px">'+r[1]+'</span></span></label>';}).join('')+'</div>';
  }
  function render(){
    var st=stats(); var p={ov:pOv,obj:pObj,docs:pDocs,plan:pPlan,def:pDef,reg:pReg}[S.tab](st);
    root.innerHTML=head(st)+'<div class="app-layout">'+tabs(st)+'<section class="app-panel" role="tabpanel">'+p+'</section></div>';
  }
  root.addEventListener('click',function(e){
    var t=e.target.closest('[data-tab]'); if(t){S.tab=t.dataset.tab; render(); return;}
    var d=e.target.closest('[data-done]'); if(d){S.parts[+d.dataset.done].last=0; render(); return;}
    if(e.target.id==='csv'){
      var rows=[['ID','Bauteil','Gebrechen','Priorität','Maßnahme','Frist','Status']].concat(S.defects.map(function(x){return [x.id,x.b,x.t,x.p,x.m,D.fmt(D.addDays(T,x.f)),x.s];}));
      D.download('baugebrechen-testansicht.csv','text/csv;charset=utf-8',D.csv(rows));
    }
  });
  root.addEventListener('change',function(e){
    var el=e.target;
    if(el.dataset.obj){ var k=el.dataset.obj; S.obj[k]= el.type==='checkbox'?el.checked:(+el.value||0); render(); return; }
    if(el.dataset.doc){ S.docs[+el.dataset.doc].s=el.value; render(); return; }
    if(el.dataset.iv){ S.parts[+el.dataset.iv].iv=+el.value; render(); return; }
    if(el.dataset.ds){ S.defects[+el.dataset.ds].s=el.value; render(); return; }
    if(el.dataset.reg){ S.reg[+el.dataset.reg]=el.checked; render(); return; }
    if(el.id==='fs'){ S.filt.s=el.value; render(); return; }
    if(el.id==='fp'){ S.filt.p=el.value; render(); return; }
  });
  root.addEventListener('submit',function(e){
    if(e.target.id==='addDef'){ e.preventDefault();
      var n=S.defects.length+1, id='BG-'+('00'+n).slice(-3);
      S.defects.push({id:id,b:document.getElementById('n-b').value.trim(),t:document.getElementById('n-t').value.trim(),p:document.getElementById('n-p').value,m:document.getElementById('n-m').value.trim(),s:'offen',f:+document.getElementById('n-f').value||90});
      S.filt={s:'alle',p:'alle'}; render();
    }
  });
  var rb=document.getElementById('reset'); if(rb) rb.addEventListener('click',function(){S=mk(); render();});
  render();
})();
