(function(){
'use strict';
var MAX_STOPS=10, $=function(i){return document.getElementById(i)};
var plan=null, maps=[];
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function letter(i){return String.fromCharCode(65+i)}
function num(v){v=Number(v);return isFinite(v)?v:NaN}

// ---- validation / enforcement ----
function validate(raw){
  var w=[];
  if(!raw||typeof raw!=='object') throw new Error('Response was not a JSON object.');
  var sp=raw.start_point||{};
  var start={label:'Start',lat:num(sp.lat),lon:num(sp.lon),name:String(sp.name||sp.label||'Start')};
  if(isNaN(start.lat)||isNaN(start.lon)) throw new Error('start_point has no valid lat/lon.');
  if(!Array.isArray(raw.days)||!raw.days.length) throw new Error('days[] missing or empty.');
  var days=raw.days.slice(0,5).map(function(d,di){
    var stops=(Array.isArray(d.stops)?d.stops:[]).map(function(s){return{
      name:String(s.name||'Unnamed'),lat:num(s.lat),lon:num(s.lon),
      tag:/^paid$/i.test(s.tag)?'Paid':'Free',note:String(s.note||''),hours_note:String(s.hours_note||'')}})
      .filter(function(s){if(isNaN(s.lat)||isNaN(s.lon)||Math.abs(s.lat)>90||Math.abs(s.lon)>180){w.push('Day '+(di+1)+': dropped stop "'+s.name+'" (bad coordinates).');return false}return true});
    // A must be the start point
    var first=stops[0];
    if(!first||km(first,start)>0.15){stops.unshift({name:start.name+' (start)',lat:start.lat,lon:start.lon,tag:'Free',note:'Start point.',hours_note:''});if(first)w.push('Day '+(di+1)+': start stop inserted as A.')}
    else{first.lat=start.lat;first.lon=start.lon;first.tag='Free'}
    if(stops.length>MAX_STOPS){w.push('Day '+(di+1)+': trimmed to '+MAX_STOPS+' stops (cap).');stops=stops.slice(0,MAX_STOPS)}
    stops.forEach(function(s,i){s.letter=letter(i)});
    var paid=stops.filter(function(s){return s.tag==='Paid'}).length;
    if(paid>1) w.push('Day '+(di+1)+': has '+paid+' Paid stops; rule is max 1 per day. Review it.');
    var est=num(d.distance_km_estimate);
    return{title:String(d.title||('Day '+(di+1))),stops:stops,distance_km_estimate:isNaN(est)?null:est,paidViolation:paid>1,calc_km:routeKm(stops)};
  });
  return{city:String(raw.city||'Unknown city'),start_point:start,days:days,warnings:w,source:''};
}
function km(a,b){var R=6371,r=Math.PI/180,dl=(b.lat-a.lat)*r,dn=(b.lon-a.lon)*r;
  var x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dn/2)*Math.sin(dn/2);return 2*R*Math.asin(Math.sqrt(x))}
function routeKm(st){var t=0;for(var i=1;i<st.length;i++)t+=km(st[i-1],st[i]);return t}
function gmapsLink(stops){
  var p=function(s){return s.lat.toFixed(6)+','+s.lon.toFixed(6)};
  var u='https://www.google.com/maps/dir/?api=1&origin='+p(stops[0])+'&destination='+p(stops[stops.length-1]);
  var mid=stops.slice(1,-1).map(p);
  if(mid.length) u+='&waypoints='+mid.join('|');
  return u+'&travelmode=walking';
}

// ---- rendering ----
function render(p){
  maps.forEach(function(m){m.remove()});maps=[];plan=p;
  var h='<div class="panel"><h2>'+esc(p.city)+'</h2><p class="small">Start point ("Start"): '+esc(p.start_point.name)+' · '+esc(p.source)+'</p>';
  if(p.warnings.length)h+='<ul>'+p.warnings.map(function(x){return'<li class="warn">⚠ '+esc(x)+'</li>'}).join('')+'</ul>';
  h+='<div class="row"><button class="sec" id="xj">Download JSON</button><button class="sec" id="xk">Download KML</button></div>'+
   (p.sources&&p.sources.length?'<p class="small">Sources: '+p.sources.slice(0,8).map(function(u){return'<a target="_blank" rel="noopener" href="'+esc(u)+'">'+esc(u.replace(/^https?:\/\//,'').slice(0,40))+'</a>'}).join(' · ')+'</p>':'')+'<p class="small">Max '+MAX_STOPS+' stops per day (start + up to 8 waypoints + destination); Google Maps may allow fewer waypoints on some platforms. ⚠ Verify opening hours before you go.</p></div>';
  p.days.forEach(function(d,i){
    h+='<section class="day"><h3>'+esc(d.title)+'</h3><p class="small">≈ '+(d.distance_km_estimate!=null?d.distance_km_estimate+' km (estimate)':'distance n/a')+' · straight-line between stops ≈ '+d.calc_km.toFixed(1)+' km</p>'+
    (d.paidViolation?'<p class="warn">⚠ More than one Paid stop today.</p>':'')+
    '<div class="map" id="map'+i+'" role="img" aria-label="Map of '+esc(d.title)+'"></div>'+
    '<div class="tw"><table><thead><tr><th>#</th><th>Stop</th><th>Cost</th><th>Notes</th><th>Hours</th></tr></thead><tbody>'+
    d.stops.map(function(s){return'<tr><td><b>'+s.letter+'</b></td><td>'+esc(s.name)+(s.letter==='A'?' <span class="small">(Start)</span>':'')+'</td><td><span class="pill '+s.tag+'">'+s.tag+'</span></td><td>'+esc(s.note)+'</td><td>'+esc(s.hours_note||'verify')+'</td></tr>'}).join('')+
    '</tbody></table></div><div class="row"><a class="gm" target="_blank" rel="noopener" href="'+esc(gmapsLink(d.stops))+'">Open in Google Maps</a></div></section>';
  });
  $('out').innerHTML=h;
  $('xj').onclick=function(){dl('walk-plan.json',JSON.stringify(plan,null,2),'application/json')};
  $('xk').onclick=function(){dl('walk-plan.kml',kml(plan),'application/vnd.google-earth.kml+xml')};
  if(!window.L){$('status').textContent='Leaflet failed to load; tables and links still work.';return}
  p.days.forEach(function(d,i){
    var m=L.map('map'+i);maps.push(m);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(m);
    var ll=d.stops.map(function(s){return[s.lat,s.lon]});
    L.polyline(ll,{color:'#4f46e5',weight:4,opacity:.8}).addTo(m);
    d.stops.forEach(function(s,k){
      var c='pin'+(k===0?' start':'')+(s.tag==='Paid'?' paid':'');
      L.marker([s.lat,s.lon],{icon:L.divIcon({className:'',html:'<div class="'+c+'">'+s.letter+'</div>',iconSize:[26,26],iconAnchor:[13,13]}),title:s.letter+': '+s.name}).addTo(m).bindPopup('<b>'+s.letter+'. '+esc(s.name)+'</b><br>'+s.tag);
    });
    m.fitBounds(L.latLngBounds(ll).pad(.2));
  });
}
function dl(name,txt,type){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:type}));a.download=name;document.body.appendChild(a);a.click();a.remove()}
function kml(p){
  var x='<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>'+esc(p.city)+' walks</name>\n';
  p.days.forEach(function(d){
    x+='<Folder><name>'+esc(d.title)+'</name>\n';
    d.stops.forEach(function(s){x+='<Placemark><name>'+s.letter+'. '+esc(s.name)+' ['+s.tag+']</name><description>'+esc(s.note+' '+s.hours_note)+'</description><Point><coordinates>'+s.lon+','+s.lat+',0</coordinates></Point></Placemark>\n'});
    x+='<Placemark><name>Route</name><LineString><tessellate>1</tessellate><coordinates>'+d.stops.map(function(s){return s.lon+','+s.lat+',0'}).join(' ')+'</coordinates></LineString></Placemark></Folder>\n';
  });
  return x+'</Document></kml>';
}

// ---- live ----
function prompt_(o){
  return 'Plan '+o.days+' walking day(s) in '+o.city+'. Pace: '+o.pace+'. Interests: '+(o.interests||'general sightseeing')+'.\n'+
  (o.start?'Use this public landmark as the start point: '+o.start+'.\n':'Choose a generic public landmark as the start point (e.g. main station or central square). Never use a home address.\n')+
  'Rules: FREE-FIRST. Stop 1 of every day is the start point (letter A). At most ONE Paid stop per day, the rest Free (outdoor sights, free-entry places). Max '+MAX_STOPS+' stops per day including the start. Order stops so the route does not backtrack. Check opening hours / free-entry info and put caveats in hours_note.\n'+
  'Return ONLY strict JSON, no prose, no code fences, with this shape:\n{"city":"","start_point":{"label":"Start","name":"","lat":0,"lon":0},"days":[{"title":"","stops":[{"letter":"A","name":"","lat":0,"lon":0,"tag":"Free","note":"","hours_note":""}],"distance_km_estimate":0}]}\nlat/lon are decimal numbers.';
}
function parseJSON(t){
  t=String(t).replace(/```(?:json)?/gi,'');
  var a=t.indexOf('{'),b=t.lastIndexOf('}');
  if(a<0||b<a)throw new Error('No JSON object found in reply.');
  return JSON.parse(t.slice(a,b+1));
}
function textFromResponses(j){
  if(typeof j.output_text==='string'&&j.output_text)return{t:j.output_text,c:j.citations||[]};
  var t='',c=[];
  (j.output||[]).forEach(function(o){(o.content||[]).forEach(function(x){
    if(x.type==='output_text'){t+=x.text||'';(x.annotations||[]).forEach(function(a){if(a.url)c.push(a.url)})}})});
  return{t:t,c:(j.citations||[]).concat(c)};
}
async function live(o){
  var key=$('key').value.trim(),model=$('model').value.trim()||'grok-4.7',web=$('src').value==='web';
  if(!key)throw new Error('Enter your xAI API key for live mode.');
  var url,body;
  if(web){url='https://api.x.ai/v1/responses';body={model:model,input:[{role:'user',content:prompt_(o)}],tools:[{type:'web_search'}]}}
  else{url='https://api.x.ai/v1/chat/completions';body={model:model,messages:[{role:'user',content:prompt_(o)}],response_format:{type:'json_object'}}}
  var r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify(body)});
  if(!r.ok)throw new Error('xAI API error '+r.status+': '+(await r.text()).slice(0,300));
  var j=await r.json(),txt,cites=[];
  if(web){var x=textFromResponses(j);txt=x.t;cites=x.c}else txt=(j.choices&&j.choices[0]&&j.choices[0].message.content)||'';
  var p=validate(parseJSON(txt));
  p.source=web?'Live: Grok '+model+' with web search':'Model knowledge (cutoff May 2026), not live';
  if(cites.length)p.sources=Array.from(new Set(cites.map(function(c){return typeof c==='string'?c:c.url}).filter(Boolean)));
  return p;
}

// ---- wiring ----
function sample(city){
  var k=/vilnius/i.test(city)?'vilnius':'lisbon';
  var p=validate(JSON.parse(JSON.stringify(window.SAMPLES[k])));
  p.source='EXAMPLE DATA (bundled, approximate coordinates), not live Grok output';return p;
}
function setMode(){
  var live_=$('mode').value==='live';$('livebox').hidden=!live_;
  $('banner').textContent=live_?'Live mode: Grok via your key. Verify opening hours before you go.':'Sample mode: example data, not live Grok output';
  $('banner').style.background=live_?'#dcfce7':'';
}
$('mode').onchange=setMode;
try{var k=localStorage.getItem('wp_key');if(k){$('key').value=k;$('rem').checked=true}}catch(e){}
$('f').onsubmit=async function(e){
  e.preventDefault();
  var o={city:$('city').value.trim(),days:Math.min(5,Math.max(1,parseInt($('days').value,10)||1)),pace:$('pace').value,interests:$('interests').value.trim(),start:$('start').value.trim()};
  $('go').disabled=true;$('status').textContent='Working…';
  try{
    if($('mode').value==='live'){
      try{if($('rem').checked)localStorage.setItem('wp_key',$('key').value);else localStorage.removeItem('wp_key')}catch(e){}
      render(await live(o));
    }else{
      var p=sample(o.city);p.days=p.days.slice(0,o.days);
      if(!/lisbon|vilnius/i.test(o.city))p.warnings.unshift('Sample mode only has Lisbon and Vilnius; showing Lisbon. Use live mode for other cities.');
      render(p);
    }
    $('status').textContent='Done.';
  }catch(err){$('status').textContent='';$('out').innerHTML='<div class="panel warn">'+esc(err.message)+'</div>'}
  $('go').disabled=false;
};
$('city').addEventListener('input',function(){});
render(sample('Lisbon'));
})();
