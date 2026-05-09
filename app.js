
const STORE={passes:'sfc_v4_passes',logs:'sfc_v4_logs',facilities:'sfc_v4_facilities',session:'sfc_v4_session',users:'sfc_v4_users'};
const ROLES={
 admin:{label:'Admin',home:'admin.html',access:['all']},
 management:{label:'Management / Staff',home:'management.html',access:['management','passes','logs','facilities','resident','security']},
 resident:{label:'Resident',home:'resident.html',access:['resident']},
 security:{label:'Security',home:'security.html',access:['security']}
};
const DEFAULT_USERS=[
 {email:'admin@saifac.com',password:'admin123',role:'admin',name:'SAIFAC Admin'},
 {email:'staff@saifac.com',password:'staff123',role:'management',name:'SAIFAC Staff'},
 {email:'resident@saifac.com',password:'resident123',role:'resident',name:'Resident User'},
 {email:'security@saifac.com',password:'security123',role:'security',name:'Security Gate'}
];
function $(s){return document.querySelector(s)}
function all(s){return [...document.querySelectorAll(s)]}
function get(k,f=[]){return JSON.parse(localStorage.getItem(k)||JSON.stringify(f))}
function set(k,v){localStorage.setItem(k,JSON.stringify(v))}
function now(){return new Date().toISOString()}
function fmt(v){return new Date(v).toLocaleString()}
function toast(msg,type='info'){let t=$('#toast');if(!t){t=document.createElement('div');t.className='toast';t.id='toast';document.body.appendChild(t)}t.textContent=msg;t.dataset.type=type;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)}
function seedUsers(){if(!localStorage.getItem(STORE.users))set(STORE.users,DEFAULT_USERS)}
function session(){return get(STORE.session,null)}
function role(){return session()?.role||''}
function roleInfo(){return ROLES[role()]||{}}
function can(area){let r=roleInfo();return r.access?.includes('all')||r.access?.includes(area)}
function requireLogin(area){if(!session()){location.href='login.html';return false}if(area&&!can(area)){document.body.innerHTML='<main class="login-shell"><div class="login-card"><h2>Restricted Access</h2><p>You do not have permission to access this portal.</p><br><a class="btn primary full" href="'+(roleInfo().home||'index.html')+'">Go to your portal</a></div></main>';return false}return true}
function login(email,password){seedUsers();let user=get(STORE.users).find(u=>u.email.toLowerCase()===email.toLowerCase()&&u.password===password&&u.status!=='Disabled');if(!user){toast('Invalid login details','error');return}set(STORE.session,{email:user.email,name:user.name,role:user.role,time:now()});log('Login',user.name+' logged in as '+ROLES[user.role].label);location.href=ROLES[user.role].home}
function logout(){let s=session();if(s)log('Logout',s.name+' logged out');localStorage.removeItem(STORE.session);location.href='index.html'}
function code(){let chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let out='SFC-';for(let i=0;i<7;i++)out+=chars[Math.floor(Math.random()*chars.length)];return out}
function log(action,details){let l=get(STORE.logs);l.unshift({id:'LOG-'+Date.now(),actor:session()?.name||'System',role:roleInfo().label||'System',action,details,time:now()});set(STORE.logs,l)}
function defaultFacilities(){return[
 {id:'FAC-1',name:"Adejoke's Court",type:'Estate/Residential',address:'Lagos',status:'Active'},
 {id:'FAC-2',name:"Abraham's Court",type:'Estate/Residential',address:'Lagos',status:'Active'},
 {id:'FAC-3',name:'Tumis Court',type:'Estate/Residential',address:'Lagos',status:'Active'},
 {id:'FAC-4',name:'Miserere Court',type:'Estate/Residential',address:'Lagos',status:'Active'}
]}
function seedFacilities(){if(!localStorage.getItem(STORE.facilities))set(STORE.facilities,defaultFacilities())}
function getFacilities(){seedFacilities();return get(STORE.facilities)}
function activeFacilities(){return getFacilities().filter(f=>f.status==='Active')}
function facilityOptions(){return activeFacilities().map(f=>`<option value="${f.name}">${f.name}</option>`).join('')}
function addFacility(data){let f={id:'FAC-'+Date.now(),createdAt:now(),...data};let arr=getFacilities();arr.unshift(f);set(STORE.facilities,arr);log('Facility added',f.name);toast('Facility added','success')}
function updateFacility(id,changes){let arr=getFacilities(),f=arr.find(x=>x.id===id);if(!f)return;Object.assign(f,changes,{updatedAt:now()});set(STORE.facilities,arr);log('Facility updated',f.name);toast('Facility updated','success')}
function deleteFacility(id){let arr=getFacilities(),f=arr.find(x=>x.id===id);if(!f)return;set(STORE.facilities,arr.filter(x=>x.id!==id));log('Facility deleted',f.name);toast('Facility deleted','success')}
function passStatus(p){let current=Date.now();if(['Checked In','Checked Out','Denied','Cancelled','Deleted','Disabled'].includes(p.status))return p.status.replace(' ','');if(new Date(p.end).getTime()<current)return 'Expired';return p.status||'Active'}
function createPass(data){let passes=get(STORE.passes);let p={id:'PASS-'+Date.now(),code:code(),status:'Active',createdBy:session()?.email||'resident',createdByName:session()?.name||data.resident,createdAt:now(),...data};passes.unshift(p);set(STORE.passes,passes);log('Visitor pass created',`${p.visitor} for ${p.location}`);return p}
function visiblePasses(){let s=session();let passes=get(STORE.passes);if(role()==='resident')return passes.filter(p=>p.createdBy===s.email||p.createdByName===s.name||p.resident===s.name);return passes}
function findPass(c){return get(STORE.passes).find(p=>String(p.code).toLowerCase()===String(c).toLowerCase())}
function updatePass(id,changes){let passes=get(STORE.passes);let p=passes.find(x=>x.id===id);if(!p)return null;Object.assign(p,changes,{updatedAt:now()});set(STORE.passes,passes);return p}
function setPassStatus(id,status){let p=updatePass(id,{status});if(p){log('Visitor pass '+status,`${p.visitor} - ${p.code}`);toast('Pass '+status,'success');if(typeof render==='function')render()}}
function checkIn(id){let p=updatePass(id,{status:'Checked In',checkedInAt:now()});if(p){log('Visitor checked in',`${p.visitor} - ${p.code}`);toast('Visitor checked in','success');if(typeof render==='function')render()}}
function checkOut(id){let p=updatePass(id,{status:'Checked Out',checkedOutAt:now()});if(p){log('Visitor checked out',`${p.visitor} - ${p.code}`);toast('Visitor checked out','success');if(typeof render==='function')render()}}
function deny(id){let p=updatePass(id,{status:'Denied'});if(p){log('Visitor denied',`${p.visitor} - ${p.code}`);toast('Visitor denied','error');if(typeof render==='function')render()}}
function messageText(p){return `Welcome to ${p.estate || 'SAIFAC Managed Facility'}.\n\nVisitor Access Approved ✅\n\nVisitor: ${p.visitor}\nAccess Code: ${p.code}\nHost: ${p.resident}\nLocation: ${p.location}\nArrival Window: ${fmt(p.start)} - ${fmt(p.end)}\n\nPresent this code at the gate. Access expires automatically after the approved time.\n\nPowered by SAIFAC Central`}
function validatePhone(num){return /^[0-9]{7,15}$/.test(String(num||''))}
function setup(){seedUsers();seedFacilities();let current=location.pathname.split('/').pop()||'index.html';all('.nav-link').forEach(a=>{if(a.getAttribute('href')===current)a.classList.add('active')});if($('#who')&&session())$('#who').innerHTML='<b>'+session().name+'</b><small>'+roleInfo().label+'</small>';applyRoleNavigation();if(typeof pageInit==='function')pageInit()}
function toggleSide(){document.querySelector('.sidebar')?.classList.toggle('show')}
document.addEventListener('DOMContentLoaded',setup)


