const $=id=>document.getElementById(id);
const auth=$('auth');
let mode='login',account=null,afterAuth=null;
async function api(path,data){
  const response=await fetch('/api/'+path,{headers:data?{'Content-Type':'application/json'}:{},method:data?'POST':'GET',body:data?JSON.stringify(data):undefined});
  const result=await response.json();
  if(!response.ok)throw new Error(result.error||'Serviço indisponível.');
  return result;
}
function feedback(id,error){
  const el=$(id);el.textContent=error?.message??'';el.hidden=!error;
}
function state(){
  $('account').textContent=account?account.name:'Entrar';
  $('room-session').textContent=account?'Conectado como '+account.name:'Entre com sua conta para criar ou acessar uma sala.';
}
function authMode(next){
  mode=next;
  $('auth-title').textContent=next==='register'?'Criar conta':'Entrar no Terraforja';
  $('auth-submit').textContent=next==='register'?'Criar conta':'Entrar';
  $('auth-mode').textContent=next==='register'?'Já tenho conta':'Criar conta';
  $('password').autocomplete=next==='register'?'new-password':'current-password';
  $('password').value='';
  feedback('auth-error');
}
function showAuth(){
  $('auth-form').hidden=!!account;
  $('portal-admin').hidden=account?.role!=='admin';
  if(account){
    $('auth-title').textContent=account.name;
    $('auth-mode').textContent='Sair da conta';
  }else authMode('login');
  if(!auth.open)auth.showModal();
}
$('account').onclick=showAuth;
$('close-auth').onclick=()=>auth.close();
$('auth-mode').onclick=async()=>{
  if(!account){authMode(mode==='login'?'register':'login');return;}
  try{await api('auth/logout',{});account=null;state();auth.close();}catch(error){feedback('room-error',error);}
};
$('auth-form').onsubmit=async event=>{
  event.preventDefault();
  const button=$('auth-submit');button.disabled=true;feedback('auth-error');
  try{
    account=(await api('auth/'+mode,{name:$('username').value,password:$('password').value})).account;
    state();auth.close();
    if(account.mustChangePassword){location.assign('/admin');return;}
    const action=afterAuth;afterAuth=null;
    await action?.();
  }catch(error){feedback('auth-error',error);}
  finally{button.disabled=false;}
};
function roomAction(action){
  return async event=>{
    event.preventDefault();
    const go=async()=>{
      feedback('room-error');
      try{
        const room=await action();
        location.assign('/jogar?room='+encodeURIComponent(room.code)+'&map='+encodeURIComponent(room.map));
      }catch(error){feedback('room-error',error);}
    };
    if(!account){afterAuth=go;showAuth();return;}
    await go();
  };
}
$('create-room').onsubmit=roomAction(()=>api('rooms/create',{map:$('room-map').value}));
$('join-room').onsubmit=roomAction(()=>api('rooms/join',{code:$('room-code').value.trim().toUpperCase()}));
const invited=new URLSearchParams(location.search).get('sala');
if(invited&&/^[A-Z0-9]{6}$/.test(invited))$('room-code').value=invited;
const githubPages=!!document.querySelector('meta[name="terraforja-pages"]');
if(githubPages){
  const configured=document.querySelector('meta[name="terraforja-online"]')?.content.trim();
  let online;
  if(configured){
    try{
      const host=new URL(configured);
      if(host.protocol==='https:')online=host;
    }catch{}
  }
  $('create-room').hidden=true;
  $('join-room').hidden=true;
  if(online){
    $('room-session').textContent='Contas e salas abrem no servidor do Terraforja.';
    const link=document.createElement('a');
    link.className='primary';
    link.href=new URL('#multiplayer',online).href;
    link.textContent='Abrir servidor multiplayer';
    document.querySelector('.room-card').append(link);
    $('account').textContent='Conta e salas';
    $('account').onclick=()=>location.assign(link.href);
  }else{
    $('account').hidden=true;
    $('room-session').textContent='Esta edição do GitHub Pages inclui o modo solo e os downloads. Acesse o pacote do servidor para hospedar contas e salas.';
    const link=document.createElement('a');
    link.className='outline';
    link.href='#downloads';
    link.textContent='Ver pacote do servidor';
    document.querySelector('.room-card').append(link);
  }
}else{
  state();
  try{account=(await api('auth/session')).account;state();}catch(error){feedback('room-error',error);}
}
