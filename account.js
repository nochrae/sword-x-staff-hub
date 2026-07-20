(function(){
  'use strict';
  var LOGIN_KEY='sxs-hub-user';
  var USERS_KEY='sxs-hub-usernames';
  var CHARACTER_KEY='sxs-character-profile';
  var LANG_KEY='sxs-language';
  var AVATAR_KEY='sxs-profile-avatar';
  var mode='login';
  var editing=true;
  var targets={'Verdantglade':100000,'Cinder Ridge':500000,'Aqualis':2200000,'Loong Haven':4500000,'Aethyris':7000000,'Hapadi':10000000};
  var kingdomDays={'Verdantglade':1,'Cinder Ridge':4,'Aqualis':12,'Loong Haven':47,'Aethyris':114,'Hapadi':215};
  function el(id){return document.getElementById(id)}
  function read(key){try{return localStorage.getItem(key)}catch(e){return null}}
  function write(key,value){try{localStorage.setItem(key,value);return true}catch(e){return false}}
  function remove(key){try{localStorage.removeItem(key)}catch(e){}}
  function lang(){return read(LANG_KEY)||'en'}
  function tr(en,pt){return lang()==='pt'?pt:en}
  function translate(){
    document.documentElement.lang=lang()==='pt'?'pt-PT':'en';
    document.querySelectorAll('[data-en][data-pt]').forEach(function(node){node.textContent=node.getAttribute(lang()==='pt'?'data-pt':'data-en')});document.title=lang()==='pt'?'Conta comunitária · Sword x Staff Hub':'Community Account · Sword x Staff Hub';
    document.querySelectorAll('.account-language button').forEach(function(button){button.classList.toggle('is-active',button.dataset.lang===lang())});
    updateActionLabels();
  }
  function formatPower(value){var n=Number(value)||0;if(n>=1000000)return(n/1000000).toFixed(2).replace(/\.00$/,'')+'M';if(n>=1000)return(n/1000).toFixed(1)+'K';return String(n)}
  function normaliseName(value){return value.trim().replace(/\s+/g,' ').toLowerCase()}
  function getUsers(){try{var list=JSON.parse(read(USERS_KEY)||'[]');return Array.isArray(list)?list:[]}catch(e){return []}}
  function saveUsers(list){return write(USERS_KEY,JSON.stringify(list))}
  function portugalParts(date){
    return Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Lisbon',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(date).filter(function(p){return p.type!=='literal'}).map(function(p){return [p.type,Number(p.value)]}));
  }
  function zonedLocalToUtc(parts){
    var desired=Date.UTC(parts.year,parts.month-1,parts.day,parts.hour||0,parts.minute||0,parts.second||0),guess=desired;
    for(var i=0;i<4;i++){var actual=portugalParts(new Date(guess));var actualUtc=Date.UTC(actual.year,actual.month-1,actual.day,actual.hour,actual.minute,actual.second);guess+=desired-actualUtc}
    return new Date(guess);
  }
  function currentRoadmapDay(){
    var start=zonedLocalToUtc({year:2026,month:6,day:5,hour:14,minute:0,second:0});
    return Math.min(215,Math.max(1,Math.floor((Date.now()-start.getTime())/86400000)+1));
  }
  function configureKingdoms(){
    var day=currentRoadmapDay();
    var select=el('kingdomName');
    Array.prototype.forEach.call(select.options,function(option){
      var unlock=kingdomDays[option.value]||9999;
      option.disabled=unlock>day;
      option.textContent=option.value+(unlock>day?' · '+tr('unlocks Day ','abre no Dia ')+unlock:'');
    });
    var selected=select.options[select.selectedIndex];
    if(selected&&selected.disabled){
      var available=Array.prototype.filter.call(select.options,function(o){return !o.disabled});
      select.value=available.length?available[available.length-1].value:'Verdantglade';
    }
  }
  var fieldIds=['characterName','serverName','className','totalLevel','powerValue','kingdomName','mainGoal','budgetMode'];
  function collect(){var p={};fieldIds.forEach(function(id){p[id]=el(id).value});return p}
  function apply(p){fieldIds.forEach(function(id){if(p&&p[id]!=null)el(id).value=p[id]});configureKingdoms()}
  function render(p){
    var target=targets[p.kingdomName]||4500000;
    var score=Math.round(Math.max(0,Math.min(1,(Number(p.powerValue)||0)/target))*100);
    el('profileName').textContent=p.characterName||tr('Unnamed character','Personagem sem nome');
    el('profileMeta').textContent=(p.className||'—')+' · Lv. '+(p.totalLevel||'—');
    el('profileServer').textContent=(p.serverName||'Misty Isle')+(lang()==='pt'?' · Servidor':' Server');
    el('profilePower').textContent=formatPower(p.powerValue);
    renderProfileAvatar();
    el('readinessScore').textContent=score+'%';el('readinessFill').style.width=score+'%';
    el('powerStatus').textContent=score>=100?tr('Ready','Pronto'):score>=75?tr('Nearly ready','Quase pronto'):tr('Needs investment','Precisa de investimento');
    el('upgradePriority').textContent=p.budgetMode==='Maximum power'?tr('Maximum output','Potência máxima'):p.budgetMode==='Competitive'?tr('Competitive systems','Sistemas competitivos'):tr('Core systems','Sistemas principais');
    el('competitiveFocus').textContent=p.mainGoal==='Maximum power'?tr('Maximum power','Poder máximo'):(p.mainGoal||'—');
    el('nextAction').textContent=score>=100?tr('Prepare next kingdom','Preparar o próximo reino'):tr('Raise core power','Aumentar o poder principal');
  }

  function renderProfileAvatar(){
    var avatar=read(AVATAR_KEY)||'akane';
    var map={
      akane:{src:'assets/lore/akane.png',theme:'akane'},
      merchant:{src:'assets/lore/mysterious-merchant.png',theme:'merchant'},
      loong:{src:'assets/lore/primordial-loong.png',theme:'loong'},
      griffin:{src:'assets/lore/storm-griffin.png',theme:'griffin'},
      crest:{src:'assets/sword-staff-logo.png',theme:'crest',extra:'is-crest'},
      misty:{src:'assets/lore/floating-island-art.png',theme:'misty',extra:'is-misty'}
    };
    var item=map[avatar]||map.akane, node=el('profileAvatar');
    node.className='account-avatar account-avatar--'+item.theme;
    node.innerHTML='<span class="account-avatar__media '+(item.extra||'')+'"><img src="'+item.src+'" alt=""></span><span class="account-avatar__edit" data-en="Edit" data-pt="Editar">'+tr('Edit','Editar')+'</span>';
  }

  function updateActionLabels(){
    var save=el('saveCharacter'),edit=el('editCharacter');
    if(!save||!edit)return;
    if(!editing){save.textContent='✓ '+tr('Saved','Guardado');edit.textContent=tr('Edit','Editar')}
    else{save.textContent=tr('Save character','Guardar personagem');edit.textContent=tr('Edit','Editar')}
  }
  function setEditing(value){
    editing=value;
    fieldIds.forEach(function(id){el(id).disabled=!value});
    el('saveCharacter').disabled=!value;
    el('saveCharacter').classList.toggle('is-saved',!value);
    el('editCharacter').disabled=value;
    el('editCharacter').classList.toggle('is-active',!value);
    updateActionLabels();
  }
  function setMode(next){
    mode=next;el('authFeedback').textContent='';
    document.querySelectorAll('.account-tab').forEach(function(tab){tab.classList.toggle('is-active',tab.dataset.mode===mode)});
    el('authTitle').textContent=mode==='login'?tr('Welcome back','Bem-vindo de volta'):tr('Create your community account','Cria a tua conta comunitária');
    el('authDescription').textContent=mode==='login'?tr('Open the community profile saved in this browser.','Abre o perfil comunitário guardado neste navegador.'):tr('Choose a unique username for this browser.','Escolhe um nome de utilizador único neste navegador.');
    el('loginButton').textContent=mode==='login'?tr('Open my profile','Abrir o meu perfil'):tr('Create account','Criar conta');
    el('loginName').value='';
  }
  function showDashboard(user){
    el('accountDashboard').hidden=false;el('authPanel').hidden=true;el('signedInName').textContent=user.name||'Player';
    var p;try{p=JSON.parse(read(CHARACTER_KEY)||'null')}catch(e){p=null}
    configureKingdoms();
    if(p){apply(p);render(collect());setEditing(false)}else{render(collect());setEditing(true)}
  }
  document.querySelectorAll('.account-language button').forEach(function(button){button.addEventListener('click',function(){write(LANG_KEY,button.dataset.lang);translate();setMode(mode);configureKingdoms();render(collect())})});
  document.querySelectorAll('.account-tab').forEach(function(tab){tab.addEventListener('click',function(){setMode(tab.dataset.mode)})});
  el('loginButton').addEventListener('click',function(){
    var raw=el('loginName').value.trim(),key=normaliseName(raw);
    if(!raw){el('authFeedback').textContent=tr('Enter a username.','Introduz um nome de utilizador.');return}
    var users=getUsers(),existing=users.find(function(u){return u.key===key});
    if(mode==='register'){
      if(existing){el('authFeedback').textContent=tr('This username is not available.','O nome de utilizador não está disponível.');return}
      var user={name:raw,key:key};users.push(user);saveUsers(users);write(LOGIN_KEY,JSON.stringify(user));showDashboard(user);return;
    }
    if(!existing){el('authFeedback').textContent=tr('Username not found in this browser.','Nome de utilizador não encontrado neste navegador.');return}
    write(LOGIN_KEY,JSON.stringify(existing));showDashboard(existing);
  });
  el('loginName').addEventListener('keydown',function(event){if(event.key==='Enter')el('loginButton').click()});
  el('logoutButton').addEventListener('click',function(){remove(LOGIN_KEY);location.reload()});
  el('deleteAccountButton').addEventListener('click',function(){
    var current;
    try{current=JSON.parse(read(LOGIN_KEY)||'null')}catch(e){current=null}
    if(!current)return;
    var message=tr(
      'Delete this community account and its saved character? This cannot be undone.',
      'Eliminar esta conta comunitária e a personagem guardada? Esta ação não pode ser anulada.'
    );
    if(!window.confirm(message))return;
    var users=getUsers().filter(function(user){return user.key!==current.key});
    saveUsers(users);
    remove(CHARACTER_KEY);
    remove(LOGIN_KEY);
    location.reload();
  });
  el('saveCharacter').addEventListener('click',function(){
    if(!editing)return;
    var p=collect();write(CHARACTER_KEY,JSON.stringify(p));render(p);setEditing(false);
    el('saveFeedback').textContent=tr('Character saved in this browser.','Personagem guardada neste navegador.');
  });
  el('editCharacter').addEventListener('click',function(){setEditing(true);el('saveFeedback').textContent=tr('Editing enabled. Save when finished.','Edição ativada. Guarda quando terminares.')});
  fieldIds.forEach(function(id){el(id).addEventListener('input',function(){render(collect())})});
  translate();setMode('login');configureKingdoms();
  var user;try{user=JSON.parse(read(LOGIN_KEY)||'null')}catch(e){user=null}if(user)showDashboard(user);
})();
