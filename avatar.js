(function(){
  'use strict';
  var LANG_KEY='sxs-language';
  var AVATAR_KEY='sxs-profile-avatar';
  var choices={
    akane:{name:'Akane',theme:'akane',src:'assets/lore/akane.png'},
    merchant:{nameEn:'Mysterious Merchant',namePt:'Mercador Misterioso',theme:'merchant',src:'assets/lore/mysterious-merchant.png'},
    loong:{name:'Primordial Loong',theme:'loong',src:'assets/lore/primordial-loong.png'},
    griffin:{name:'Storm Griffin',theme:'griffin',src:'assets/lore/storm-griffin.png'},
    crest:{nameEn:'Hub Crest',namePt:'Brasão do Hub',theme:'crest',src:'assets/sword-staff-logo.png',extra:'avatar-image--crest'},
    misty:{name:'Misty Isle',theme:'misty',src:'assets/lore/floating-island-art.png',extra:'avatar-image--misty'}
  };
  var selected='akane';
  function read(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function write(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
  function lang(){return read(LANG_KEY)||'en'}
  function translate(){document.documentElement.lang=lang()==='pt'?'pt-PT':'en';document.title=lang()==='pt'?'Escolher avatar · Sword x Staff Hub':'Choose Avatar · Sword x Staff Hub';document.querySelectorAll('[data-en][data-pt]').forEach(function(n){n.textContent=n.getAttribute(lang()==='pt'?'data-pt':'data-en')});document.querySelectorAll('.avatar-language button').forEach(function(b){b.classList.toggle('is-active',b.dataset.lang===lang())});renderSelection()}
  function label(c){return c.name||(lang()==='pt'?c.namePt:c.nameEn)}
  function markup(c){return '<span class="avatar-orbit avatar-orbit--'+c.theme+'"><span class="avatar-image '+(c.extra||'')+'"><img src="'+c.src+'" alt=""></span></span>'}
  function renderSelection(){var c=choices[selected];document.querySelectorAll('.avatar-option').forEach(function(o){o.classList.toggle('is-selected',o.dataset.avatar===selected)});document.getElementById('selectedName').textContent=label(c);document.getElementById('avatarPreview').innerHTML=markup(c)}
  document.querySelectorAll('.avatar-language button').forEach(function(b){b.addEventListener('click',function(){write(LANG_KEY,b.dataset.lang);translate()})});
  document.querySelectorAll('.avatar-tab').forEach(function(t){t.addEventListener('click',function(){document.querySelectorAll('.avatar-tab').forEach(function(x){x.classList.toggle('is-active',x===t)});document.querySelectorAll('.avatar-grid').forEach(function(p){p.classList.toggle('is-active',p.dataset.panel===t.dataset.tab)})})});
  document.querySelectorAll('.avatar-option').forEach(function(o){o.addEventListener('click',function(){selected=o.dataset.avatar;renderSelection()})});
  document.getElementById('saveAvatar').addEventListener('click',function(){write(AVATAR_KEY,selected);document.getElementById('avatarFeedback').textContent=lang()==='pt'?'Avatar guardado. A regressar ao perfil…':'Avatar saved. Returning to profile…';setTimeout(function(){location.href='account.html'},350)});
  selected=read(AVATAR_KEY)||'akane';if(!choices[selected])selected='akane';translate();
})();
