const demoName=document.getElementById('demoName');
const demoPassword=document.getElementById('demoPassword');
const btnLogin=document.getElementById('btnLogin');
const loginStep=document.getElementById('loginStep');
const choiceStepDiv=document.getElementById('choiceStep');
const userNameSpan=document.getElementById('userName');

const volDashboard=document.getElementById('volDashboard');
const supDashboard=document.getElementById('supDashboard');
const historySection=document.getElementById('historySection');

const volList=document.getElementById('volList');
const supList=document.getElementById('supList');
const historyList=document.getElementById('historyList');

const toast=document.getElementById('toast');

// Default data
let defaultSupportRequests = [
  {name:"Sunshine Orphanage", location:"Delhi", sector:"Education", msg:"Need books and stationery", status:"Pending"},
  {name:"Happy Hearts Home", location:"Mumbai", sector:"Food", msg:"Require daily meals for children", status:"Pending"},
  {name:"Elder Care Home", location:"Bangalore", sector:"Health", msg:"Medical checkups required", status:"Pending"}
];

let defaultVolunteerOffers = [
  {name:"Rahul Sharma", sector:"Education", msg:"Can donate books", status:"Pending"},
  {name:"Sneha Gupta", sector:"Food", msg:"Can volunteer for meal preparation", status:"Pending"},
  {name:"Anil Kumar", sector:"Health", msg:"Can provide free health checkups", status:"Pending"}
];

// Load saved data or default
let supportRequests=JSON.parse(localStorage.getItem("supportRequests"))||defaultSupportRequests;
let volunteerOffers=JSON.parse(localStorage.getItem("volunteerOffers"))||defaultVolunteerOffers;
let historyLog=JSON.parse(localStorage.getItem("historyLog"))||[];

// Save data
function saveData(){
  localStorage.setItem("supportRequests", JSON.stringify(supportRequests));
  localStorage.setItem("volunteerOffers", JSON.stringify(volunteerOffers));
  localStorage.setItem("historyLog", JSON.stringify(historyLog));
}

// Toast
function showToast(msg,success=true){ 
  toast.textContent=msg; 
  toast.style.background=success?'#28a745':'#d9534f'; 
  toast.classList.add('show'); 
  setTimeout(()=>toast.classList.remove('show'),3000); 
}

// Login
btnLogin.addEventListener('click',()=>{
  const name=demoName.value.trim();
  const pwd=demoPassword.value.trim();
  if(!name||!pwd){ showToast('Enter name and password',false); return;}
  userNameSpan.textContent=name;
  loginStep.classList.add('hidden');
  choiceStepDiv.classList.remove('hidden');
});

// Choose dashboard
document.getElementById('btnVolunteer').addEventListener('click',()=>{
  choiceStepDiv.classList.add('hidden');
  volDashboard.classList.remove('hidden');
  renderVolList();
});
document.getElementById('btnSupport').addEventListener('click',()=>{
  choiceStepDiv.classList.add('hidden');
  supDashboard.classList.remove('hidden');
  renderSupList();
});

// Go back
function goBack(current){
  if(current==='volDashboard'){ volDashboard.classList.add('hidden'); choiceStepDiv.classList.remove('hidden'); }
  else { supDashboard.classList.add('hidden'); choiceStepDiv.classList.remove('hidden'); }
}

// Render volunteer dashboard
function renderVolList(){
  const filter=document.getElementById('filterSectorVol').value;
  const query=document.getElementById('searchVol').value.toLowerCase();
  let list=supportRequests.filter(r=>
    (!filter||r.sector===filter) &&
    (r.name.toLowerCase().includes(query)||r.msg.toLowerCase().includes(query)||r.location.toLowerCase().includes(query))
  );
  volList.innerHTML='';
  if(list.length===0){ volList.innerHTML='<p>No requests found</p>'; return;}
  list.forEach(r=>{
    let div=document.createElement('div');
    div.className='card';
    
    let buttons = '';
    if(r.status==='Pending'){
      buttons = `<button class="btn" onclick="updateStatusRequest('${r.name}','Accepted')">Accept</button>
                 <button class="btn secondary" onclick="updateStatusRequest('${r.name}','Completed')">Complete</button>`;
    }

    div.innerHTML=`<b>${r.name}</b> <span class="badge ${r.status==='Pending'?r.sector:r.status}">${r.status==='Pending'?r.sector:r.status}</span><br>
                   ${r.location}<br>${r.msg}<br>
                   Status: <b>${r.status}</b><br>
                   ${buttons}`;
    volList.appendChild(div);
  });
}

