/* Testansicht: Lückenlose Objektübergabe bei Hausverwaltungswechsel – fiktive Daten */
(function(){
  var D=window.DC, T=D.today();
  function mk(){
    var g=function(t,items){return {t:t,items:items.map(function(x){return {n:x[0],h:x[1]||'',k:!!x[2],s:'offen'};})};};
    return {
      date:D.iso(D.addDays(T,21)), open:{0:true}, proto:false,
      groups:[
        g('Stammdaten und Verträge',[
          ['Eigentümerliste mit Nutzwerten und Anteilen','Aktueller Stand lt. Grundbuch',true],
          ['Mieterliste und Mietverträge','',false],
          ['Dienstleisterverträge (Reinigung, Winterdienst, Aufzugswartung)','Kündigungsfristen beachten',false],
          ['Versicherungspolizzen (Gebäude, Haftpflicht)','',true],
          ['Beschlüsse und Protokolle der Eigentümerversammlungen','',false]]),
        g('Technik, Sicherheit und Bauwerksbuch',[
          ['Bauwerksbuch (elektronisch) samt Registrierungsbestätigung','Pflichtbestandteil bei Altbauten vor 1945',true],
          ['Prüfplan mit Intervallen und Fälligkeiten','',true],
          ['Verzeichnis der Baugebrechen und Maßnahmenplan','',true],
          ['Brandschutzbuch und Brandschutzplan','',true],
          ['Prüfberichte (Aufzug, Elektro, Blitzschutz, Gas, ÖNORM B 1300)','',false],
          ['Pläne, Bescheide, Bewilligungen (digital)','',false]]),
        g('Finanzen',[
          ['Letzte Abrechnung und Belegsammlung','',false],
          ['Stand der Rücklage','Kontoauszug zum Übergabestichtag',true],
          ['Offene Posten und Rückstände','',true],
          ['Laufende Reparaturaufträge mit Kostenrahmen','',false]]),
        g('Schlüssel und Zugänge',[
          ['Schlüsselliste und Schlüsselübergabe','Generalschlüssel, Technikräume, Dach',true],
          ['Zugangscodes und Zugänge zu Zählerportalen','',false],
          ['Ansprechpartner Dienstleister und Notdienste','',false]]),
        g('Offene Fristen und Verfahren',[
          ['Laufende Behördenverfahren und Aufträge','',true],
          ['Offene Mängelmeldungen der Bewohner','',false],
          ['Anstehende Wartungs- und Prüftermine','',false]])
      ],
      fristen:[
        {d:30,t:'Prüfung Geländer Stiegenhaus (Folgeprüfung Bauwerksbuch)'},
        {d:75,t:'Aufzug: wiederkehrende Überprüfung'},
        {d:120,t:'Brandschutz: Funktionskontrolle Brandschutztüren'},
        {d:400,t:'Stichtag Bauwerksbuch: 31.12.2027 (Errichtung vor 1919)'}
      ]
    };
  }
  var S=mk(), root=document.getElementById('app');
  var ST={offen:'Offen',uebergeben:'Übergeben',nv:'Nicht vorhanden',na:'Nicht zutreffend'};
  function stats(){
    var tot=0,done=0,gap=0,critOpen=0,crit=0;
    S.groups.forEach(function(g){g.items.forEach(function(i){
      if(i.s==='na') return; tot++; if(i.k) crit++;
      if(i.s==='uebergeben') done++;
      if(i.s==='nv' && i.k) gap++;
      if(i.s==='offen' && i.k) critOpen++;
    });});
    return {tot:tot,done:done,pct:tot?Math.round(done/tot*100):100,gap:gap,critOpen:critOpen,crit:crit};
  }
  function head(st){
    return '<div class="app-head"><div><h2>Objektübergabe · Wohnhaus Musterstraße 5 (fiktiv)</h2><div class="sub">Von <strong>Verwaltung Alt GmbH</strong> an <strong>Verwaltung Neu KG</strong> (beide fiktiv) · Übergabetermin: <input type="date" id="ud" value="'+S.date+'" style="font:inherit;border:1px solid var(--gray3);border-radius:8px;padding:3px 8px"></div></div>'+
      '<div class="facts"><div class="fact ok"><b>'+st.pct+'%</b><span>übergeben</span></div><div class="fact '+(st.critOpen?'warn':'ok')+'"><b>'+st.critOpen+'</b><span>kritisch offen</span></div><div class="fact '+(st.gap?'bad':'ok')+'"><b>'+st.gap+'</b><span>kritische Lücken</span></div></div></div>';
  }
  var TABS=[['chk','Übergabe-Checkliste'],['fr','Fristen &amp; Übernahme'],['pr','Übergabeprotokoll']];
  function tabs(st){
    var cnt={chk:st.gap?'<span class="cnt red">'+st.gap+'</span>':(st.critOpen?'<span class="cnt amber">'+st.critOpen+'</span>':'')};
    return '<div class="app-tabs" role="tablist">'+TABS.map(function(t){return '<button class="app-tab" role="tab" data-tab="'+t[0]+'" aria-selected="'+(S.tab===t[0])+'">'+t[1]+(cnt[t[0]]||'')+'</button>';}).join('')+'</div>';
  }
  S.tab='chk';
  function pChk(st){
    var acc=S.groups.map(function(g,gi){
      var tot=0,done=0; g.items.forEach(function(i){ if(i.s!=='na'){tot++; if(i.s==='uebergeben')done++;} });
      var items=g.items.map(function(i,ii){
        var cls=i.s==='uebergeben'?'st-ok':((i.s==='nv'&&i.k)?'st-gap':'');
        return '<div class="item '+cls+'"><div class="t">'+D.esc(i.n)+(i.k?'<span class="crit">kritisch</span>':'')+(i.h?'<small>'+D.esc(i.h)+'</small>':'')+(i.s==='nv'&&i.k?'<small style="color:#B91C1C">Lücke: fehlt und ist für den Betrieb relevant — Nachlieferung oder Ersatz klären.</small>':'')+'</div>'+
          '<select data-it="'+gi+'-'+ii+'" aria-label="Status: '+D.esc(i.n)+'">'+Object.keys(ST).map(function(k){return '<option value="'+k+'"'+(i.s===k?' selected':'')+'>'+ST[k]+'</option>';}).join('')+'</select></div>';
      }).join('');
      return '<div class="acc'+(S.open[gi]?' open':'')+'"><button class="acc-h" data-acc="'+gi+'" aria-expanded="'+(!!S.open[gi])+'"><span>'+g.t+'</span><span class="meta">'+done+' / '+tot+'<span class="bar"><i style="width:'+(tot?Math.round(done/tot*100):100)+'%"></i></span></span></button><div class="acc-b">'+items+'</div></div>';
    }).join('');
    return '<h3>Übergabe-Checkliste</h3><p class="lead">Jede Unterlage und jede Information wird einzeln quittiert. „Kritisch“ markiert, was für Sicherheit, Fristen und Haftung entscheidend ist. Fehlt etwas Kritisches, entsteht eine sichtbare Lücke statt eines unbemerkten Informationsverlusts.</p>'+
      '<div class="toolbar"><button class="btn-ghost" id="allok">Alle offenen als übergeben markieren</button><span class="grow"></span><span style="font-size:12.5px;color:var(--muted)">'+st.done+' von '+st.tot+' Punkten übergeben</span></div>'+acc;
  }
  function pFr(){
    var L=S.fristen.slice().sort(function(a,b){return a.d-b.d;});
    return '<h3>Fristen und Übernahme</h3><p class="lead">Die neue Verwaltung übernimmt nicht nur Dokumente, sondern auch laufende Fristen. Die wichtigsten Termine werden mit der Übergabe automatisch als Paket mitgegeben — nichts fällt durch den Wechsel.</p>'+
      '<div class="box"><h4>Fristen, die mit dem Objekt wechseln</h4><ul class="timeline">'+L.map(function(f){return '<li><span class="d">'+D.fmt(D.addDays(T,f.d))+'</span><span>'+D.esc(f.t)+'</span></li>';}).join('')+'</ul></div>'+
      '<div class="toolbar" style="margin-top:16px"><button class="btn-ghost" id="json">Übergabe-Datenpaket exportieren (JSON)</button></div>'+
      '<div class="hint"><strong>Idee dahinter:</strong> Das Bauwerksbuch ist elektronisch zu führen, bei bestellter Hausverwaltung durch diese. Wechselt die Verwaltung, muss das Bauwerksbuch samt Prüfplan, Gebrechenverzeichnis und Registrierungsbestätigung vollständig bei der neuen Verwaltung ankommen. Ein strukturiertes Datenpaket ist dafür der sauberste Weg.</div>';
  }
  function pPr(st){
    var rows='';
    S.groups.forEach(function(g){ g.items.forEach(function(i){ if(i.s!=='na') rows+='<tr><td>'+D.esc(g.t)+'</td><td>'+D.esc(i.n)+(i.k?' <strong>(kritisch)</strong>':'')+'</td><td>'+ST[i.s]+'</td></tr>'; }); });
    var open=[]; S.groups.forEach(function(g){g.items.forEach(function(i){ if(i.s==='offen'||i.s==='nv') open.push(i); });});
    var html='<h3>Übergabeprotokoll</h3><p class="lead">Aus der Checkliste entsteht auf Knopfdruck ein Protokoll mit allen Punkten, offenen Lücken und Unterschriftsfeldern — zum Drucken oder als PDF speichern.</p>'+
      '<div class="toolbar no-print"><button class="btn-solid" id="mkproto">Protokoll erzeugen</button>'+(S.proto?'<button class="btn-ghost" id="print">Drucken / als PDF speichern</button><button class="btn-ghost" id="csv">Als CSV exportieren</button>':'')+'</div>';
    if(S.proto){
      html+='<div class="proto"><h4>Übergabeprotokoll — Testansicht mit fiktiven Daten</h4><div>Objekt: Wohnhaus Musterstraße 5 (fiktiv)<br>Übergebende Verwaltung: Verwaltung Alt GmbH (fiktiv) · Übernehmende Verwaltung: Verwaltung Neu KG (fiktiv)<br>Übergabestichtag: '+D.fmt(D.parse(S.date))+' · Stand des Protokolls: '+D.fmt(T)+'</div>'+
        '<table><thead><tr><th>Bereich</th><th>Unterlage / Information</th><th>Status</th></tr></thead><tbody>'+rows+'</tbody></table>'+
        '<p><strong>Offene Punkte / Lücken:</strong> '+(open.length?open.length+' Punkt(e) offen oder nicht vorhanden; kritisch offen: '+st.critOpen+', kritische Lücken: '+st.gap+'.':'keine.')+'</p>'+
        '<div class="sig"><div>Ort, Datum, Unterschrift übergebende Verwaltung</div><div>Ort, Datum, Unterschrift übernehmende Verwaltung</div></div></div>';
    }
    return html;
  }
  function render(){ var st=stats(); var p={chk:pChk,fr:pFr,pr:pPr}[S.tab](st);
    root.innerHTML=head(st)+'<div class="app-layout">'+tabs(st)+'<section class="app-panel" role="tabpanel">'+p+'</section></div>'; }
  root.addEventListener('click',function(e){
    var t=e.target.closest('[data-tab]'); if(t){S.tab=t.dataset.tab; render(); return;}
    var a=e.target.closest('[data-acc]'); if(a){var i=+a.dataset.acc; S.open[i]=!S.open[i]; render(); return;}
    if(e.target.id==='allok'){ S.groups.forEach(function(g){g.items.forEach(function(i){ if(i.s==='offen') i.s='uebergeben'; });}); render(); return; }
    if(e.target.id==='mkproto'){ S.proto=true; render(); return; }
    if(e.target.id==='print'){ window.print(); return; }
    if(e.target.id==='csv'){ var rows=[['Bereich','Unterlage','Kritisch','Status']]; S.groups.forEach(function(g){g.items.forEach(function(i){rows.push([g.t,i.n,i.k?'ja':'nein',ST[i.s]]);});}); D.download('uebergabeprotokoll-testansicht.csv','text/csv;charset=utf-8',D.csv(rows)); return; }
    if(e.target.id==='json'){ var pk={objekt:'Wohnhaus Musterstraße 5 (fiktiv)',uebergabe:S.date,erstellt:D.iso(T),checkliste:S.groups.map(function(g){return {bereich:g.t,punkte:g.items.map(function(i){return {name:i.n,kritisch:i.k,status:ST[i.s]};})};}),fristen:S.fristen.map(function(f){return {datum:D.iso(D.addDays(T,f.d)),text:f.t};})}; D.download('uebergabe-datenpaket-testansicht.json','application/json',JSON.stringify(pk,null,2)); }
  });
  root.addEventListener('change',function(e){ var el=e.target;
    if(el.dataset.it){ var p=el.dataset.it.split('-'); S.groups[+p[0]].items[+p[1]].s=el.value; S.proto=false; render(); return; }
    if(el.id==='ud'){ S.date=el.value||S.date; render(); } });
  var rb=document.getElementById('reset'); if(rb) rb.addEventListener('click',function(){S=mk(); S.tab='chk'; render();});
  render();
})();
