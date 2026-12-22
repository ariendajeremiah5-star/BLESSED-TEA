// Browser notifications are shown while the Blessed Tea page is open (including a background tab).
let btCustomerNotificationSince = null;
let btCustomerNotificationTimer = null;
let btCustomerNotificationBusy = false;
const btNotificationSound = new Audio('/notification.wav');
btNotificationSound.preload = 'auto';
function playBlessedTeaNotificationSound() { try { btNotificationSound.pause(); btNotificationSound.currentTime = 0; btNotificationSound.volume = 0.85; const p = btNotificationSound.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { console.warn('Notification sound unavailable', e); } }
function customerBrowserNotice(title, body, tag) {
 if (!('Notification' in window) || Notification.permission !== 'granted') return;
 playBlessedTeaNotificationSound();
 try { new Notification(title, { body, tag: tag || 'blessed-tea', icon: '/blessed-tea-logo.png' }); } catch (e) { console.warn('Browser notification unavailable', e); }
}
async function enableCustomerNotifications() {
 if (!('Notification' in window)) return alert('This browser does not support desktop notifications.');
 const permission = await Notification.requestPermission();
 const button = document.querySelector('#customerNotifyBtn');
 if (permission === 'granted') { if (button) button.textContent = 'Alerts enabled'; startCustomerNotificationPolling(); alert('Blessed Tea browser notifications are enabled. Keep this website open to receive alerts.'); }
 else if (button) button.textContent = 'Enable alerts';
}
function startCustomerNotificationPolling() {
 if (!BTCloud.user || btCustomerNotificationTimer) return;
 btCustomerNotificationSince = new Date().toISOString();
 const poll = async () => {
  if (btCustomerNotificationBusy || !BTCloud.user) return; btCustomerNotificationBusy = true;
  try {
   const rows = await BTCloud.request('/api/customer/notifications?after=' + encodeURIComponent(btCustomerNotificationSince));
   for (const n of rows) { customerBrowserNotice(n.title, n.body, n.id); if (n.created_at) btCustomerNotificationSince = n.created_at; }
   if (rows.length) { await BTCloud.refresh(); renderAccount(); if (!document.querySelector('#customerServicePanel')?.classList.contains('hidden')) await renderCustomerService(); }
  } catch (e) { /* session may have expired; normal page refresh/login handles it */ }
  finally { btCustomerNotificationBusy = false; }
 };
 btCustomerNotificationTimer = setInterval(poll, 12000);
}

// Blessed Tea shared-backend client. All customer data is read from the authenticated API.
const BTCloud = {
 user:null, orders:[], promos:[], menu:[],
 async request(url, options={}) {
   const opts={credentials:'same-origin',...options,headers:{...(options.headers||{})}};
   if(opts.body && !(opts.body instanceof FormData) && typeof opts.body!=='string'){opts.headers['Content-Type']='application/json';opts.body=JSON.stringify(opts.body)}
   const r=await fetch(url,opts);let data={};try{data=await r.json()}catch{}
   if(!r.ok)throw new Error(data.error||'Request failed. Please try again.');
   return data;
 },
 async refresh(){
   try { const d=await this.request('/api/me');this.user=d.user; }
   catch(e){this.user=null;}
   if(this.user){try{this.orders=await this.request('/api/customer/orders')}catch{}}
   try{this.promos=await this.request('/api/promos');localStorage.setItem('btPromos',JSON.stringify(this.promos.map(p=>({...p,active:true}))));}catch{}
   try{this.menu=await this.request('/api/menu')}catch{}
   try{const shop=await this.request('/api/shop/location');if(shop)localStorage.setItem('btShopLocation',JSON.stringify(shop))}catch{}
   window.btCloudUser=this.user;window.btCloudOrders=this.orders;
 }
};

let activeTargetedPromo=null;
async function checkTargetedPromotions(){
 if(!BTCloud.user)return;
 try{
  const promos=await BTCloud.request('/api/customer/promotions');
  if(!promos.length)return;
  activeTargetedPromo=promos[0];
  const overlay=document.querySelector('#targetedPromoOverlay');
  if(!overlay)return;
  document.querySelector('#targetedPromoDescription').textContent=activeTargetedPromo.name+' · '+targetedPromoDescription(activeTargetedPromo.type);
  document.querySelector('#targetedPromoCode').textContent=activeTargetedPromo.code||'';
  overlay.classList.add('open');
 }catch(e){/* A promotion popup must not block account access. */}
}
async function dismissTargetedPromo(){
 const promo=activeTargetedPromo;if(!promo)return;
 try{await BTCloud.request('/api/customer/promotions/'+promo.id+'/seen',{method:'POST'})}catch{}
 activeTargetedPromo=null;
 document.querySelector('#targetedPromoOverlay')?.classList.remove('open');
 // Show the next private voucher, if the customer has more than one.
 setTimeout(checkTargetedPromotions,150);
}
async function copyTargetedPromoCode(){
 const code=activeTargetedPromo?.code||'';if(!code)return;
 try{await navigator.clipboard.writeText(code);alert('Voucher code copied.')}catch{alert('Your voucher code is: '+code)}
}

function currentUser(){return BTCloud.user?{id:BTCloud.user.id}:null}
function users(){return BTCloud.user?[BTCloud.user]:[]}
function userRecord(){return BTCloud.user}
function orders(){return BTCloud.orders||[]}
let btMenuSearchTerm='';
function filterMenu(value){btMenuSearchTerm=String(value||'').trim().toLowerCase();renderMenu()}
function renderMenu(){
 const avail={};(BTCloud.menu||[]).forEach(p=>avail[p.name+'|'+p.category]=p.available);
 const filtered=products.map((p,i)=>({p,i})).filter(({p})=>!btMenuSearchTerm||(p[0]+' '+p[1]).toLowerCase().includes(btMenuSearchTerm));
 const items=document.querySelector('#items');
 if(!filtered.length){items.innerHTML='<div class="menu-empty">No products found. Try another search.</div>';return}
 items.innerHTML=filtered.map(({p,i})=>{let available=avail[p[0]+'|'+p[1]]!==false;let soda=p[1]==='Fruit Soda';return `<article class="item"><div class="emoji">${p[2]}</div><div class="eyebrow">${p[1]}</div><h3>${p[0]}</h3><p>Freshly prepared just for you.</p><div class="itembottom"><span class="price">${soda?'16 oz ₱35 · 22 oz ₱45':'16 oz ₱30 · 22 oz ₱40'}</span><button class="add" ${available?'':'disabled'} onclick="add(${i})">${available?'Customize':'Unavailable'}</button></div></article>`}).join('');
}

async function authenticate(){
 const name=document.querySelector('#authName').value.trim(),phone=document.querySelector('#authPhone').value.trim(),password=document.querySelector('#authPassword').value;
 try{
  const d=await BTCloud.request(authMode==='register'?'/api/auth/register':'/api/auth/login',{method:'POST',body:{name,phone,password}});
  BTCloud.user=d.user;await BTCloud.refresh();startCustomerNotificationPolling();closeAuth();renderAccount();checkTargetedPromotions();alert('Welcome to Blessed Tea!');
 }catch(e){alert(e.message)}
}
async function refreshHeaderWallet(){
 const summary=document.querySelector('#headerAccountSummary');
 if(!summary)return;
 if(!BTCloud.user){summary.classList.remove('visible');return}
 summary.classList.add('visible');
 const balanceEl=document.querySelector('#headerWalletBalance'),pointsEl=document.querySelector('#headerRewardPoints');
 if(balanceEl)balanceEl.textContent=peso(BTCloud.user.walletBalance||0);
 if(pointsEl)pointsEl.textContent=Number(BTCloud.user.points||0)+' pts';
 try{
  const data=await BTCloud.request('/api/customer/wallet');
  if(BTCloud.user){BTCloud.user.walletBalance=data.balance;BTCloud.user.points=data.points}
  if(balanceEl)balanceEl.textContent=peso(data.balance);
  if(pointsEl)pointsEl.textContent=Number(data.points||0)+' pts';
 }catch(e){/* Keep values from the signed-in profile if wallet refresh is unavailable. */}
}
async function openWalletTopup(){
 if(!BTCloud.user){openAuth();return}
 activeTab='wallet';
 document.querySelector('#myAccount').classList.remove('hidden');
 document.querySelectorAll('#myAccount .tabs button').forEach((b,i)=>b.classList.toggle('active',i===2));
 await renderWallet();
 document.querySelector('#myAccount').scrollIntoView({behavior:'smooth',block:'start'});
}
function renderAccount(){
 const u=BTCloud.user,accountBtn=document.querySelector('#accountBtn');
 accountBtn.textContent=u?'Hi, '+u.name.split(' ')[0]:'Log in';
 accountBtn.onclick=u?()=>document.querySelector('#myAccount').scrollIntoView({behavior:'smooth'}):openAuth;
 document.querySelector('#myAccount').classList.toggle('hidden',!u);renderStamps();
 if(u){document.querySelector('#memberName').textContent=u.name;renderAccountTab();refreshHeaderWallet()}
 else{const summary=document.querySelector('#headerAccountSummary');if(summary)summary.classList.remove('visible')}
}
function renderStamps(){let u=BTCloud.user,n=u?Math.min(u.stamps||0,10):0;document.querySelector('#stamps').innerHTML=Array.from({length:10},(_,i)=>`<div class="stamp ${i<n?'filled':''}">${i<n?'✓':'✦'}</div>`).join('');document.querySelector('#stampstatus').textContent=u?`${n} of 10 stamps collected`:'Log in to view your stamps';document.querySelector('#rewardMessage').textContent=u?(n>=10?'Your reward is ready!':'Complete 10 orders to earn a reward.'):'Log in to collect stamps.'}
function logoutCustomer(){BTCloud.request('/api/auth/logout',{method:'POST'}).finally(()=>{BTCloud.user=null;BTCloud.orders=[];renderAccount()})}
async function renderAccountTab(){
 const u=BTCloud.user;if(!u)return;const el=document.querySelector('#accountContent');
 if(activeTab==='wallet'){await renderWallet();return}
 if(activeTab==='rewards'){let ready=(u.stamps||0)>=10;el.innerHTML=`<h3>${Math.min(u.stamps||0,10)} / 10 stamps</h3><p class="muted">Complete 10 orders to unlock one free reward. Choose a limited-edition tumbler design below or redeem one free milk tea.</p><div class="tumbler-rewards"><div class="tumbler-heading"><div><div class="eyebrow">Limited reward collection</div><h3>Choose your free tumbler</h3><p>Design availability may change. While stocks last.</p></div><span class="limited-pill">LIMITED ITEMS</span></div><div class="tumbler-grid">${['character-print.webp','pastel-duo.webp','ribbed-pink.webp','classic-mason.webp','crystal-cups.webp','glass-mug.webp','paw-print.webp'].map((file,i)=>`<button type="button" class="tumbler-option ${selectedTumbler===i+1?'selected':''}" data-design="${i+1}" onclick="selectTumbler(${i+1})"><img src="tumblers/${file}" alt="Tumbler design ${i+1}"><span>${['Character Print','Pastel Duo','Ribbed Glass','Classic Mason','Crystal Cups','Glass Mug','Paw Print'][i]}</span></button>`).join('')}</div><p class="tumbler-selection" id="tumblerSelection">${selectedTumbler?'Selected design: '+['Character Print','Pastel Duo','Ribbed Glass','Classic Mason','Crystal Cups','Glass Mug','Paw Print'][selectedTumbler-1]:'Select a design to preview your free reward.'}</p></div>${ready?`<button class="btn" onclick="redeem('Free milk tea')">Redeem free milk tea</button> <button class="btn secondary" onclick="redeemSelectedTumbler()">Redeem selected tumbler</button>`:'<p class="status">Your reward unlocks after 10 completed orders.</p>'}`;return}
 const mine=BTCloud.orders||[];el.innerHTML='<button class="support-btn" onclick="openCustomerService()">Open Customer Service</button>'+(mine.length?mine.map(o=>`<div class="ordercard"><h4>${safeText(o.id)} · ${safeText(o.status)}</h4><p>${new Date(o.created).toLocaleString()} · ${safeText(o.type)} · ${safeText(o.payment)}</p>${o.locationUrl?`<p><a href="${o.locationUrl}" target="_blank" rel="noopener">View delivery pin on Google Maps</a></p>`:''}<p>${(o.items||[]).map(i=>safeText(i.name)+' ('+i.size+' oz, '+safeText(i.base)+' base, '+i.sugar+'% sugar'+(i.addons?.length?', '+i.addons.join('/'): '')+')').join(', ')}</p><p>Subtotal: ${peso(o.subtotal)} · Small order fee: ${peso(o.smallOrderFee)} · Delivery: ${peso(o.deliveryFee)}</p><strong>${peso(o.total+o.deliveryFee)}</strong>${o.stampAwarded?'<p class="status">1 loyalty stamp awarded</p>':''}</div>`).join(''):'<p class="muted">No orders yet. Browse the menu to place your first order.</p>');
}

let selectedTumbler=0;
const tumblerNames=['Character Print','Pastel Duo','Ribbed Glass','Classic Mason','Crystal Cups','Glass Mug','Paw Print'];
function selectTumbler(n){selectedTumbler=Number(n);document.querySelectorAll('.tumbler-option').forEach(el=>el.classList.toggle('selected',Number(el.dataset.design)===selectedTumbler));const msg=document.querySelector('#tumblerSelection');if(msg)msg.textContent='Selected design: '+tumblerNames[selectedTumbler-1];}
async function redeemSelectedTumbler(){if(!selectedTumbler)return alert('Please select a tumbler design first.');await redeem('Blessed Tea tumbler - '+tumblerNames[selectedTumbler-1]);}
async function redeem(choice){try{await BTCloud.request('/api/customer/redeem',{method:'POST',body:{choice}});await BTCloud.refresh();activeTab='rewards';renderAccount();alert('Reward redeemed. Please coordinate collection with the shop.')}catch(e){alert(e.message)}}
async function applyPromoCode(){
 const code=(document.querySelector('#promoCode').value||'').trim().toUpperCase();
 try{
  const promos=await BTCloud.request('/api/promos'+(code?'?code='+encodeURIComponent(code):''));const promo=promos.find(p=>code?p.code===code:p.global);
  if(!promo)return showPromoResult('Invalid or inactive promo code.',false);
  const paid=cart.filter(x=>!x.isPromoFree);if(cart.some(x=>x.isPromoFree))return showPromoResult('A promotional free cup is already in your cart.',false);
  if(promo.type==='buy6get1'&&paid.filter(x=>x.size==='16').length<6)return showPromoResult('Add 6 qualifying 16 oz drinks.',false);
  if(promo.type==='buy5get1'&&paid.filter(x=>x.size==='22').length<5)return showPromoResult('Add 5 qualifying 22 oz drinks.',false);
  if(promo.type==='b1t1'&&paid.length<1)return showPromoResult('Add one paid cup to use Buy 1 Take 1.',false);
  if(['buy6get1','buy5get1','b1t1'].includes(promo.type)){const src=paid[0];cart.push({...src,size:'16',addons:[],price:0,isPromoFree:true});}
  appliedPromo=promo;renderCart();showPromoResult(promo.name+' applied successfully.',true);
 }catch(e){showPromoResult(e.message,false)}
}
async function submitOrder(){
 const u=BTCloud.user;if(!u){openAuth();return alert('Please log in first.')}
 if(!cart.length)return alert('Please add at least one drink.');
 const fulfillment=document.querySelector('#fulfillment').value,paymentMethod=document.querySelector('#payment').value,address=document.querySelector('#address').value.trim(),latitude=document.querySelector('#deliveryLat').value,longitude=document.querySelector('#deliveryLng').value;
 if(fulfillment==='Delivery'&&(!address||!latitude||!longitude))return alert('Please enter your delivery address and pin your location on the map.');
 const t=cartTotals(),deliveryFee=fulfillment==='Delivery'?Number(deliveryFeeEstimate||0):0;
 if(paymentMethod==='Wallet Balance'&&Number(u.walletBalance||0)<t.total+deliveryFee)return alert('Insufficient wallet balance.');
 const payload={fulfillment,paymentMethod,address,latitude:latitude||null,longitude:longitude||null,locationUrl:latitude&&longitude?`https://www.google.com/maps?q=${latitude},${longitude}`:'',deliveryFee,subtotal:t.subtotal,discount:t.discount,smallOrderFee:t.smallOrderFee,total:t.total,promoCode:appliedPromo?(appliedPromo.code||appliedPromo.id):null,promoName:appliedPromo?.name||null,schedule:document.querySelector('#when').value,reference:document.querySelector('#paymentRef').value.trim(),notes:document.querySelector('#notes').value.trim(),items:cart.map(x=>({...x}))};
 try{const result=await BTCloud.request('/api/customer/orders',{method:'POST',body:payload});cart=[];appliedPromo=null;routeDistanceKm=null;deliveryFeeEstimate=null;document.querySelector('#promoCode').value='';document.querySelector('#promoResult').textContent='';await BTCloud.refresh();renderCart();renderAccount();alert(`Your order ${result.orderCode} has been submitted. Status: ${result.status}.`);document.querySelector('#myAccount').scrollIntoView({behavior:'smooth'});}catch(e){alert(e.message)}
}
async function renderWallet(){
 const el=document.querySelector('#accountContent');let data;
 try{data=await BTCloud.request('/api/customer/wallet');if(BTCloud.user){BTCloud.user.walletBalance=data.balance;BTCloud.user.points=data.points;BTCloud.user.withdrawalInfo=data.withdrawalInfo}const hb=document.querySelector('#headerWalletBalance'),hp=document.querySelector('#headerRewardPoints');if(hb)hb.textContent=peso(data.balance);if(hp)hp.textContent=Number(data.points||0)+' pts'}catch(e){el.innerHTML='<p>'+safeText(e.message)+'</p>';return}
 const info=data.withdrawalInfo||{},reqs=data.requests||[];
 el.innerHTML=`<div class="wallet-cards"><div class="wallet-card"><small>Available wallet balance</small><h2>${peso(data.balance)}</h2></div><div class="wallet-card"><small>Reward points</small><h2>${data.points} pts</h2><p>1 point = ₱1 purchase value. Points cannot be withdrawn.</p></div></div>
 <div class="wallet-panel"><h3>Top up wallet</h3><div class="grid2"><div class="field"><label>Amount</label><input id="topupAmount" type="number" min="1" max="100000"></div><div class="field"><label>Payment method</label><select id="topupMethod" onchange="updateTopupFee()"><option>GCash</option><option>Maya</option><option>QRPH</option></select></div><div class="field wide"><label>Payment QR</label><div id="walletTopupQrContent"><img src="gcash-qr.png" style="max-width:260px;max-height:300px;object-fit:contain" alt="GCash QR"></div></div><div class="field"><label>Reference ID</label><input id="topupReference"></div><div class="field"><label>Screenshot proof (PNG/JPG/WebP, max 2 MB)</label><input id="topupProof" type="file" accept="image/png,image/jpeg,image/webp"></div></div><p class="notice">QRPH service fee: 2%. Funds are credited only after admin approval.</p><div id="topupFeePreview"></div><button class="btn" onclick="submitTopup()">Submit top-up for approval</button></div>
 <div class="wallet-panel"><h3>Withdrawal information</h3><div class="grid2"><div class="field"><label>Payout method</label><select id="withdrawMethod" onchange="toggleBankFields()"><option>GCash</option><option>Maya</option><option>Bank</option></select></div><div class="field"><label>Account holder</label><input id="withdrawName" value="${safeText(info.name||'')}"></div><div class="field"><label>Mobile / Account number</label><input id="withdrawNumber" value="${safeText(info.number||'')}"></div><div class="field" id="withdrawBankField" style="display:${info.method==='Bank'?'block':'none'}"><label>Bank name</label><input id="withdrawBank" value="${safeText(info.bank||'')}"></div><div class="field"><label>Withdrawal amount</label><input id="withdrawAmount" type="number" min="1"></div></div><button class="btn secondary" onclick="saveWithdrawalInfo()">Save withdrawal information</button> <button class="btn" onclick="submitWithdrawal()">Request withdrawal</button></div>
 <div class="wallet-panel"><h3>Send points</h3><div class="grid2"><div class="field"><label>Recipient mobile number</label><input id="pointsRecipient"></div><div class="field"><label>Points</label><input id="pointsAmount" type="number" min="1"></div></div><button class="btn" onclick="transferPoints()">Send points</button></div>
 <div class="wallet-panel"><h3>Wallet activity</h3>${reqs.length?reqs.map(r=>`<div class="orderrow"><span><b>${safeText(r.kind)} · ${safeText(r.method)}</b><small class="muted"><br>${new Date(r.created_at).toLocaleString()} · ${safeText(r.status)} ${r.reference?'· Ref '+safeText(r.reference):''}</small></span><span>${peso(r.amount)}</span></div>`).join(''):'<p class="muted">No wallet requests yet.</p>'}</div>`;
 updateTopupFee();
}
function updateTopupFee(){const amount=Number(document.querySelector('#topupAmount')?.value||0),method=document.querySelector('#topupMethod')?.value||'GCash',fee=method==='QRPH'?Math.round(amount*2)/100:0;const p=document.querySelector('#topupFeePreview');if(p)p.textContent=`Fee: ${peso(fee)} · Total payment: ${peso(amount+fee)} · Wallet credit after approval: ${peso(amount)}`;const q=document.querySelector('#walletTopupQrContent');if(q)q.innerHTML=`<img src="${method==='QRPH'?'qrph-qr.png':method==='Maya'?'maya-qr.png':'gcash-qr.png'}" alt="${method} QR" style="max-width:260px;max-height:300px;object-fit:contain">`}
async function submitTopup(){const amount=document.querySelector('#topupAmount').value,method=document.querySelector('#topupMethod').value,reference=document.querySelector('#topupReference').value.trim(),file=document.querySelector('#topupProof').files[0];if(!amount||!reference||!file)return alert('Enter amount, reference ID and screenshot proof.');const fd=new FormData();fd.append('amount',amount);fd.append('method',method);fd.append('reference',reference);fd.append('proof',file);try{await BTCloud.request('/api/customer/wallet/topups',{method:'POST',body:fd});await renderWallet();alert('Top-up submitted. Your wallet will be credited only after admin approval.')}catch(e){alert(e.message)}}
async function saveWithdrawalInfo(){const method=document.querySelector('#withdrawMethod').value,name=document.querySelector('#withdrawName').value.trim(),number=document.querySelector('#withdrawNumber').value.trim(),bank=document.querySelector('#withdrawBank')?.value.trim()||'';try{await BTCloud.request('/api/customer/wallet/withdrawal-info',{method:'PUT',body:{method,name,number,bank}});await BTCloud.refresh();alert('Withdrawal information saved.')}catch(e){alert(e.message)}}
async function submitWithdrawal(){const amount=Number(document.querySelector('#withdrawAmount').value);try{await BTCloud.request('/api/customer/wallet/withdrawals',{method:'POST',body:{amount}});await BTCloud.refresh();await renderWallet();alert('Withdrawal request submitted for admin approval.')}catch(e){alert(e.message)}}
async function transferPoints(){const phone=document.querySelector('#pointsRecipient').value.trim(),points=Number(document.querySelector('#pointsAmount').value);try{await BTCloud.request('/api/customer/points/transfer',{method:'POST',body:{phone,points}});await BTCloud.refresh();await renderWallet();alert('Points transferred successfully.')}catch(e){alert(e.message)}}
async function renderCustomerService(){const el=document.querySelector('#customerServiceThread');if(!BTCloud.user){el.innerHTML='<p class="muted">Log in to start a conversation.</p>';return}try{const msgs=await BTCloud.request('/api/customer/support');el.innerHTML=msgs.length?msgs.map(m=>`<div class="support-msg ${m.from==='admin'?'admin':''}"><b>${m.from==='admin'?'Blessed Tea':'You'}</b><br>${safeText(m.text)}<br><small>${new Date(m.created).toLocaleString()}</small></div>`).join(''):'<p class="muted">No messages yet.</p>'}catch(e){el.textContent=e.message}}
async function sendCustomerServiceMessage(){const field=document.querySelector('#customerServiceText'),message=field.value.trim();if(!BTCloud.user)return openAuth();if(!message)return alert('Type a message.');try{await BTCloud.request('/api/customer/support',{method:'POST',body:{message}});field.value='';await renderCustomerService()}catch(e){alert(e.message)}}
function openAdmin(){location.href='/admin.html'}
function openCustomerService(){document.querySelector('#customerServicePanel').classList.remove('hidden');renderCustomerService()}
async function logout(){try{await BTCloud.request('/api/auth/logout',{method:'POST'})}catch{}BTCloud.user=null;BTCloud.orders=[];renderAccount();closeAuth()}

let blessedTeaPromoIndex=0;
let blessedTeaPromoTimer=null;
function showPromoSlide(index){
 const slides=[...document.querySelectorAll('.promo-slide')],dots=[...document.querySelectorAll('.promo-dot')];
 if(!slides.length)return;
 blessedTeaPromoIndex=(index+slides.length)%slides.length;
 slides.forEach((s,i)=>s.classList.toggle('active',i===blessedTeaPromoIndex));
 dots.forEach((d,i)=>d.classList.toggle('active',i===blessedTeaPromoIndex));
}
function startPromoCarousel(){
 const viewport=document.querySelector('#promoViewport');
 if(!viewport||blessedTeaPromoTimer)return;
 blessedTeaPromoTimer=setInterval(()=>showPromoSlide(blessedTeaPromoIndex+1),6000);
 viewport.addEventListener('mouseenter',()=>clearInterval(blessedTeaPromoTimer));
 viewport.addEventListener('mouseleave',()=>{clearInterval(blessedTeaPromoTimer);blessedTeaPromoTimer=setInterval(()=>showPromoSlide(blessedTeaPromoIndex+1),6000)});
 viewport.addEventListener('focusin',()=>clearInterval(blessedTeaPromoTimer));
 viewport.addEventListener('focusout',()=>{clearInterval(blessedTeaPromoTimer);blessedTeaPromoTimer=setInterval(()=>showPromoSlide(blessedTeaPromoIndex+1),6000)});
}
function goToPromoOrder(){
 document.querySelector('#order')?.scrollIntoView({behavior:'smooth',block:'start'});
 setTimeout(()=>document.querySelector('#promoCode')?.focus({preventScroll:true}),500);
}
function goToRewards(){
 document.querySelector('#rewards')?.scrollIntoView({behavior:'smooth',block:'center'});
}
function goToWalletTopup(){
 if(typeof openWalletTopup==='function'){openWalletTopup();return}
 if(!BTCloud.user){openAuth();return}
 document.querySelector('#myAccount')?.scrollIntoView({behavior:'smooth'});
}

document.addEventListener('DOMContentLoaded',async()=>{await BTCloud.refresh();renderMenu();renderAccount();startPromoCarousel();if(BTCloud.user){startCustomerNotificationPolling();checkTargetedPromotions();}const b=document.querySelector('#customerNotifyBtn');if(b&&'Notification' in window&&Notification.permission==='granted')b.textContent='Alerts enabled';});
