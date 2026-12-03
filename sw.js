self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 const target=e.notification.data&&e.notification.data.url?e.notification.data.url:'/';
 e.waitUntil((async()=>{
  const list=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of list){if('focus' in client){await client.focus();if('navigate' in client)await client.navigate(target);return}}
  if(self.clients.openWindow)await self.clients.openWindow(target);
 })());
});
self.addEventListener('push',e=>{
 let data={title:'MINIMO eslatmasi',body:'Sizda yangi eslatma bor.',url:'/'};
 try{if(e.data)data={...data,...e.data.json()}}catch(_){try{if(e.data)data.body=e.data.text()}catch(__){}}
 e.waitUntil(self.registration.showNotification(data.title,{body:data.body,icon:'/icon-192.png',badge:'/icon-192.png',tag:data.tag||'minimo-reminder',data:{url:data.url||'/'},renotify:false}));
});