// Render support dashboard
function renderSupList(){
  const filter=document.getElementById('filterSectorSup').value;
  const query=document.getElementById('searchSup').value.toLowerCase();
  let list=volunteerOffers.filter(r=>
    (!filter||r.sector===filter) &&
    (r.name.toLowerCase().includes(query)||r.msg.toLowerCase().includes(query))
  );
  supList.innerHTML='';
  if(list.length===0){ supList.innerHTML='<p>No volunteer offers</p>'; return;}
  list.forEach(r=>{
    let div=document.createElement('div');
    div.className='card';

    let buttons = '';
    if(r.status==='Pending'){
      buttons = `<button class="btn" onclick="updateStatusOffer('${r.name}','Accepted')">Accept</button>
                 <button class="btn secondary" onclick="updateStatusOffer('${r.name}','Completed')">Complete</button>`;
    }

    div.innerHTML=`<b>${r.name}</b> <span class="badge ${r.status==='Pending'?r.sector:r.status}">${r.status==='Pending'?r.sector:r.status}</span><br>
                   ${r.msg}<br>
                   Status: <b>${r.status}</b><br>
                   ${buttons}`;
    supList.appendChild(div);
  });
}

// Accept/Complete actions + history log
function updateStatusRequest(name,status){ 
  let item=supportRequests.find(r=>r.name===name); 
  if(item){ 
    item.status=status; 
    historyLog.push({type:'Request', name:item.name, sector:item.sector, msg:item.msg, status, time:new Date().toLocaleString()});
    saveData(); 
    renderVolList(); 
    showToast(`${name} marked as ${status}`); 
  } 
}
function updateStatusOffer(name,status){ 
  let item=volunteerOffers.find(r=>r.name===name); 
  if(item){ 
    item.status=status; 
    historyLog.push({type:'Offer', name:item.name, sector:item.sector, msg:item.msg, status, time:new Date().toLocaleString()});
    saveData(); 
    renderSupList(); 
    showToast(`${name} marked as ${status}`); 
  } 
}

// Add volunteer offer
document.getElementById('submitOffer').addEventListener('click',()=>{
  const name=document.getElementById('volName').value.trim();
  const sector=document.getElementById('volSector').value;
  const msg=document.getElementById('volMsg').value.trim();
  if(!name||!msg){ showToast('Fill all fields',false); return;}
  let newOffer={name,sector,msg,status:'Pending'};
  volunteerOffers.push(newOffer);
  historyLog.push({type:'Offer', ...newOffer, time:new Date().toLocaleString()});
  saveData();
  document.getElementById('volName').value='';
  document.getElementById('volMsg').value='';
  renderSupList();
  showToast('Offer submitted!');
});

// Add support request
document.getElementById('submitRequest').addEventListener('click',()=>{
  const name=document.getElementById('reqName').value.trim();
  const location=document.getElementById('reqLocation').value.trim();
  const sector=document.getElementById('reqSector').value;
  const msg=document.getElementById('reqMsg').value.trim();
  if(!name||!location||!msg){ showToast('Fill all fields',false); return;}
  let newReq={name,location,sector,msg,status:'Pending'};
  supportRequests.push(newReq);
  historyLog.push({type:'Request', ...newReq, time:new Date().toLocaleString()});
  saveData();
  document.getElementById('reqName').value='';
  document.getElementById('reqLocation').value='';
  document.getElementById('reqMsg').value='';
  renderVolList();
  showToast('Request submitted!');
});

// Filters
document.getElementById('filterSectorVol').addEventListener('change',renderVolList);
document.getElementById('filterSectorSup').addEventListener('change',renderSupList);
document.getElementById('searchVol').addEventListener('input',renderVolList);
document.getElementById('searchSup').addEventListener('input',renderSupList);

// Dark/Light mode toggle
const toggleMode=document.getElementById('toggleMode');
if(localStorage.getItem("darkMode")==="true"){ document.body.classList.add("dark"); }
toggleMode.addEventListener('click',()=>{
  document.body.classList.toggle("dark");
  localStorage.setItem("darkMode", document.body.classList.contains("dark"));
});

// View History
document.getElementById('viewHistory').addEventListener('click',()=>{
  historySection.classList.remove('hidden');
  historyList.innerHTML='';
  if(historyLog.length===0){ historyList.innerHTML='<p>No history yet</p>'; return; }
  historyLog.slice().reverse().forEach(h=>{
    let div=document.createElement('div');
    div.className='card';
    div.innerHTML=`<b>${h.type}</b>: ${h.name} <span class="badge ${h.status==='Pending'?h.sector:h.status}">${h.status==='Pending'?h.sector:h.status}</span><br>
                   ${h.msg}<br>
                   Status: <b>${h.status}</b><br>
                   <small>${h.time}</small>`;
    historyList.appendChild(div);
  });
});
function hideHistory(){ historySection.classList.add('hidden'); }
