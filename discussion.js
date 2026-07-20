(function(){
  'use strict';
  var POSTS_KEY='sxs-discussion-posts';
  var USER_KEY='sxs-hub-user';
  var CHAR_KEY='sxs-character-profile';
  var AVATAR_KEY='sxs-profile-avatar';
  var LANG_KEY='sxs-language';
  var activeFilter='all';
  function read(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function write(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
  function json(k,fallback){try{return JSON.parse(read(k)||'null')||fallback}catch(e){return fallback}}
  function lang(){return read(LANG_KEY)||'en'}
  function tr(en,pt){return lang()==='pt'?pt:en}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
  function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,9)}
  function nowLabel(ts){return new Intl.DateTimeFormat(lang()==='pt'?'pt-PT':'en-GB',{dateStyle:'medium',timeStyle:'short'}).format(new Date(ts))}
  function avatarInfo(){
    var key=read(AVATAR_KEY)||'akane';
    var map={akane:'assets/lore/akane.png',merchant:'assets/lore/mysterious-merchant.png',loong:'assets/lore/primordial-loong.png',griffin:'assets/lore/storm-griffin.png',crest:'assets/sword-staff-logo.png',misty:'assets/lore/floating-island-art.png'};
    return {key:key,src:map[key]||map.akane};
  }
  function currentProfile(){
    var u=json(USER_KEY,null),c=json(CHAR_KEY,null),a=avatarInfo();
    if(!u)return null;
    return {username:u.name||'Player',character:c&&c.characterName||u.name||'Player',level:c&&c.totalLevel||'—',power:c&&c.powerValue||'—',className:c&&c.className||'—',avatar:a.key,avatarSrc:a.src};
  }
  function posts(){var p=json(POSTS_KEY,[]);return Array.isArray(p)?p:[]}
  function savePosts(p){write(POSTS_KEY,JSON.stringify(p))}
  function formatPower(v){var n=Number(v);if(!n)return String(v||'—');if(n>=1000000)return(n/1000000).toFixed(2).replace(/\.00$/,'')+'M';if(n>=1000)return(n/1000).toFixed(1)+'K';return String(n)}
  function seed(){
    if(posts().length)return;
    savePosts([{id:uid(),category:'questions',title:tr('Which system should I prioritise before Loong Haven?','Que sistema devo priorizar antes de Loong Haven?'),body:tr('I am preparing my account for the next kingdom. Should I focus on class advancement, Fantomon resonance or skill levels first?','Estou a preparar a minha conta para o próximo reino. Devo focar-me na evolução da classe, na ressonância dos Fantomon ou primeiro nos níveis das skills?'),createdAt:Date.now()-7200000,author:{username:'MistyScholar',character:'MistyScholar',level:'118',power:'3890000',className:'Archmage',avatar:'griffin',avatarSrc:'assets/lore/storm-griffin.png'},comments:[]}]);
  }
  function categoryLabel(cat){var m={builds:['Builds','Builds'],questions:['Questions','Dúvidas'],progression:['Progression','Progressão'],discoveries:['Discoveries','Descobertas']};var x=m[cat]||[cat,cat];return lang()==='pt'?x[1]:x[0]}
  function authorMarkup(author,small){return '<span class="'+(small?'comment-avatar':'mini-profile-avatar')+'"><img src="'+esc(author.avatarSrc||avatarInfo().src)+'" alt=""></span>'}
  function renderSidebar(){
    var node=document.getElementById('sidebarProfile'),p=currentProfile();
    document.getElementById('loginNote').hidden=!!p;
    if(!p){node.innerHTML='<p>'+tr('You are not signed in.','Não tens sessão iniciada.')+'</p><a href="account.html">'+tr('Create community profile','Criar perfil comunitário')+'</a>';return}
    node.innerHTML='<div class="community-mini">'+authorMarkup(p,false)+'<div><strong>'+esc(p.character)+'</strong><small>'+esc(p.className)+' · Lv. '+esc(p.level)+' · '+esc(formatPower(p.power))+'</small><a href="account.html">'+tr('Edit profile','Editar perfil')+'</a></div></div>';
  }
  function render(){
    var list=posts(),filtered=list.filter(function(p){return activeFilter==='all'||p.category===activeFilter});
    var feed=document.getElementById('discussionFeed'),profile=currentProfile();
    document.getElementById('postCount').textContent=list.length;
    document.getElementById('commentCount').textContent=list.reduce(function(n,p){return n+(p.comments||[]).length},0);
    if(!filtered.length){feed.innerHTML='<div class="empty-board"><strong>'+tr('No posts here yet','Ainda não existem publicações')+'</strong><span>'+tr('Start the first discussion in this category.','Inicia a primeira discussão nesta categoria.')+'</span></div>';return}
    feed.innerHTML=filtered.slice().sort(function(a,b){return b.createdAt-a.createdAt}).map(function(post){
      var comments=post.comments||[];
      return '<article class="discussion-post" data-id="'+post.id+'"><div class="discussion-post__main"><div class="discussion-post__top"><div><span class="discussion-post__category">'+esc(categoryLabel(post.category))+'</span><h2>'+esc(post.title)+'</h2></div><div class="discussion-post__actions"><button class="toggle-comments">💬 '+comments.length+'</button></div></div><div class="discussion-post__body">'+esc(post.body)+'</div><div class="discussion-post__meta">'+esc(post.author.character)+' · '+esc(post.author.className)+' · Lv. '+esc(post.author.level)+' · '+esc(formatPower(post.author.power))+' · '+nowLabel(post.createdAt)+'</div></div><div class="comments-panel"><div class="comment-list">'+comments.map(function(c){return '<div class="comment-item">'+authorMarkup(c.author,true)+'<div><div class="comment-head"><div><div class="comment-author">'+esc(c.author.character)+'</div><div class="comment-stats"><span>Lv. '+esc(c.author.level)+'</span><span>'+esc(formatPower(c.author.power))+'</span><span>'+esc(c.author.className)+'</span></div></div><span class="comment-time">'+nowLabel(c.createdAt)+'</span></div><div class="comment-text">'+esc(c.text)+'</div></div></div>'}).join('')+'</div>'+(profile?'<form class="comment-form"><textarea maxlength="600" placeholder="'+tr('Write a comment...','Escreve um comentário...')+'"></textarea><button class="discussion-primary" type="submit">'+tr('Comment','Comentar')+'</button></form>':'<div class="discussion-login-note"><span>'+tr('Sign in to comment.','Inicia sessão para comentar.')+'</span><a href="account.html">'+tr('Open profile','Abrir perfil')+'</a></div>')+'</div></article>';
    }).join('');
    bindFeed();
  }
  function bindFeed(){
    document.querySelectorAll('.comment-form').forEach(function(form){form.addEventListener('submit',function(e){e.preventDefault();var p=currentProfile();if(!p)return;var text=form.querySelector('textarea').value.trim();if(!text)return;var id=form.closest('.discussion-post').dataset.id,list=posts(),post=list.find(function(x){return x.id===id});if(!post)return;post.comments=post.comments||[];post.comments.push({id:uid(),text:text,createdAt:Date.now(),author:p});savePosts(list);render()})});
  }
  document.querySelectorAll('.discussion-filters button').forEach(function(b){b.addEventListener('click',function(){activeFilter=b.dataset.filter;document.querySelectorAll('.discussion-filters button').forEach(function(x){x.classList.toggle('is-active',x===b)});render()})});
  document.getElementById('openComposer').addEventListener('click',function(){if(!currentProfile()){document.getElementById('loginNote').hidden=false;return}document.getElementById('composerPanel').hidden=false;document.getElementById('composerPanel').scrollIntoView({behavior:'smooth',block:'center'})});
  document.getElementById('closeComposer').addEventListener('click',function(){document.getElementById('composerPanel').hidden=true});
  document.getElementById('publishPost').addEventListener('click',function(){var p=currentProfile(),title=document.getElementById('postTitle').value.trim(),body=document.getElementById('postBody').value.trim();if(!p)return;if(title.length<4||body.length<8){document.getElementById('composerFeedback').textContent=tr('Add a clearer title and more detail.','Adiciona um título mais claro e mais detalhes.');return}var list=posts();list.push({id:uid(),category:document.getElementById('postCategory').value,title:title,body:body,createdAt:Date.now(),author:p,comments:[]});savePosts(list);document.getElementById('postTitle').value='';document.getElementById('postBody').value='';document.getElementById('composerPanel').hidden=true;render()});
  document.title=lang()==='pt'?'Discussão — Sword x Staff Hub':'Discussion — Sword x Staff Hub';seed();renderSidebar();render();
})();
