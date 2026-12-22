// 예전 V0.11이 이 주소에 등록한 서비스 워커를 정리한다. V0.11은 v0.11/ 폴더에서 자기 것을 따로 등록한다.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.registration.unregister()));
