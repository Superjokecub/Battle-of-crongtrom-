/* ถ้าไม่ใส่ค่า เกมจะเก็บบัญชี/เด็คในเครื่องของแต่ละคน (ไม่ต้องใช้ Firebase)
   ถ้าต้องการให้ทุกคนใช้บัญชีร่วมกัน + มีหลังบ้านแอดมิน: สร้างโปรเจกต์ Firebase แล้ววางค่าตามคู่มือใน README.md */
""):
window.BOC_FIREBASE = {
  apiKey: "AIzaSyBe0oHa8MtIRnTtURfkmS10RvmbDgWEj84",
  authDomain: "battle-of-crongtrom.firebaseapp.com",
  projectId: "battle-of-crongtrom",
  appId: "1:137116014863:web:2e0c67895a24260ae9867a"
};
/* ตัวอย่างเมื่อมีค่าแล้ว:
window.BOC_FIREBASE = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  appId: "1:123:web:abc"
};
*/
/* admin-auth.js — ล็อกอินแอดมินด้วยอีเมล/รหัสผ่าน (Firebase Auth) แยกจาก index.html
   วิธีใช้: อัปโหลดไฟล์นี้ไว้ข้าง index.html แล้วเพิ่มบรรทัดท้ายสุดของ firebase-config.js ว่า
   document.write('<script src="admin-auth.js"><\/script>');   (หรือใส่ <script src="admin-auth.js"></script> ก่อน </body> ใน index.html)
   ทำงานเมื่อมีปุ่ม "แอดมิน" มุมขวาล่าง: กรอกอีเมล/รหัสผ่าน -> ตรวจเอกสาร admins/{uid} -> ถ้าใช่ จะสร้าง/ผูกบัญชีเกมให้แล้วรีโหลด
   ไม่แก้ไข index.html และไม่แตะระบบล็อกอินเดิมของผู้เล่น */
(function () {
  'use strict';
  var ADMIN_GAME_ID = 'Admin_Crongtrom'; /* ID ในเกมของบัญชีแอดมิน (ไม่ให้ซ้ำกับผู้เล่น) */
  var el = {};
  function utf8hex(s) { var b = new TextEncoder().encode(s), h = ''; for (var i = 0; i < b.length; i++) h += ('0' + b[i].toString(16)).slice(-2); return h; }
  function acctKey(id) { return 'u' + utf8hex(String(id).trim().toLowerCase()); }
  function ready() { return window.firebase && firebase.apps && firebase.apps.length && window.BOC_FIREBASE && window.BOC_FIREBASE.apiKey; }

  function css() {
    var s = document.createElement('style');
    s.textContent = '#aa-btn{position:fixed;right:10px;bottom:10px;z-index:90;background:#141414;color:#fff;border:2px solid #fff;border-radius:999px;padding:6px 12px;font:600 12px system-ui;opacity:.75}' +
      '#aa-ov{position:fixed;inset:0;z-index:200;background:#000a;display:grid;place-items:center;padding:16px}' +
      '#aa-box{background:#fff;color:#141414;border:3px solid #141414;border-radius:14px;padding:16px;width:min(360px,100%);font:14px system-ui}' +
      '#aa-box h2{margin:0 0 10px;font-size:18px}#aa-box input{width:100%;box-sizing:border-box;margin:4px 0 10px;padding:10px;border:2px solid #141414;border-radius:8px;font-size:16px}' +
      '#aa-box button{padding:10px 14px;border:2px solid #141414;border-radius:8px;background:#fff;font-weight:700;font-size:14px}#aa-box .pri{background:#141414;color:#fff}' +
      '#aa-msg{min-height:18px;color:#c00;margin:0 0 8px;font-size:13px}';
    document.head.appendChild(s);
  }
  function close() { if (el.ov) { el.ov.remove(); el.ov = null; } }
  function msg(t, ok) { var m = document.getElementById('aa-msg'); if (m) { m.textContent = t; m.style.color = ok ? '#0a7a2a' : '#c00'; } }

  async function loginAdmin(email, pw) {
    var auth = firebase.auth(), db = firebase.firestore();
    msg('กำลังเข้าสู่ระบบ…', true);
    var cr;
    try { cr = await auth.signInWithEmailAndPassword(email.trim(), pw); }
    catch (e) { return msg(e.code === 'auth/network-request-failed' ? 'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง' : 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'); }
    var u = cr.user, snap;
    try { snap = await db.doc('admins/' + u.uid).get(); } catch (e) { snap = null; }
    if (!snap || !snap.exists) { await auth.signOut(); return msg('บัญชีนี้ไม่ได้เป็นแอดมิน'); }
    /* ผูกบัญชีเกมให้แอดมิน เพื่อให้ระบบเดิมจำการล็อกอินและเปิดเมนูแอดมินให้อัตโนมัติ */
    var k = acctKey(ADMIN_GAME_ID), ref = db.doc('accounts/' + k);
    try {
      var a = await ref.get();
      if (a.exists && a.data().uid !== u.uid) { await auth.signOut(); return msg('ID "' + ADMIN_GAME_ID + '" ถูกใช้โดยบัญชีอื่น แก้ค่า ADMIN_GAME_ID ในไฟล์นี้'); }
      if (!a.exists) await ref.set({ id: ADMIN_GAME_ID, uid: u.uid, created: Date.now(), last: Date.now(), games: 0, wins: 0, losses: 0, themes: {}, banned: false });
    } catch (e) { await auth.signOut(); return msg('สร้างบัญชีเกมไม่สำเร็จ ตรวจ Firestore Rules: ' + (e.code || e.message)); }
    try { localStorage.setItem('boc:fbk', JSON.stringify(k)); } catch (e) { /* ignore */ }
    msg('สำเร็จ กำลังโหลดใหม่…', true);
    setTimeout(function () { location.reload(); }, 400);
  }

  function open() {
    if (el.ov) return;
    var ov = document.createElement('div'); ov.id = 'aa-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'ล็อกอินแอดมิน');
    ov.innerHTML = '<div id="aa-box"><h2>ล็อกอินแอดมิน</h2><label for="aa-em">อีเมล</label><input id="aa-em" type="email" autocomplete="username"><label for="aa-pw">รหัสผ่าน</label><input id="aa-pw" type="password" autocomplete="current-password"><p id="aa-msg" role="alert"></p><div style="display:flex;gap:8px;justify-content:flex-end"><button id="aa-x" type="button">ปิด</button><button id="aa-go" class="pri" type="button">เข้าสู่ระบบ</button></div></div>';
    document.body.appendChild(ov); el.ov = ov;
    var go = function () { loginAdmin(document.getElementById('aa-em').value, document.getElementById('aa-pw').value); };
    document.getElementById('aa-go').onclick = go; document.getElementById('aa-x').onclick = close;
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.getElementById('aa-pw').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    document.getElementById('aa-em').focus();
  }

  function mount() {
    css();
    var b = document.createElement('button'); b.id = 'aa-btn'; b.type = 'button'; b.textContent = 'แอดมิน'; b.onclick = open; document.body.appendChild(b); el.btn = b;
    /* ซ่อนปุ่มเมื่อเข้าเป็นแอดมินอยู่แล้ว */
    setInterval(function () { try { b.style.display = (typeof AUTH !== 'undefined' && AUTH.owner) ? 'none' : ''; } catch (e) { /* ignore */ } }, 1000);
  }
  function boot(n) {
    if (ready()) return mount();
    if (n > 40) return; /* ไม่ได้ตั้ง Firebase: ไม่ทำอะไร */
    setTimeout(function () { boot(n + 1); }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { boot(0); }); else boot(0);
})();
