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
document.write('<script src="admin-auth.js"><\/script>');