/* === v5 Role-Aware Navigation + Duration Access === */
function allowedNavItems(){
 const map={
  admin:['resident','security','management','passes','logs','guide','admin'],
  management:['management','passes','logs','guide','resident','security'],
  resident:['resident'],
  security:['security']
 };
 return map[role()]||[];
}
function applyRoleNavigation(){
 let allowed=allowedNavItems();
 all('.nav-link').forEach(a=>{
   let key=a.dataset.area;
   if(key && !allowed.includes(key))a.remove();
 });
}
function durationOptions(){
 return [
  {label:'5 minutes',minutes:5},
  {label:'10 minutes',minutes:10},
  {label:'30 minutes',minutes:30},
  {label:'1 hour',minutes:60},
  {label:'4 hours',minutes:240},
  {label:'24 hours',minutes:1440},
  {label:'2 days',minutes:2880},
  {label:'3 days',minutes:4320}
 ];
}
function durationSelectOptions(){
 return durationOptions().map(d=>`<option value="${d.minutes}">${d.label}</option>`).join('');
}
function computeEnd(startValue,minutes){
 let startDate=startValue?new Date(startValue):new Date();
 return new Date(startDate.getTime()+Number(minutes)*60000).toISOString();
}
function countryOptions(){
 return [
 ['🇳🇬','Nigeria','+234'],['🇺🇸','United States','+1'],['🇬🇧','United Kingdom','+44'],['🇬🇭','Ghana','+233'],['🇿🇦','South Africa','+27'],['🇦🇪','United Arab Emirates','+971'],
 ['🇨🇦','Canada','+1'],['🇦🇺','Australia','+61'],['🇫🇷','France','+33'],['🇩🇪','Germany','+49'],['🇮🇹','Italy','+39'],['🇪🇸','Spain','+34'],
 ['🇳🇱','Netherlands','+31'],['🇧🇪','Belgium','+32'],['🇮🇪','Ireland','+353'],['🇵🇹','Portugal','+351'],['🇨🇭','Switzerland','+41'],['🇸🇪','Sweden','+46'],
 ['🇳🇴','Norway','+47'],['🇩🇰','Denmark','+45'],['🇫🇮','Finland','+358'],['🇨🇳','China','+86'],['🇯🇵','Japan','+81'],['🇮🇳','India','+91'],
 ['🇰🇪','Kenya','+254'],['🇹🇿','Tanzania','+255'],['🇺🇬','Uganda','+256'],['🇷🇼','Rwanda','+250'],['🇪🇬','Egypt','+20'],['🇲🇦','Morocco','+212'],
 ['🇸🇦','Saudi Arabia','+966'],['🇶🇦','Qatar','+974'],['🇹🇷','Turkey','+90'],['🇧🇷','Brazil','+55'],['🇲🇽','Mexico','+52'],['🇦🇷','Argentina','+54']
 ].map(c=>`<option value="${c[2]}">${c[0]} ${c[1]} (${c[2]})</option>`).join('');
}
function validateBlock(value){
 return /^[A-Za-z]{1,2}$/.test(String(value||'').trim());
}
function validateUnit(value){
 return /^[A-Za-z0-9-]{1,10}$/.test(String(value||'').trim());
}
function formatLocation(block,unit){
 return `Block/Office ${String(block).toUpperCase()} • Flat/Unit ${String(unit).toUpperCase()}`;
}


/* === v9 Facility Management Fix === */
function facilityCount(){return getFacilities().length}
function resetFacilitiesToDefault(){
 set(STORE.facilities,defaultFacilities());
 log('Facilities reset','Default SAIFAC facilities restored');
 toast('Default facilities restored','success');
 if(typeof renderFacilities==='function')renderFacilities();
}
function normalizeFacilityName(name){
 return String(name||'').trim().replace(/\s+/g,' ');
}
function facilityExists(name,excludeId=''){
 return getFacilities().some(f=>f.id!==excludeId && f.name.toLowerCase()===normalizeFacilityName(name).toLowerCase());
}
function addFacilitySafe(data){
 let name=normalizeFacilityName(data.name);
 if(!name){toast('Enter facility name','error');return false}
 if(facilityExists(name)){toast('Facility already exists','error');return false}
 addFacility({...data,name});
 return true;
}
function updateFacilitySafe(id,changes){
 let name=normalizeFacilityName(changes.name);
 if(!name){toast('Enter facility name','error');return false}
 if(facilityExists(name,id)){toast('Another facility already uses this name','error');return false}
 updateFacility(id,{...changes,name});
 return true;
}
