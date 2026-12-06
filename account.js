// المجتهد — الحسابات: الدخول (هاتف، إيميل، Google)، الأدوار، ملفات الأبناء، حفظ التقدّم في السحابة.
import initTeach from './teach.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged, signOut, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signInAnonymously,
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, updateProfile } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js';
import { getMessaging, getToken, deleteToken, isSupported } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js';
import { getFirestore, doc, getDoc, setDoc, getDocs, collection, deleteDoc, updateDoc, deleteField, serverTimestamp, query, where, Timestamp }
  from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyDiTpH5RF5c1Wd9M6RKy-j22mTeOBGKr9g',
  authDomain: 'mujtahid-810d7.firebaseapp.com',
  projectId: 'mujtahid-810d7',
  storageBucket: 'mujtahid-810d7.firebasestorage.app',
  messagingSenderId: '461631006811',
  appId: '1:461631006811:web:fb082c0b138771f02cf77e',
  measurementId: 'G-3JS9RCT2QM'
};
const fb = initializeApp(firebaseConfig);
const auth = getAuth(fb); auth.languageCode = 'ar';
const db = getFirestore(fb);
const fns = getFunctions(fb, 'europe-west1');
const call = (name, data) => httpsCallable(fns, name)(data).then(r => r.data);
window.ACC_CALL = call;

const fnErr = e => (e && e.message && !/^internal$|^INTERNAL$/.test(e.message)) ? e.message : 'تعذّر الاتصال بالخادم. حاول لاحقاً.';

const D = window.DARSI; const { el, go, store } = D;
const deviceId = (() => { let d = store.get('device_id', null); if (!d) { d = 'd' + crypto.getRandomValues(new Uint32Array(4)).join(''); store.set('device_id', d); } return d; })();
const MAX_KIDS = 6;
const isAdult = () => !!(ACC.profile && ['parent', 'teacher'].includes(ACC.profile.role));
const kidsOf = () => ACC.profiles.filter(p => p.id !== 'me');
const AVATARS = ['🦁','🐯','🐼','🐨','🦊','🐸','🐵','🦄','🐢','🐬','🦉','🐝'];
const ROLES = { student: ['🧒', 'طالب', 'أدرس دروسي بنفسي'], parent: ['👨‍👩‍👧', 'ولي أمر', 'أتابع حتى 6 من أبنائي'], teacher: ['👩‍🏫', 'معلم', 'أستعمل الدروس مع طلابي، ويمكنني إضافة أبنائي'] };
const GRADES = [['k','التمهيدي'],['1','الأول'],['2','الثاني'],['3','الثالث'],['4','الرابع'],['5','الخامس'],['6','السادس'],['7','السابع'],['8','الثامن'],['9','التاسع'],['s1','الأول الثانوي']];
const gNum = g => /^s/.test(String(g)) ? 10 : (+g || 3);
const gradeName = g => (GRADES.find(x => x[0] === String(g)) || [, ''])[1];

const AXe = (n, p, once) => { try { window.AX && AX.ev(n, p, once); } catch (e) {} };
if (window.AX) AX.tokFn = async () => (auth.currentUser ? auth.currentUser.getIdToken() : null);
const ACC = window.ACC = { user: null, profile: null, profiles: [], pid: store.get('acc_pid', null), ready: false, call };

/* ---------- push notifications (FCM web push) ---------- */
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const osName = () => IOS ? 'ios' : /Android/.test(navigator.userAgent) ? 'android' : 'desktop';
ACC.pushState = async () => {
  if (IOS && !standalone()) return 'ios-install';
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return 'unsupported';
  try { if (!(await isSupported())) return 'unsupported'; } catch (e) { return 'unsupported'; }
  return Notification.permission; };
let MSG = null;
const pushToken = async () => { MSG = MSG || getMessaging(fb); const reg = await navigator.serviceWorker.ready; return getToken(MSG, { serviceWorkerRegistration: reg }); };
ACC.enablePush = async () => {
  const p = await Notification.requestPermission(); if (p !== 'granted') return p;
  const t = await pushToken(); await call('pushReg', { token: t, pid: ACC.kid ? ACC.kid.pid : 'me', os: osName() });
  store.set('push_t', t); store.set('push_at', Date.now()); return 'granted'; };
ACC.disablePush = async () => { const t = store.get('push_t', ''); try { if (t) await call('pushReg', { token: t, off: true }); } catch (e) {} try { MSG = MSG || getMessaging(fb); await deleteToken(MSG); } catch (e) {} store.set('push_t', ''); };
async function pushRefresh() { // مرة يومياً: تحديث رمز الجهاز + آخر ظهور
  try { if (!ACC.user || (ACC.user.isAnonymous && !ACC.kid)) return; if (store.get('push_at', 0) > Date.now() - 20 * 3600e3) return;
    let t = ''; if ((await ACC.pushState()) === 'granted') { try { t = await pushToken(); store.set('push_t', t); } catch (e) {} }
    await call('pushReg', t ? { token: t, pid: ACC.kid ? ACC.kid.pid : 'me', os: osName() } : {}); store.set('push_at', Date.now()); } catch (e) {} }
/* soft prompt on the home page (never the browser prompt on first sight) */
ACC.pushCard = () => {
  if (!ACC.user || (ACC.user.isAnonymous && !ACC.kid)) return null;
  if (store.get('push_later', 0) > Date.now() - 4 * 864e5) return null;
  const w = el('div');
  ACC.pushState().then(st => {
    if (!['default', 'ios-install'].includes(st)) return;
    if (st === 'ios-install' && store.get('push_ios_seen', 0) > Date.now() - 14 * 864e5) return;
    const kidsN = (ACC.profiles || []).filter(p => p.id !== 'me').length;
    const txt = ACC.kid ? 'فعّل الإشعارات ليصلك تذكير بدروسك وتحدياتك اليومية.' : kidsN ? 'فعّل الإشعارات ليصلك تقرير أسبوعي عن ' + (kidsN > 1 ? 'أبنائك' : 'ابنك') + '، وتذكير بالدروس، وكل جديد في المنصة.' : 'فعّل الإشعارات ليصلك كل جديد: دروس جديدة، تذكير يومي، وعروض الاشتراك.';
    const m = el('div');
    const later = el('button', { class: 'btn ghost sm', text: 'لاحقاً', onclick: () => { store.set('push_later', Date.now()); if (st === 'ios-install') store.set('push_ios_seen', Date.now()); w.remove(); } });
    w.append(el('div', { class: 'panel', style: 'display:flex;flex-direction:column;gap:8px;border:2px solid #f59e0b;margin:10px 0' },
      el('b', { text: '🔔 لا تفوّت شيئاً' }), el('span', { class: 'note', text: st === 'ios-install' ? 'على آيفون تصل الإشعارات فقط بعد تثبيت المنصة: اضغط زر المشاركة ⬆️ في Safari، ثم «إضافة إلى الشاشة الرئيسية»، وافتح المنصة من أيقونتها.' : txt }),
      el('div', { class: 'row', style: 'gap:8px' }, st === 'default' ? el('button', { class: 'btn sun sm', text: '🔔 تفعيل الإشعارات', onclick: async e => { e.target.disabled = true;
        try { const r = await ACC.enablePush(); if (r === 'granted') { w.innerHTML = ''; w.append(el('div', { class: 'feedback ok', text: '✓ تم تفعيل الإشعارات.' })); setTimeout(() => w.remove(), 3000); }
          else { fbk(m, 'info', 'لم تُفعَّل. يمكنك تفعيلها لاحقاً من «حسابي».'); store.set('push_later', Date.now()); } } catch (er) { fbk(m, 'bad', 'تعذّر التفعيل على هذا الجهاز.'); } e.target.disabled = false; } }) : null, later), m)); });
  return w; };
/* row in «حسابي» */
function pushRow() {
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '🔔 الإشعارات على هذا الجهاز' })); const m = el('div');
  const draw = st => { [...box.children].slice(1).forEach(x => x.remove());
    const T = { granted: '✅ مفعّلة', denied: '⛔ مرفوضة من إعدادات المتصفح. لتفعيلها: افتح إعدادات الموقع في المتصفح (رمز القفل بجانب العنوان) واسمح بالإشعارات.', default: 'غير مفعّلة', unsupported: 'هذا المتصفح لا يدعم الإشعارات. جرّب Chrome.', 'ios-install': 'على آيفون: أضف المنصة إلى الشاشة الرئيسية (زر المشاركة ⬆️ ← «إضافة إلى الشاشة الرئيسية») ثم افتحها من الأيقونة وفعّل الإشعارات من هنا.' };
    box.append(el('span', { class: 'note', text: T[st] || st }));
    if (st === 'default') box.append(el('button', { class: 'btn sun', text: '🔔 تفعيل الإشعارات', onclick: async () => { try { draw(await ACC.enablePush()); } catch (e) { fbk(m, 'bad', 'تعذّر التفعيل.'); } } }));
    if (st === 'granted') box.append(el('button', { class: 'btn ghost sm', text: 'إيقاف الإشعارات على هذا الجهاز', onclick: async () => { await ACC.disablePush(); fbk(m, 'ok', '✓ أُوقفت.'); } }));
    box.append(m); };
  ACC.pushState().then(draw); return box;
}


/* ---------- Arabic error messages ---------- */
const ERR = {
  'auth/invalid-phone-number': 'رقم الهاتف غير صحيح.',
  'auth/invalid-verification-code': 'الرمز غير صحيح. تأكد منه وحاول مرة أخرى.',
  'auth/code-expired': 'انتهت صلاحية الرمز. اطلب رمزاً جديداً.',
  'auth/too-many-requests': 'محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.',
  'auth/invalid-email': 'البريد الإلكتروني غير صحيح.',
  'auth/invalid-credential': 'الرقم أو البريد أو كلمة المرور غير صحيحة.',
  'auth/wrong-password': 'كلمة المرور غير صحيحة.',
  'auth/user-not-found': 'لا يوجد حساب بهذه البيانات. أنشئ حساباً جديداً.',
  'auth/email-already-in-use': 'هذا البريد مسجّل من قبل. ادخل بكلمة المرور.',
  'auth/weak-password': 'كلمة المرور قصيرة. اكتب 4 أحرف أو أرقام على الأقل.',
  'auth/network-request-failed': 'لا يوجد اتصال بالإنترنت.',
  'auth/popup-closed-by-user': 'أُغلقت نافذة جوجل قبل إتمام الدخول.',
  'auth/unauthorized-domain': 'هذا الموقع غير مسموح له بالدخول بعد (Authorized domains).',
  'auth/operation-not-allowed': 'طريقة الدخول هذه غير مفعّلة بعد.',
  'auth/internal-error': 'تعذّر الاتصال بالخادم لحظياً. حاول مرة أخرى.',
  'auth/web-storage-unsupported': 'هذا المتصفح يمنع حفظ الدخول. افتح الموقع في Chrome أو Safari.',
  'auth/user-disabled': 'هذا الحساب موقوف. تواصل معنا.',
  'auth/password-does-not-meet-requirements': 'كلمة المرور لا تستوفي الشروط. اكتب 4 أحرف أو أرقام على الأقل.',
  'auth/missing-password': 'اكتب كلمة المرور.',
  'auth/admin-restricted-operation': 'طريقة الدخول هذه غير مفعّلة بعد.',
  'auth/quota-exceeded': 'ضغط كبير على الخدمة الآن. حاول بعد دقائق.',
  'auth/timeout': 'انتهت مهلة الاتصال. حاول مرة أخرى.'
};
const errMsg = e => ERR[e && e.code] || ('تعذّر إكمال العملية. حاول مرة أخرى' + (e && e.code ? ' (رمز: ' + String(e.code).replace('auth/', '') + ')' : '') + '.');
const fbk = (box, cls, text) => { box.innerHTML = ''; box.append(el('div', { class: 'feedback ' + cls, text })); };

/* ---------- Libyan phone numbers: 091/092/093/094/095 ---------- */
const PHONE_DOMAIN = '@phone.mujtahid.ly';
const phoneEmail = n => n.slice(1) + PHONE_DOMAIN;               // +218912345678 -> 218912345678@phone.mujtahid.ly
const phoneOf = u => u && u.email && u.email.endsWith(PHONE_DOMAIN) ? '+' + u.email.slice(0, -PHONE_DOMAIN.length) : null;
function libyanPhone(raw) {
  const d = String(raw).replace(/[^\d٠-٩]/g, '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  const m = /^(?:00218|218|0)?(9[1-5]\d{7})$/.exec(d);
  return m ? '+218' + m[1] : null;
}

/* ---------- Firestore paths ---------- */
/* a linked child's device reads/writes the parent's data for that one child */
/* ---------- second parent (e.g. the mother) ---------- */
function coParentBox() {
  const box = el('div', { class: 'panel accbox' }); const msg = el('div');
  if (ACC.co) { box.append(el('b', { text: '👨‍👩‍👧 حساب مرتبط' }), el('span', { class: 'note', text: 'أنت مرتبط بحساب ولي الأمر الأساسي: ترى الأبناء وتقاريرهم وجداولهم وتتحكم فيها، ما عدا إضافة أو حذف ابن.' }),
      el('button', { class: 'btn ghost sm', text: 'إلغاء الارتباط', onclick: async e => { const b = e.currentTarget; if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = 'تأكيد إلغاء الارتباط'; return; }
        try { await call('removeCoParent', {}); await auth.currentUser.getIdToken(true); location.reload(); } catch (x) { fbk(msg, 'bad', fnErr(x)); } } }), msg); return box; }
  box.append(el('b', { text: '👨‍👩‍👧 أضف ولي أمر آخر (الأم أو الأب)' }), el('span', { class: 'note', text: 'يرى الأبناء وتقاريرهم ويتحكم في جداولهم بنفس صلاحياتك، ما عدا إضافة أو حذف ابن. يمكنك إزالته في أي وقت.' }));
  const list = el('div'), out = el('div');
  const load = async () => { list.innerHTML = ''; try { const q = await getDocs(collection(db, 'users', ACC.user.uid, 'coParents'));
    q.forEach(d => list.append(el('div', { class: 'kidrow' }, el('span', { text: '👤' }), el('b', { text: d.data().name || 'ولي أمر' }),
      el('button', { class: 'btn ghost sm', text: 'إزالة', onclick: async e => { e.target.disabled = true; try { await call('removeCoParent', { co: d.id }); load(); } catch (x) { fbk(msg, 'bad', fnErr(x)); e.target.disabled = false; } } })))); } catch (e) {} };
  const gen = el('button', { class: 'btn sun', text: '🔗 أنشئ رمز ربط', onclick: async () => { gen.disabled = true; out.innerHTML = '';
    try { const r = await call('createCoCode', {}); out.append(el('div', { class: 'linkcode', dir: 'ltr', text: r.code.slice(0, 3) + ' ' + r.code.slice(3) }),
      el('span', { class: 'note', text: 'على هاتف ولي الأمر الآخر: يسجّل الدخول بحسابه (رقمه أو بريده)، ثم «حسابي» ← «عندي رمز من ولي الأمر» ويكتب الرقم. صالح 15 دقيقة.' }));
      setTimeout(load, 20000); } catch (x) { fbk(msg, 'bad', fnErr(x)); } gen.disabled = false; } });
  box.append(list, gen, out, msg); load(); return box;
}
function coRedeemBox() {
  const inp = el('input', { type: 'text', inputmode: 'numeric', maxlength: 6, placeholder: '000000', dir: 'ltr', style: 'font-size:1.6rem;text-align:center;letter-spacing:.3em' }); const msg = el('div');
  const btn = el('button', { class: 'btn', text: '🔗 اربط حسابي', onclick: async () => { const code = inp.value.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\D/g, '');
    if (code.length !== 6) { fbk(msg, 'bad', 'الرمز 6 أرقام.'); return; } btn.disabled = true;
    try { const r = await call('redeemCoCode', { code, name: (ACC.profile && ACC.profile.name) || '' }); await auth.currentUser.getIdToken(true); fbk(msg, 'ok', '✓ تم الربط بحساب ' + (r.owner || 'ولي الأمر'));
      setTimeout(() => { location.hash = 'who'; location.reload(); }, 900); } catch (x) { fbk(msg, 'bad', fnErr(x)); btn.disabled = false; } } });
  return el('div', { class: 'panel accbox' }, el('b', { text: '🔑 عندي رمز من ولي الأمر' }), el('span', { class: 'note', text: 'إذا أرسل لك ولي الأمر الآخر رمز ربط، اكتبه هنا لترى الأبناء وتتابعهم.' }), inp, btn, msg);
}
const OW = () => ACC.kid ? ACC.kid.parent : ACC.co ? ACC.co.owner : ACC.user.uid;
const uref = () => doc(db, 'users', ACC.user.uid);
const pcol = () => collection(db, 'users', OW(), 'profiles');
const pref = pid => doc(db, 'users', OW(), 'profiles', pid);
const prog = (pid, lid) => doc(db, 'users', OW(), 'profiles', pid, 'progress', lid);

const TRASH_DAYS = 30, DAY_MS = 864e5;
const normNm = t => String(t || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLowerCase();
async function loadProfiles() { const s = await getDocs(pcol()); const all = s.docs.map(d => ({ id: d.id, ...d.data() })); const now = Date.now();
  ACC.profiles = all.filter(p => !p.delAt); ACC.trash = all.filter(p => p.delAt && p.id !== 'me' && now - p.delAt < TRASH_DAYS * DAY_MS).sort((a, b) => b.delAt - a.delAt); }
const daysLeft = p => Math.max(1, Math.ceil((TRASH_DAYS * DAY_MS - (Date.now() - p.delAt)) / DAY_MS));
async function restoreKid(p) { await updateDoc(pref(p.id), { delAt: deleteField() }); delete p.delAt; ACC.trash = (ACC.trash || []).filter(x => x.id !== p.id); ACC.profiles.push(p); }

/* progress for the active child lives in localStorage under p_<pid>_done_<lesson> (see store in index.html) */
/* توفير القراءات: أول مرة في الجهاز نقرأ كل التقدّم، وبعدها فقط ما تغيّر منذ آخر مزامنة (من جهاز آخر مثلاً) */
async function pullProgress(pid) {
  const sk = 'darsi_psync_' + OW() + '_' + pid; let last = 0; try { last = +localStorage.getItem(sk) || 0; } catch (e) {}
  try { const col = collection(db, 'users', OW(), 'profiles', pid, 'progress'); const t0 = Date.now();
    const s = await getDocs(last ? query(col, where('at', '>', Timestamp.fromMillis(last - 5 * 60000))) : col);
    s.forEach(d => { try { localStorage.setItem('darsi_p_' + pid + '_done_' + d.id, JSON.stringify(d.data().done || [])); } catch (e) {} });
    try { localStorage.setItem(sk, String(t0)); } catch (e) {}
  } catch (e) { console.warn('progress', e); }
}
/* first profile inherits whatever the child did on this device before signing in */
async function migrateLocal(pid) {
  const keys = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^darsi_done_/.test(k)) keys.push(k); }
  for (const k of keys) { const lid = k.slice('darsi_done_'.length); let done = []; try { done = JSON.parse(localStorage.getItem(k)) || []; } catch (e) {}
    if (done.length) { localStorage.setItem('darsi_p_' + pid + '_' + k.slice(6), JSON.stringify(done)); setDoc(prog(pid, lid), { done, at: serverTimestamp() }).catch(() => {}); } }
}
ACC.saveProgress = (lid, done) => { if (!ACC.user || !ACC.pid) return; setDoc(prog(ACC.pid, lid), { done, at: serverTimestamp() }).catch(e => console.warn('save', e)); };

ACC.saveBoard = (day, grade, e) => { if (!ACC.user || !ACC.pid || !grade) return; const p = ACC.profiles.find(x => x.id === ACC.pid); if (!p || p.board === false) return;
  const id = OW() + '_' + ACC.pid; const n = String(p.name || (ACC.profile && ACC.profile.name) || 'طالب').trim().split(/\s+/)[0].slice(0, 20);
  setDoc(doc(db, 'boards', day + '_g' + grade, 'e', id), { n, av: p.avatar || '🙂', pts: Math.min(3000, Math.max(0, Math.round(e.pts))), st: e.st | 0, r: e.r | 0, m: Math.round(e.m || 0), g: String(grade), at: serverTimestamp() }).catch(e2 => console.warn('board', e2)); };
ACC.loadBoard = async (day, grade) => { const q = await getDocs(collection(db, 'boards', day + '_g' + grade, 'e')); return q.docs.map(d => ({ id: d.id, me: d.id === OW() + '_' + ACC.pid, ...d.data() })).sort((a, b) => b.pts - a.pts); };
ACC.saveStats = st => { if (!ACC.user || !ACC.pid) return; const p = ACC.profiles.find(x => x.id === ACC.pid); if (!p) return;
  p.stats = { ...st, at: Date.now() };
  setDoc(pref(ACC.pid), ACC.kid ? { stats: { ...st, at: serverTimestamp() } } : { name: p.name, stats: { ...st, at: serverTimestamp() } }, { merge: true }).catch(e => console.warn('stats', e)); };
/* bring the profile's goal + minutes/days from the cloud into this device (max per day wins) */
function pullStats(pid) {
  const p = ACC.profiles.find(x => x.id === pid); if (!p) return; const k = n => 'darsi_p_' + pid + '_' + n;
  const rd = (n, d) => { try { return JSON.parse(localStorage.getItem(k(n))) ?? d; } catch (e) { return d; } };
  const wr = (n, v) => { try { localStorage.setItem(k(n), JSON.stringify(v)); } catch (e) {} };
  if (p.goal) wr('g_goal', p.goal);
  const m = rd('g_mins', {}), cm = (p.stats && p.stats.mins) || {}; Object.keys(cm).forEach(d => { if ((cm[d] || 0) > (m[d] || 0)) m[d] = cm[d]; }); wr('g_mins', m);
  const days = new Set(rd('g_days', [])); Object.keys(cm).forEach(d => { if (cm[d] >= 1) days.add(d); }); wr('g_days', [...days].sort().slice(-120));
  // سجلات الاختبارات وجدول الضرب: دمج ما في السحابة مع ما في الجهاز (جهاز جديد أو مشترك لا يمسح تاريخ الطالب)
  const mergeArr = (n, cloud, key, max) => { const L = rd(n, []), seen = new Set(L.map(key)); (cloud || []).forEach(x => { if (!seen.has(key(x))) { L.push(x); seen.add(key(x)); } }); L.sort((a, b) => a.t - b.t); wr(n, L.slice(-max)); };
  const cs = p.stats || {}; mergeArr('g_tm', cs.tm, x => x.t + '|' + x.N + '|' + x.lv, 300); mergeArr('g_qz', cs.qz, x => x.t + '|' + x.l, 250);
}
async function setActive(pid) {
  ACC.pid = pid; store.set('acc_pid', pid);
  if (pid && ACC.user) { pullStats(pid); await pullProgress(pid); }
}
const activeProfile = () => ACC.profiles.find(p => p.id === ACC.pid) || null;

/* ---------- header pill ---------- */
ACC.pill = () => {
  if (!ACC.ready) return null;
  if (!ACC.user) return el('button', { class: 'pill dup', onclick: () => go('login'), text: '👤 دخول' });
  const p = activeProfile();
  if (!p || ACC.kid) return el('button', { class: 'pill dup', onclick: () => go('account'), text: '👤 حسابي' });
  return el('button', { class: 'pill', title: 'تبديل الطالب', onclick: () => go(isAdult() ? 'who' : 'account'), text: (p.avatar || '🙂') + ' ' + p.name + (isAdult() ? ' 🔄' : '') });
};

/* ---------- pages ---------- */
const page = (title, sub, back) => { D.root.innerHTML = ''; D.root.append(D.bar(title, sub, back)); const s = el('section', { class: 'stack acc' }); D.root.append(s); return s; };

/* ---------- sign-in / sign-up: one elegant page with three ways (Google, phone, email) ---------- */
const ROLE_HERO = { parent: ['👨‍👩‍👧', 'أنشئ حساب ولي الأمر', 'تابع أبناءك وتقاريرهم وجدولهم الدراسي من مكان واحد.'], student: ['🎒', 'أنشئ حسابك يا بطل', 'احفظ نجومك وتقدّمك وتنافس زملاءك في لوحة الأبطال.'], teacher: ['👩‍🏫', 'أنشئ حساب المعلم', 'راجع الدروس واصنع الاختبارات لطلابك.'] };
function authHero(sub) { const r = ROLE_HERO[store.get('pref_role', '')] || ['✨', 'مرحباً بك في المجتهد', 'سجّل لتحفظ النجوم والتقدّم على أي جهاز.'];
  return el('div', { class: 'au-hero' }, el('div', { class: 'au-logo' }, el('img', { src: 'icons/icon-512.png', alt: 'المجتهد' })), el('h1', { text: sub || r[1] }), el('p', { text: r[2] })); }

/* ---------- المتصفحات الداخلية (فيسبوك، إنستغرام، ماسنجر، تيك توك…) ----------
   Google تمنع تسجيل الدخول بحسابها داخل هذه المتصفحات (خطأ disallowed_useragent)، لذلك نعرض فيها
   التسجيل بالهاتف أو البريد (يعملان داخلها بالكامل)، ونتيح لمن يريد Google فتح الصفحة في المتصفح مع نقل اختياراته. */
function inApp() { const ua = navigator.userAgent || ''; if (window.AX && AX.iab && AX.iab !== 'wv') return AX.iab;
  return /FBAN|FBAV|FB_IAB|FBIOS|FB4A/.test(ua) ? 'fb' : /Instagram/.test(ua) ? 'ig' : /Messenger/.test(ua) ? 'msg' : /TikTok|musical_ly|BytedanceWebview/.test(ua) ? 'tt' : /Snapchat/.test(ua) ? 'snap' : ''; }
ACC.inApp = inApp;
function handoffUrl(route) { // رابط يفتح نفس الصفحة في المتصفح ويحمل الاختيارات (نوع المستخدم، الصفوف، الباقة) والمصدر
  const carry = { ob: store.get('ob', null), r: store.get('pref_role', ''), pp: store.get('pend_pay', null) };
  let q = ''; try { q = btoa(unescape(encodeURIComponent(JSON.stringify(carry)))).replace(/=+$/, ''); } catch (e) {}
  const src = { fb: 'facebook', ig: 'instagram', msg: 'facebook', tt: 'tiktok', snap: 'snapchat' }[inApp()] || 'ref';
  return 'https://mujtahid.ly/?utm_source=' + src + '&utm_medium=iab_handoff' + (q ? '&carry=' + q : '') + '#' + (route || 'login'); }
function iabBox(k) {
  const isAndroid = /Android/i.test(navigator.userAgent), app = { fb: 'فيسبوك', ig: 'إنستغرام', msg: 'ماسنجر', tt: 'تيك توك', snap: 'سناب شات' }[k] || 'التطبيق';
  const u = handoffUrl('login'); const m = el('small', { class: 'note' });
  return el('div', { class: 'iab' }, el('b', { text: 'ℹ️ أنت تتصفح من داخل ' + app }),
    el('span', { text: 'التسجيل بالهاتف أو البريد يعمل هنا مباشرة دون مغادرة ' + app + '. أما تسجيل الدخول بحساب Google فلا تسمح به Google داخل ' + app + '.' }),
    isAndroid ? el('button', { class: 'btn ghost sm', text: '🌐 أريد Google: افتح في Chrome', onclick: () => { AXe('iab_handoff', { iab: k, how: 'intent' }); location.href = 'intent://' + u.replace(/^https:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(u) + ';end'; } })
      : el('span', { text: 'لاستعمال Google: اضغط ⋯ أو ⋮ أعلى الشاشة ثم «فتح في المتصفح» (Safari).' }),
    el('button', { class: 'linkbtn', text: '📋 انسخ الرابط لفتحه في المتصفح', onclick: async () => { AXe('iab_handoff', { iab: k, how: 'copy' }); try { await navigator.clipboard.writeText(u); m.textContent = '✓ نُسخ الرابط. الصقه في المتصفح.'; } catch (e) { m.textContent = u; } } }), m);
}
function renderLogin() {
  if (ACC.user) { go(ACC.profile ? 'account' : 'onboard'); return; }
  const root = D.root; root.innerHTML = ''; const msg = el('div', { class: 'au-msg' });
  AXe('reg_open', { from: D.App.after === 'subscribe' || store.get('pend_pay', null) ? 'pay' : String(store.get('pref_role', '') || '') });
  const gBtn = el('button', { class: 'au-row g', onclick: async () => {
    msg.innerHTML = ''; const pr = new GoogleAuthProvider(); pr.setCustomParameters({ prompt: 'select_account' }); AXe('reg_method', { m: 'google' }); AXe('reg_submit', { m: 'google', mode: 'any' });
    try { await signInWithPopup(auth, pr); }
    catch (e) { AXe('reg_error', { m: 'google', code: String(e.code || 'x').slice(0, 60) }); if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code)) await signInWithRedirect(auth, pr); else fbk(msg, 'bad', errMsg(e)); }
  } }, el('span', { class: 'ri', html: '<svg viewBox="0 0 48 48" width="22" height="22"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>' }), el('span', {}, el('b', { text: 'المتابعة بحساب Google' }), el('small', { text: 'بضغطة واحدة' })), el('span', { class: 'tag', text: 'الأسرع' }));
  const opt = (cls, ic, t, d, to) => el('button', { class: 'au-row ' + cls, onclick: () => { AXe('reg_method', { m: to === 'login-phone' ? 'phone' : 'email' }); go(to); } }, el('span', { class: 'ri', text: ic }), el('span', {}, el('b', { text: t }), el('small', { text: d })), el('span', { class: 'rg', text: '←' }));
  const IAB = inApp();
  if (IAB) AXe('iab_login', { iab: IAB }, true);
  const phoneRow = opt('p', '📱', 'رقم الهاتف', IAB ? 'الأسهل هنا: رقمك الليبي وكلمة مرور، دون رسائل' : 'برقمك الليبي وكلمة مرور', 'login-phone');
  if (IAB) { const rg = phoneRow.querySelector('.rg'); rg && rg.replaceWith(el('span', { class: 'tag', text: 'الأسرع' })); }
  root.append(el('section', { class: 'au' }, el('button', { class: 'au-back', text: '→', 'aria-label': 'رجوع', onclick: () => go(store.get('welcomed', false) ? 'start' : 'home') }),
    authHero(),
    IAB ? el('div', { class: 'au-group' }, phoneRow, opt('e', '✉️', 'البريد الإلكتروني', 'ببريدك وكلمة مرور', 'login-email'))
      : el('div', { class: 'au-group' }, gBtn, opt('e', '✉️', 'البريد الإلكتروني', 'ببريدك وكلمة مرور', 'login-email'), phoneRow), msg,
    IAB ? iabBox(IAB) : null,
    el('button', { class: 'st-link', style: 'color:var(--muted);font-weight:600', text: 'تصفّح الدروس المجانية دون تسجيل', onclick: () => go('home') }),
    el('p', { class: 'note au-legal', style: 'margin:0' }, 'بالمتابعة أنت توافق على ', el('a', { href: '#privacy', text: 'الشروط وسياسة الخصوصية' }), '.'),
    el('div', { class: 'au-or', text: 'للطلاب' }),
    el('button', { class: 'au-kid', onclick: () => go('link') }, el('span', { class: 'ri', text: '🧒' }), el('span', {}, el('b', { text: 'أنا طالب، عندي رمز من ولي أمري' }), el('small', { text: 'أدخل الرمز أو امسح QR' })), el('span', { class: 'rg', style: 'color:var(--muted)', text: '←' }))));
}
function authForm(kind) {
  if (ACC.user) { go(ACC.profile ? 'account' : 'onboard'); return; }
  const root = D.root; root.innerHTML = ''; const msg = el('div'); let mode = 'new';
  const isPhone = kind === 'phone'; const M = isPhone ? 'phone' : 'email';
  const id = isPhone ? el('input', { class: 'au-in', type: 'tel', inputmode: 'numeric', placeholder: '091 234 5678', 'aria-label': 'رقم الهاتف', autocomplete: 'tel', dir: 'ltr' })
    : el('input', { class: 'au-in', type: 'email', placeholder: 'example@gmail.com', 'aria-label': 'البريد الإلكتروني', autocomplete: 'email', dir: 'ltr' });
  const phHint = isPhone ? el('small', { class: 'note', style: 'margin:-4px 2px 4px', text: 'الرقم الليبي 10 أرقام: 091 أو 092 أو 093 أو 094 أو 095 ثم 7 أرقام.' }) : null;
  if (isPhone) { id.maxLength = 14; id.addEventListener('input', () => { // أرقام فقط (تُقبل الأرقام العربية)، ونعرض كم بقي
    const d = id.value.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[^\d]/g, '').replace(/^00218|^218/, '0'); const t = d.slice(0, 10);
    id.value = t.replace(/^(\d{3})(\d{0,3})(\d{0,4}).*$/, (m, a, b, c) => [a, b, c].filter(Boolean).join(' '));
    const ok = /^09[1-5]\d{7}$/.test(t);
    phHint.style.color = ok ? '#1b7f3a' : t.length >= 3 && !/^09[1-5]/.test(t) ? '#c22a43' : '';
    phHint.textContent = ok ? '✓ رقم صحيح' : t.length >= 3 && !/^09[1-5]/.test(t) ? 'يبدأ الرقم بـ 091 أو 092 أو 093 أو 094 أو 095' : t.length ? 'باقي ' + (10 - t.length) + ' أرقام' : 'الرقم الليبي 10 أرقام: 091 أو 092 أو 093 أو 094 أو 095 ثم 7 أرقام.'; }); }
  const pw = el('input', { class: 'au-in', type: 'password', placeholder: 'كلمة المرور (4 أحرف أو أرقام أو أكثر)', 'aria-label': 'كلمة المرور', autocomplete: 'new-password' });
  [id, pw].forEach(x => x.addEventListener('input', () => AXe('reg_input', { m: M, mode }, M + mode), { once: false }));
  const eye = el('button', { class: 'au-eye', type: 'button', text: '👁️', onclick: () => { pw.type = pw.type === 'password' ? 'text' : 'password'; } });
  const tabs = el('div', { class: 'au-tabs' }); const go_ = el('button', { class: 'au-main' }); const extra = el('div');
  const draw = () => { tabs.innerHTML = ''; [['new', 'حساب جديد'], ['in', 'لدي حساب']].forEach(([k, t]) => tabs.append(el('button', { class: k === mode ? 'on' : '', text: t, onclick: () => { mode = k; msg.innerHTML = ''; draw(); } })));
    go_.textContent = mode === 'new' ? 'إنشاء الحساب ←' : 'دخول ←'; pw.autocomplete = mode === 'new' ? 'new-password' : 'current-password';
    extra.innerHTML = ''; if (mode === 'in') extra.append(el('button', { class: 'linkbtn', text: 'نسيت كلمة المرور؟', onclick: async () => {
      if (isPhone) { fbk(msg, 'info', 'تواصل معنا لإعادة تعيين كلمة المرور، أو سجّل الدخول ببريدك أو بحساب Google.'); return; }
      if (!id.value.trim()) { fbk(msg, 'info', 'اكتب بريدك أولاً ثم اضغط «نسيت كلمة المرور».'); return; }
      try { await sendPasswordResetEmail(auth, id.value.trim()); fbk(msg, 'ok', 'أرسلنا رابط تغيير كلمة المرور إلى بريدك.'); } catch (e) { fbk(msg, 'bad', errMsg(e)); } } })); };
  go_.onclick = async () => { msg.innerHTML = ''; const create = mode === 'new'; AXe('reg_submit', { m: M, mode });
    if (!isPhone && !/^\S+@\S+\.\S+$/.test(id.value.trim())) AXe('reg_error', { m: M, mode, code: 'bad_email' });
    if ((pw.value || '').length < 4) { AXe('reg_error', { m: M, mode, code: 'short_password' }); fbk(msg, 'bad', 'كلمة المرور 4 أحرف أو أرقام على الأقل.'); return; }
    const PW = pwFix(pw.value);
    let login = id.value.trim();
    if (isPhone) { const n = libyanPhone(login); if (!n) { AXe('reg_error', { m: M, mode, code: 'bad_phone' }); fbk(msg, 'bad', 'اكتب رقماً ليبياً من 10 أرقام يبدأ بـ 091 أو 092 أو 093 أو 094 أو 095، مثل 0912345678.'); return; } login = phoneEmail(n); }
    go_.disabled = true; go_.classList.add('busy');
    try { create ? await createUserWithEmailAndPassword(auth, login, PW) : await signInWithEmailAndPassword(auth, login, PW); }
    catch (e0) { let e = e0;
      // الحساب أُنشئ رغم الخطأ (انقطاع لحظة الرد): نكمل مباشرة
      if (auth.currentUser && !auth.currentUser.isAnonymous) { AXe('reg_error', { m: M, mode, code: 'recovered:' + String(e0.code || 'x').slice(0, 40) }); go_.disabled = false; go_.classList.remove('busy'); return; }
      // «مسجّل من قبل» عند إنشاء حساب: نجرّب الدخول بنفس كلمة المرور تلقائياً
      if (create && e0.code === 'auth/email-already-in-use') { try { await signInWithEmailAndPassword(auth, login, PW); AXe('reg_auth', { m: M, via: 'existing' }); go_.disabled = false; go_.classList.remove('busy'); return; } catch (e1) { e = e0; } }
      // خطأ شبكة لحظي: محاولة ثانية واحدة
      if (['auth/network-request-failed', 'auth/internal-error'].includes(e0.code)) { try { await new Promise(r => setTimeout(r, 1200)); create ? await createUserWithEmailAndPassword(auth, login, PW) : await signInWithEmailAndPassword(auth, login, PW); go_.disabled = false; go_.classList.remove('busy'); return; } catch (e2) { e = e2; if (auth.currentUser && !auth.currentUser.isAnonymous) { go_.disabled = false; go_.classList.remove('busy'); return; } } } AXe('reg_error', { m: M, mode, code: String(e.code || 'x').slice(0, 60) }); fbk(msg, 'bad', e.code === 'auth/email-already-in-use' ? (isPhone ? 'هذا الرقم مسجّل من قبل. اختر «لدي حساب».' : 'هذا البريد مسجّل من قبل. اختر «لدي حساب».') : e.code === 'auth/invalid-credential' ? (isPhone ? 'الرقم أو كلمة المرور غير صحيحة.' : 'البريد أو كلمة المرور غير صحيحة.') : errMsg(e)); }
    go_.disabled = false; go_.classList.remove('busy'); };
  draw();
  root.append(el('section', { class: 'au' }, el('button', { class: 'au-back', text: '→', 'aria-label': 'رجوع', onclick: () => go('login') }),
    authHero(isPhone ? 'التسجيل برقم الهاتف' : 'التسجيل بالبريد الإلكتروني'),
    el('div', { class: 'au-card' }, tabs, el('label', { class: 'au-lab', text: isPhone ? 'رقم الهاتف' : 'البريد الإلكتروني' }), id, phHint,
      el('label', { class: 'au-lab', text: 'كلمة المرور' }), el('div', { class: 'au-pw' }, pw, eye), go_, extra, msg,
      isPhone ? el('p', { class: 'note', text: 'لن نرسل لك رسالة الآن. نؤكد رقمك برسالة قصيرة واحدة فقط عند الاشتراك.' }) : null)));
  setTimeout(() => id.focus(), 50);
}

/* اسم افتراضي إذا ترك المستخدم خانة الاسم فارغة (يمكنه تغييره لاحقاً من حسابه) */
function defName(role) { const u = ACC.user || {}; const dn = String(u.displayName || '').trim(); if (dn.length >= 2) return dn.slice(0, 40);
  return ({ parent: 'ولي أمر', student: 'طالب المجتهد', teacher: 'معلم' })[role] || 'مستخدم المجتهد'; }
/* كلمة مرور قصيرة (4 أو 5 أحرف) مسموحة: Firebase يشترط 6، فنكمّلها بلاحقة ثابتة. كلمات 6+ تبقى كما هي (الحسابات القديمة لا تتأثر) */
const pwFix = p => (p.length >= 6 ? p : p + '#mj26');
/* حفظ ملف حساب جديد: من المتصفح، ثم من الخادم إذا رفضته القواعد (وثيقة ناقصة قديمة مثلاً) */
async function saveNewProfile(data) {
  try { await setDoc(uref(), data); return; }
  catch (e) { if (!/permission/.test(e.code || '')) throw e;
    AXe('reg_error', { m: 'profile', code: 'rules_fallback' });
    await call('initMe', { name: data.name, role: data.role, phone: data.phone || null, email: data.email || null, ob: data.ob || null }); }
}
const obData = () => { const o = store.get('ob', null) || {}; if (!o.role) return null;
  return { from: String(o.role).slice(0, 10), n: Math.min(12, o.n | 0), kids: (o.kids || []).filter(Boolean).map(String).slice(0, 12), tg: (o.tg || []).map(String).slice(0, 12), alsoParent: !!o.alsoParent }; };
function renderOnboard() {
  if (!ACC.user) { go('login'); return; }
  if (ACC.profile) { go('account'); return; }
  if (store.get('pend_pay', null)) { go('subscribe'); return; }
  const s = page('مرحباً بك في المجتهد', 'خطوة واحدة ونبدأ', null);
  const msg = el('div'); AXe('onboard_open', {}, true);
  const OBX = store.get('ob', null) || {};
  let role = ['parent', 'student', 'teacher'].includes(store.get('pref_role', '')) ? store.get('pref_role', '') : null, grade = OBX.role === 'student' && OBX.grade ? String(OBX.grade) : null, avatar = AVATARS[0];
  const name = el('input', { class: 'tinput', placeholder: 'الاسم', 'aria-label': 'الاسم', value: ACC.user.displayName || '' });
  const roles = el('div', { class: 'plans' }), kidBox = el('div', { class: 'stack', hidden: true });
  const draw = () => { roles.innerHTML = ''; Object.entries(ROLES).forEach(([k, [ic, t, d]]) => roles.append(el('button', { class: 'plan', 'aria-pressed': String(role === k), onclick: () => { role = k; draw(); } }, el('b', { text: ic + ' ' + t }), el('span', { class: 'note', text: d }))));
    kidBox.hidden = role !== 'student'; };
  const gsel = el('div', { class: 'gpick' }); const drawG = () => { gsel.innerHTML = ''; GRADES.forEach(([g, n]) => gsel.append(el('button', { class: 'btn ghost sm' + (grade === g ? ' on' : ''), text: n, onclick: () => { grade = g; drawG(); } }))); }; drawG();
  const av = el('div', { class: 'avpick' }); const drawA = () => { av.innerHTML = ''; AVATARS.forEach(a => av.append(el('button', { class: 'av' + (a === avatar ? ' on' : ''), text: a, onclick: () => { avatar = a; drawA(); } }))); }; drawA();
  kidBox.append(el('b', { text: 'صفك الدراسي' }), gsel, el('b', { text: 'اختر صورتك' }), av);
  draw();
  const save = el('button', { class: 'btn sun paybig', text: 'ابدأ', onclick: async () => {
    let nm = name.value.trim();
    if (nm.length < 2) { AXe('reg_error', { m: 'onboard', code: 'no_name_default' }); nm = defName(role); }
    if (!role) { AXe('reg_error', { m: 'onboard', code: 'no_role' }); fbk(msg, 'bad', 'اختر: طالب أو ولي أمر أو معلم.'); return; }
    if (role === 'student' && !grade) { AXe('reg_error', { m: 'onboard', code: 'no_grade' }); fbk(msg, 'bad', 'اختر صفك الدراسي.'); return; }
    save.disabled = true;
    try {
      const u = ACC.user;
      const data = { name: nm, role, phone: phoneOf(u) || u.phoneNumber || null, email: phoneOf(u) ? null : (u.email || null), createdAt: serverTimestamp() };
      // اختيارات رحلة البداية (عدد الأبناء وصفوفهم، صفوف المعلم) تُربط بالحساب لتسهيل إضافة الأبناء لاحقاً
      { const ob = obData(); if (ob) data.ob = ob; }
      await saveNewProfile(data);
      try { await updateProfile(u, { displayName: nm }); } catch (e) {}
      ACC.profile = data; AXe('signup_done', { role, g: grade || '' }); window.AX && AX.flush();
      await claimRef();
      if (role === 'parent') { ACC.profiles = []; go('guide'); return; }
      await setDoc(pref('me'), { name: nm, grade: grade || null, avatar: role === 'teacher' ? '👩‍🏫' : avatar, createdAt: serverTimestamp() });
      await loadProfiles(); await migrateLocal('me'); await setActive('me');
      D.cheer && D.cheer('win'); go(grade ? 'g' + grade : 'home');
    } catch (e) { save.disabled = false; AXe('reg_error', { m: 'onboard', code: String(e.code || 'save').slice(0, 60) }); fbk(msg, 'bad', errMsg(e)); console.error(e); }
  } });
  s.append(el('div', { class: 'panel accbox' }, el('b', { text: 'ما اسمك؟' }), name), el('b', { text: 'من أنت؟' }), roles, kidBox, msg, save);
}

/* ---------- parent: manage children ---------- */
const GC = { 1: ['#ff7a7a', '#e8384f'], 2: ['#ffb44d', '#f47a12'], 3: ['#5fd47a', '#24a148'], 4: ['#32cbd9', '#0e9fb3'], 5: ['#5ab0ff', '#1f72e0'], 6: ['#a07bff', '#6c43ea'], 7: ['#6a86ff', '#3a56dd'], 8: ['#e07af5', '#ad3fcb'], 9: ['#ff6f9e', '#d92f6b'] };
const gcVars = n => { const c = GC[+n] || ['#8aa0ff', '#5b6cf0']; return '--a:' + c[0] + ';--b:' + c[1] + ';--d:' + c[1]; };
/* coloured kid strip at the top of parent sub-pages */
function kidStrip(p, title, sub) {
  const gn = gNum(p.grade), im = 'img/ui/' + (gn <= 3 ? 'k2' : gn <= 6 ? 'k4' : 'k6') + '.webp';
  return el('div', { class: 'kx-ks', style: gcVars(gn) }, el('span', { class: 'av', text: p.avatar || '🙂' }),
    el('span', { class: 'tx' }, el('b', { text: title }), el('small', { text: sub })), el('img', { src: im, alt: '' }));
}
function renderKids() {
  if (!ACC.user || !ACC.profile) { go('login'); return; }
  const s = page('أبنائي', 'حتى ' + MAX_KIDS + ' أبناء في حساب واحد', 'who');
  if (ACC.co) { s.append(el('div', { class: 'feedback info', text: 'أنت مرتبط بحساب ولي الأمر الأساسي. إضافة الأبناء أو حذفهم تتم من حسابه.' }), el('div', { class: 'stack' }, ...kidsOf().map(p => el('div', { class: 'kidrow' }, el('span', { class: 'kav', text: p.avatar || '🙂' }), el('b', { text: p.name + ' — الصف ' + gradeName(p.grade) })))), el('button', { class: 'btn sun', text: 'تم ←', onclick: () => go('who') })); return; }
  const list = el('div', { class: 'stack' }), msg = el('div');
  const draw = () => { list.innerHTML = '';
    if (!kidsOf().length) list.append(el('p', { class: 'note', text: 'لم تضف أحداً بعد. أضف ابنك الأول.' }));
    kidsOf().forEach(p => list.append(el('div', { class: 'kx-krow', style: gcVars(p.grade) }, el('span', { class: 'kav', text: p.avatar || '🙂' }), el('span', { class: 'tx' }, el('b', { text: p.name }), el('small', { text: 'الصف ' + gradeName(p.grade) + (/^s/.test(String(p.grade)) ? '' : ' أساسي') })),
      el('button', { class: 'del', text: '🗑', 'aria-label': 'حذف ' + p.name, onclick: () => askDel(p) })))); drawTrash(); };
  const askDel = p => { const ov = el('div', { style: 'position:fixed;inset:0;background:#0009;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px' });
    const inp = el('input', { class: 'tinput', placeholder: 'اكتب الاسم: ' + p.name, 'aria-label': 'اكتب اسم الابن للتأكيد' });
    const go1 = el('button', { class: 'btn', text: 'نقل إلى المحذوفات', disabled: true, style: 'background:#d33' });
    const em = el('div'); const close = () => ov.remove();
    inp.oninput = () => { go1.disabled = normNm(inp.value) !== normNm(p.name); };
    go1.onclick = async () => { go1.disabled = true; try { await updateDoc(pref(p.id), { delAt: Date.now() }); p.delAt = Date.now(); ACC.profiles = ACC.profiles.filter(x => x.id !== p.id); ACC.trash = [p, ...(ACC.trash || [])]; if (ACC.pid === p.id) await setActive(null); AXe('kid_del', {}); close(); draw(); fbk(msg, 'ok', 'نُقل «' + p.name + '» إلى المحذوفات. يمكنك استرجاعه خلال ' + TRASH_DAYS + ' يوماً.'); } catch (x) { fbk(em, 'bad', errMsg(x)); go1.disabled = false; } };
    ov.append(el('div', { class: 'panel', style: 'max-width:380px;width:100%;display:grid;gap:10px' }, el('b', { text: '⚠️ حذف ' + p.name + '؟' }), el('p', { class: 'note', text: 'سيختفي «' + p.name + '» (الصف ' + gradeName(p.grade) + ') من حسابك، ويبقى تقدمه محفوظاً ' + TRASH_DAYS + ' يوماً يمكنك خلالها استرجاعه. بعدها يُحذف نهائياً.' }), el('p', { class: 'note', text: 'للتأكيد اكتب اسمه كما هو:' }), inp, em, go1, el('button', { class: 'btn ghost', text: 'إلغاء', onclick: close }))); document.body.append(ov); inp.focus(); };
  const trashBox = el('div');
  const drawTrash = () => { trashBox.innerHTML = ''; const T = ACC.trash || []; if (!T.length) return;
    trashBox.append(el('div', { class: 'panel accbox' }, el('b', { text: '🗑 المحذوفون (تُحفظ ' + TRASH_DAYS + ' يوماً)' }), ...T.map(p => el('div', { class: 'kx-krow', style: gcVars(p.grade) }, el('span', { class: 'kav', text: p.avatar || '🙂' }), el('span', { class: 'tx' }, el('b', { text: p.name }), el('small', { text: 'الصف ' + gradeName(p.grade) + ' — يُحذف نهائياً بعد ' + daysLeft(p) + ' يوم' })),
      el('button', { class: 'btn sm', text: '↩ استرجاع', onclick: async e => { if (kidsOf().length >= MAX_KIDS) { fbk(msg, 'bad', 'وصلت إلى الحد الأقصى: ' + MAX_KIDS + ' أبناء. احذف أحدهم أولاً.'); return; } e.currentTarget.disabled = true; try { await restoreKid(p); AXe('kid_restore', {}); draw(); fbk(msg, 'ok', 'تم استرجاع ' + p.name + ' مع تقدمه.'); } catch (x) { fbk(msg, 'bad', errMsg(x)); } } }))))); };
  draw();
  const pendG = () => { const ob = (ACC.profile && ACC.profile.ob) || store.get('ob', null) || {}; const want = (ob.kids || []).filter(Boolean).map(String); const have = kidsOf().map(p => String(p.grade));
    have.forEach(g => { const i = want.indexOf(g); if (i >= 0) want.splice(i, 1); }); return want; };
  let grade = pendG()[0] || null, avatar = AVATARS[1];
  const pendBox = el('div');
  const drawPend = () => { pendBox.innerHTML = ''; const P = pendG(); if (!P.length) return;
    pendBox.append(el('div', { class: 'feedback info', text: '📝 من اختياراتك قبل التسجيل: ' + (P.length === 1 ? 'بقي ابن في الصف ' + gradeName(P[0]) : (P.length === 2 ? 'بقي ابنان' : 'بقي ' + P.length + ' أبناء') + ' في الصفوف: ' + P.map(gradeName).join('، ')) + '. اكتب الاسم فقط، الصف محدد مسبقاً.' })); };
  drawPend();
  const name = el('input', { class: 'tinput', placeholder: 'اسم الابن أو الابنة', 'aria-label': 'اسم الابن' });
  const gsel = el('div', { class: 'gpick' }); const drawG = () => { gsel.innerHTML = ''; GRADES.forEach(([g, n]) => gsel.append(el('button', { class: 'btn ghost sm' + (grade === g ? ' on' : ''), text: n, onclick: () => { grade = g; drawG(); } }))); }; drawG();
  const av = el('div', { class: 'avpick' }); const drawA = () => { av.innerHTML = ''; AVATARS.forEach(a => av.append(el('button', { class: 'av' + (a === avatar ? ' on' : ''), text: a, onclick: () => { avatar = a; drawA(); } }))); }; drawA();
  const add = el('button', { class: 'btn', text: '＋ أضف', onclick: async () => {
    if (kidsOf().length >= MAX_KIDS) { fbk(msg, 'bad', 'وصلت إلى الحد الأقصى: ' + MAX_KIDS + ' أبناء.'); return; }
    const nm = name.value.trim(); if (nm.length < 2) { fbk(msg, 'bad', 'اكتب الاسم.'); return; } if (!grade) { fbk(msg, 'bad', 'اختر الصف.'); return; }
    const hit = (ACC.trash || []).find(t => normNm(t.name) === normNm(nm) && String(t.grade) === String(grade));
    if (hit && !add.dataset.skip) { fbk(msg, 'info', ''); msg.innerHTML = ''; msg.append(el('div', { class: 'feedback info' }, el('p', { text: 'وجدنا «' + hit.name + '» محذوفاً من نفس الصف ومعه تقدمه. هل تريد استرجاعه؟' }), el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' },
      el('button', { class: 'btn sm', text: '↩ استرجاعه بتقدمه', onclick: async () => { try { await restoreKid(hit); name.value = ''; grade = pendG()[0] || null; drawG(); draw(); drawPend(); fbk(msg, 'ok', 'تم استرجاع ' + hit.name + ' مع تقدمه.'); } catch (x) { fbk(msg, 'bad', errMsg(x)); } } }),
      el('button', { class: 'btn ghost sm', text: 'إضافة كجديد من الصفر', onclick: () => { add.dataset.skip = '1'; add.click(); } })))); return; }
    delete add.dataset.skip; add.disabled = true;
    try { const id = 'k' + Date.now().toString(36); const first = !kidsOf().length && ACC.profile.role === 'parent';
      await setDoc(pref(id), { name: nm, grade, avatar, createdAt: serverTimestamp() });
      ACC.profiles.push({ id, name: nm, grade, avatar }); AXe('kid_add', { g: grade, n: kidsOf().length }); if (first) { await migrateLocal(id); }
      name.value = ''; grade = pendG()[0] || null; drawG(); draw(); drawPend(); fbk(msg, 'ok', 'تمت إضافة ' + nm + '.');
    } catch (e) { fbk(msg, 'bad', errMsg(e)); }
    add.disabled = false; } });
  const addBox = el('div', { class: 'panel accbox kx-addk' }, el('b', { text: '➕ أضف ابناً أو ابنة' }), name, el('span', { class: 'note', text: 'الصف' }), gsel, el('span', { class: 'note', text: 'الصورة' }), av, add);
  s.append(list, pendBox, kidsOf().length ? null : D.tip && D.tip('addkid', '👇 اكتب اسم ابنك واختر صفه ثم اضغط «أضف»', add), addBox, msg, trashBox,
    el('button', { class: 'btn sun', style: 'width:100%;margin-top:12px', text: 'تم، ابدأ الدراسة ←', onclick: () => go('who') }));
}

/* ---------- parent: who is studying now? ---------- */
function renderWho() {
  if (!ACC.user || !ACC.profile) { go('login'); return; }
  if (!isAdult()) { go('account'); return; }
  const s = page('من يدرس الآن؟', ACC.profile.name, 'home');
  { const tp = trialPick(); if (tp && tp.tagName !== 'DIV' || (tp && !tp.classList.contains('feedback'))) s.append(tp); }
  { const pc = ACC.pushCard(); if (pc) s.append(pc); }
  s.append(el('div', { class: 'row', style: 'gap:8px;flex-wrap:wrap;margin-bottom:6px' }, el('button', { class: 'btn ghost sm', text: '🧮 اختبر مستواهم في الرياضيات', onclick: () => go('test-math') }), el('button', { class: 'btn ghost sm', text: '🔤 اختبر مستواهم في الإنجليزي', onclick: () => go('test-en') }),
    (ACC.access && ACC.access.ref && ACC.access.ref.on === false) ? null : el('button', { class: 'btn ghost sm', text: '🎁 ادعُ عائلة واحصل على أيام مجانية', onclick: () => go('account') })));
  if (ACC.isAdmin) s.append(el('div', { class: 'row', style: 'gap:8px;flex-wrap:wrap;margin-bottom:8px' }, !ACC.can('browse') ? null : el('button', { class: 'btn sun', text: ACC.adminBrowse ? '👁️ وضع المدير مفعّل ← الرئيسية' : '👁️ تصفّح المنصة كمدير (كل الدروس)', onclick: async () => { ACC.adminBrowse = true; store.set('admin_browse', true); await setActive(null); go('home'); } }), el('button', { class: 'btn ghost', text: '🛠️ لوحة الإدارة', onclick: () => go('admin') })));
  const g = el('div', { class: 'kx-who' });
  const U = n => 'img/ui/' + n + '.webp'; const PAIRK = gr => (+gr <= 3 ? ['k1', 'k2'] : +gr <= 6 ? ['k3', 'k4'] : ['k5', 'k6']);

  const me = ACC.profiles.find(p => p.id === 'me');
  if (me) g.append(el('div', { class: 'kx-wc' + (ACC.pid === 'me' ? ' on' : ''), style: '--a:#94a3b8;--b:#475569' },
    el('button', { class: 'top', onclick: async () => { await setActive('me'); go('home'); } }, el('span', { class: 'kav', text: me.avatar || '👩‍🏫' }), el('span', { class: 'nm' }, el('b', { text: 'أنا' }), el('small', { text: 'المعلم' })), el('span', { class: 'go', text: 'ادخل ←' }))));
  kidsOf().forEach((p, idx) => { const st = p.stats || {}; const lv = D.GAME.level(st.stars || 0); const c = GC[+p.grade] || ['#8aa0ff', '#5b6cf0'];
    const ctrlOn = p.ctrl && ((p.ctrl.subjects || []).length || Object.values(p.ctrl.lessons || {}).some(a => a.length));
    g.append(el('div', { class: 'kx-wc' + (p.id === ACC.pid ? ' on' : ''), style: '--a:' + c[0] + ';--b:' + c[1] },
      el('button', { class: 'top', onclick: async () => { await setActive(p.id); go('g' + p.grade); } },
        el('img', { class: 'ch', src: U(PAIRK(p.grade)[idx % 2]), alt: '' }),
        el('span', { class: 'kav', text: p.avatar || '🙂' }),
        el('span', { class: 'nm' }, el('b', { text: p.name }), el('small', { text: 'الصف ' + gradeName(p.grade) }),
          el('span', { class: 'st' }, el('i', { text: lv.icon + ' ' + lv.name }), el('i', { text: '⭐ ' + (st.stars || 0) }), el('i', { text: '🔥 ' + liveStreak(st) }))),
        el('span', { class: 'go', text: 'ابدأ الدراسة ←' })),
      el('div', { class: 'acts' },
        el('button', { onclick: () => go('kid-' + p.id) }, el('span', { text: '📊' }), 'التقرير'),
        el('button', { onclick: () => go('linkkid-' + p.id) }, el('span', { text: '📱' }), 'ربط موبايله'),
        el('button', { onclick: () => go('tt-' + p.id) }, el('span', { text: '📅' }), 'الجدول' + (p.tt && p.tt.on ? ' ✓' : '')),
        el('button', { onclick: () => go('ctrl-' + p.id) }, el('span', { text: '🎛️' }), 'التحكم' + (ctrlOn ? ' ✓' : ''))))); });
  if (kidsOf().length) { const fm = localStorage.getItem('mj_fam_dev');
    s.append(el('div', { class: 'kx-devcard' }, el('div', { class: 'h' }, el('span', { text: '📱' }), el('span', {}, el('b', { text: 'على أي هاتف يدرس أبناؤك؟' }), el('small', { text: fm ? 'هاتفك مُعدّ كهاتف للأسرة. يمكنك تشغيل «وضع الأبناء» أو تعديل الأوقات.' : 'هاتف لكل ابن، أو هاتف مشترك بينهم، أو هاتفك أنت بأوقات لكل ابن وقفل لصفحتك.' }))),
      el('div', { class: 'b' }, el('button', { onclick: () => go(fm ? 'devices' : 'devices-fam') }, '🏠', el('b', { text: 'هاتفي أنا' })), el('button', { onclick: () => go('devices-shared') }, '👥', el('b', { text: 'هاتف مشترك' })), el('button', { onclick: () => go('devices-own') }, '📱', el('b', { text: 'هاتف لكل ابن' }))),
      el('button', { class: 'linkbtn', text: 'كل الأجهزة والأوقات ←', onclick: () => go('devices') }))); }
  if (!ACC.co && kidsOf().length < MAX_KIDS) g.append(el('button', { class: 'kx-wadd', onclick: () => go('kids') }, el('span', { text: '＋' }), el('b', { text: 'أضف ابناً' }), el('small', { text: 'حتى ' + MAX_KIDS + ' أبناء في حساب واحد' })));
  s.append(g, el('div', { class: 'row', style: 'gap:8px;justify-content:center' }, el('button', { class: 'btn ghost', text: '✏️ إدارة الأبناء', onclick: () => go('kids') }), el('button', { class: 'btn ghost', text: '📱 أجهزتي', onclick: () => go('devices') }), el('button', { class: 'btn ghost', text: '🧭 الدليل', onclick: () => go('guide') }), el('button', { class: 'btn ghost', text: '⚙️ حسابي', onclick: () => go('account') })));
}

const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d); };
/* a streak only counts if the child studied today or yesterday */
const liveStreak = st => (st && st.streak && (st.lastDay === daysAgo(0) || st.lastDay === daysAgo(1))) ? st.streak : 0;
const DAYN = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

/* ---------- child's device: enter the 6-digit code (or open the QR link) ---------- */
function renderLink(pre) {
  if (ACC.kid && !pre) { go('account'); return; }
  const s = page('ربط جهاز الطالب', 'رمز من 6 أرقام من ولي أمرك', 'home');
  if (ACC.kid) s.append(el('div', { class: 'feedback info', text: '👥 هذا الجهاز مرتبط بالفعل. الرمز الجديد يضيف ابناً آخر إلى نفس الجهاز (جهاز مشترك) دون حذف الابن الحالي.' }));
  if (ACC.user && !ACC.user.isAnonymous) { s.append(el('div', { class: 'feedback info', text: 'هذا الجهاز مسجّل بحساب آخر. اخرج منه أولاً ثم أدخل الرمز.' }),
    el('button', { class: 'btn ghost', text: 'تسجيل الخروج', onclick: async () => { await signOut(auth); renderLink(pre); } })); return; }
  const inp = el('input', { type: 'text', inputmode: 'numeric', maxlength: 6, placeholder: '000000', value: pre || '', dir: 'ltr', style: 'font-size:2rem;text-align:center;letter-spacing:.4em', 'aria-label': 'الرمز' });
  const msg = el('div');
  const btn = el('button', { class: 'btn sun', text: '🔗 اربط هذا الجهاز', onclick: async () => {
    const code = inp.value.replace(/[^\d٠-٩]/g, '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
    if (code.length !== 6) { fbk(msg, 'bad', 'الرمز 6 أرقام.'); return; }
    btn.disabled = true; fbk(msg, 'info', 'جارٍ الربط…');
    try { ACC.linking = true;
      if (!auth.currentUser) await signInAnonymously(auth); sessionStorage.removeItem('dg_pick');
      const r = await call('redeemLinkCode', { code, device: (u => /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' + ((/;\s*([^;)]+)\s+Build/.exec(u) || [])[1] ? ' — ' + /;\s*([^;)]+)\s+Build/.exec(u)[1] : '') : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : 'جهاز')(navigator.userAgent) });
      await auth.currentUser.getIdToken(true);
      fbk(msg, 'ok', '✓ تم! أهلاً ' + r.name); D.cheer && D.cheer('win');
      setTimeout(() => { location.hash = 'home'; location.reload(); }, 900);
    } catch (e) { ACC.linking = false; btn.disabled = false; fbk(msg, 'bad', e.code === 'auth/admin-restricted-operation' || e.code === 'auth/operation-not-allowed' ? 'خدمة الربط غير مفعّلة بعد.' : String(e.code || '').startsWith('auth/') ? errMsg(e) : fnErr(e));
      if (auth.currentUser && auth.currentUser.isAnonymous) { const u = auth.currentUser; const t = await u.getIdTokenResult().catch(() => null); if (!(t && t.claims.kidOf)) await signOut(auth).catch(() => {}); } }
  } });
  const cam = el('div');
  const scanB = el('button', { class: 'btn', text: '📷 امسح رمز QR من موبايل ولي أمرك', onclick: () => scanQR(cam, code => { inp.value = code; btn.click(); }, m => fbk(msg, 'bad', m)) });
  s.append(el('div', { class: 'panel accbox' }, el('span', { class: 'note', text: 'اطلب من ولي أمرك أن يفتح: من يدرس الآن؟ ← «📱 ربط موبايله» ← «اربط جهاز»، ثم امسح رمز QR أو اكتب الأرقام.' }),
    scanB, cam, el('span', { class: 'note', style: 'text-align:center', text: '— أو اكتب الأرقام —' }), inp, btn, msg));
  if (pre && pre.length === 6) btn.click();
}
async function kidDevicesBox(p) {
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '📱 أجهزة ' + p.name }),
    el('span', { class: 'note', text: 'اربط موبايل ابنك بملفه: يدخل مباشرة بدون رقم ولا كلمة سر، ولا يرى حسابك أو الدفع أو ملفات إخوته. هاتف مشترك بين أكثر من ابن أو هاتفك أنت؟ ' }, el('a', { href: '#devices', text: '📱 أجهزتي المرتبطة' })));
  const list = el('div'), out = el('div'), msg = el('div');
  const load = async () => { list.innerHTML = '';
    try { const [q1, q2] = await Promise.all([getDocs(query(collection(db, 'users', OW(), 'kidDevices'), where('pid', '==', p.id))), getDocs(query(collection(db, 'users', OW(), 'kidDevices'), where('pids', 'array-contains', p.id))).catch(() => ({ docs: [] }))]);
      const q = [...new Map([...q1.docs, ...q2.docs].map(d => [d.id, d])).values()];
      if (!q.length) list.append(el('span', { class: 'note', text: 'لا يوجد جهاز مربوط بعد.' }));
      q.forEach(d => { const x = d.data(); const sh = (x.pids || []).length > 1; list.append(el('div', { class: 'kidrow' }, el('span', { text: sh ? '👥' : '📱' }), el('span', {}, el('b', { text: (x.dname || x.device || 'جهاز') + (sh ? ' (مشترك)' : '') }), el('span', { class: 'note', text: x.at && x.at.toMillis ? ' — رُبط في ' + fmtDate(x.at.toMillis()) : '' })),
        el('button', { class: 'btn ghost sm', text: 'إلغاء الربط', onclick: async e => { e.target.disabled = true; try { await call('unlinkKidDevice', { kid: d.id }); load(); } catch (x) { fbk(msg, 'bad', fnErr(x)); e.target.disabled = false; } } }))); });
    } catch (e) { list.append(el('span', { class: 'note', text: 'تعذّر تحميل الأجهزة.' })); } };
  const gen = el('button', { class: 'btn sun', text: '🔗 اربط جهاز ' + p.name, onclick: async () => {
    gen.disabled = true; out.innerHTML = ''; msg.innerHTML = '';
    try { const r = await call('createLinkCode', { pid: p.id }); const url = location.origin + location.pathname + '#link-' + r.code;
      const qr = el('div', { class: 'qrbox' });
      const left = el('span', { class: 'note' });
      out.append(el('div', { class: 'linkcode', dir: 'ltr', text: r.code.slice(0, 3) + ' ' + r.code.slice(3) }), qr, left,
        el('span', { class: 'note', text: 'على موبايل ' + p.name + ': امسح الرمز بالكاميرا، أو افتح المنصة واضغط «دخول» ← «أنا طالب، عندي رمز» واكتب الأرقام.' }));
      const t = setInterval(() => { const m = Math.max(0, r.exp - Date.now()); left.textContent = m ? 'صالح لمدة ' + Math.ceil(m / 60000) + ' دقيقة' : 'انتهت صلاحية الرمز'; if (!m || !out.isConnected) { clearInterval(t); if (!m) { out.innerHTML = ''; gen.disabled = false; } } }, 1000);
      loadQR().then(Q => { new Q(qr, { text: url, width: 200, height: 200, correctLevel: Q.CorrectLevel.M }); }).catch(() => {});
      setTimeout(() => { gen.disabled = false; }, 3000); const poll = setInterval(() => { if (!out.isConnected) { clearInterval(poll); return; } load(); }, 5000); setTimeout(() => clearInterval(poll), 15 * 60000);
    } catch (e) { gen.disabled = false; fbk(msg, 'bad', fnErr(e)); } } });
  box.append(list, gen, out, msg); load(); return box;
}
/* in-app QR scanner: BarcodeDetector when available, otherwise jsQR */
let _jsqr = null;
const loadJsQR = () => _jsqr || (_jsqr = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js'; sc.onload = () => res(window.jsQR); sc.onerror = rej; document.head.append(sc); }));
async function scanQR(box, onCode, onErr) {
  box.innerHTML = '';
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { onErr('الكاميرا غير متاحة هنا. افتح كاميرا الهاتف ووجّهها إلى الرمز، أو اكتب الأرقام.'); return; }
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); }
  catch (e) { onErr('لم نتمكن من فتح الكاميرا. اسمح للمتصفح باستعمال الكاميرا، أو اكتب الأرقام.'); return; }
  const v = el('video', { playsinline: '', muted: '', style: 'width:100%;max-width:320px;border-radius:16px;display:block;margin:auto;background:#000' });
  v.srcObject = stream; v.setAttribute('playsinline', ''); await v.play().catch(() => {});
  let live = true; const stop = () => { live = false; stream.getTracks().forEach(t => t.stop()); box.innerHTML = ''; };
  box.append(v, el('button', { class: 'btn ghost sm', style: 'margin:6px auto;display:block', text: '✕ إغلاق الكاميرا', onclick: stop }));
  const pick = txt => { const m = /link-(\d{6})/.exec(txt || '') || /^\s*(\d{6})\s*$/.exec(txt || ''); return m ? m[1] : null; };
  let det = null; try { if ('BarcodeDetector' in window) det = new window.BarcodeDetector({ formats: ['qr_code'] }); } catch (e) {}
  const jsQR = det ? null : await loadJsQR().catch(() => null);
  if (!det && !jsQR) { stop(); onErr('تعذّر تشغيل قارئ الرمز. اكتب الأرقام بدلاً منه.'); return; }
  const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  const tick = async () => { if (!live || !box.isConnected) { if (live) stop(); return; }
    try { let txt = null;
      if (v.readyState >= 2) {
        if (det) { const r = await det.detect(v); txt = r[0] && r[0].rawValue; }
        else { cv.width = v.videoWidth; cv.height = v.videoHeight; cx.drawImage(v, 0, 0); const im = cx.getImageData(0, 0, cv.width, cv.height); const r = jsQR(im.data, im.width, im.height); txt = r && r.data; } }
      const code = pick(txt); if (code) { stop(); onCode(code); return; }
    } catch (e) {}
    setTimeout(tick, 250); };
  tick();
}
let _qr = null;
function loadQR() { return _qr || (_qr = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'; sc.onload = () => res(window.QRCode); sc.onerror = rej; document.head.append(sc); })); }

/* ---------- parent: choose what the child studies (subjects, and lessons inside each subject) ---------- */
function renderCtrl(pid) {
  if (!ACC.user || !isAdult()) { go('login'); return; }
  const p = ACC.profiles.find(x => x.id === pid); if (!p) { go('who'); return; }
  if (!D.App.catalog) { setTimeout(() => renderCtrl(pid), 300); return; }
  const g = String(p.grade || ''); const subs = (D.App.catalog.grades[g] || []);
  const s = page('ماذا يدرس ' + p.name + '؟', 'الصف ' + gradeName(g), 'who'); s.append(kidStrip(p, '🎛 تحكّم في دروس ' + p.name, 'اختر المواد والدروس التي تظهر له، والأصوات'));
  const c0 = p.ctrl || {}; const selS = new Set(c0.subjects || []); const selL = {}; Object.entries(c0.lessons || {}).forEach(([k, v]) => selL[k] = new Set(v));
  let all = !selS.size; const msg = el('div'); const box = el('div', { class: 'stack' }); const snd = { voice: true, praise: true, fx: true, cls: true, ...(p.snd || {}) }; let boardOn = p.board !== false; const tmc = { mode: 'prog', tables: [], ...(p.tmc || {}) }; let solK = ['on', 'ans', 'off'].includes(p.sol) ? p.sol : 'on';
  const lessonsOf = sb => { const out = []; (sb.books || [{ units: sb.units }]).forEach(b => (b.units || []).forEach(u => u.lessons.forEach(l => { if (l.ready && !out.some(x => x.id === l.id)) out.push({ ...l, unit: u.title }); }))); return out; };
  const draw = () => { box.innerHTML = '';
    box.append(el('div', { class: 'panel accbox' }, el('b', { text: '1) المواد' }),
      el('span', { class: 'note', text: 'اختر المواد التي تظهر لـ' + p.name + '. المواد غير المختارة تختفي من شاشته.' }),
      el('div', { class: 'gpick' }, el('button', { class: 'btn ghost sm' + (all ? ' on' : ''), text: (all ? '✓ ' : '') + 'كل المواد', onclick: () => { all = true; selS.clear(); draw(); } }),
        ...subs.map(sb => el('button', { class: 'btn ghost sm' + (!all && selS.has(sb.id) ? ' on' : ''), text: (!all && selS.has(sb.id) ? '✓ ' : '') + sb.name, onclick: () => { all = false; selS.has(sb.id) ? selS.delete(sb.id) : selS.add(sb.id); if (!selS.size) all = true; draw(); } })))));
    const shown = all ? subs : subs.filter(sb => selS.has(sb.id));
    const lp = el('div', { class: 'panel accbox' }, el('b', { text: '2) الدروس (اختياري)' }), el('span', { class: 'note', text: 'لكل مادة: اتركها «كل الدروس»، أو حدّد دروساً معيّنة فقط.' }));
    shown.forEach(sb => { const L = lessonsOf(sb); const set = selL[sb.id] || (selL[sb.id] = new Set()); const open = set.size > 0;
      const head = el('div', { class: 'row', style: 'justify-content:space-between;gap:8px;margin-top:8px' }, el('b', { text: sb.name }),
        el('div', { class: 'row', style: 'gap:6px' }, el('button', { class: 'btn ghost sm' + (!open ? ' on' : ''), text: 'كل الدروس', onclick: () => { set.clear(); sb._open = false; draw(); } }),
          el('button', { class: 'btn ghost sm' + (open || sb._open ? ' on' : ''), text: 'دروس محددة' + (set.size ? ' (' + set.size + ')' : ''), onclick: () => { sb._open = !sb._open; draw(); } })));
      lp.append(head);
      // where the child is in this subject: last studied lesson and the next one
      const SS = L.map(l => ({ l, S: D.lessonStudy(l.id, p.stats || {}) }));
      let lastI = -1; SS.forEach((x, i) => { if (x.S) lastI = i; });
      const nxt = SS.slice(lastI + 1).find(x => !x.S);
      lp.append(el('div', { class: 'note', style: 'margin-top:2px' }, lastI >= 0 ? '✓ درس ' + SS.filter(x => x.S).length + ' من ' + L.length + ' — آخرها: «' + SS[lastI].l.title + '»' : 'لم يبدأ هذه المادة بعد.',
        nxt ? el('span', { style: 'display:block;font-weight:700', text: '▶ التالي: «' + nxt.l.title + '»' }) : null));
      if (open || sb._open) { const list = el('div', { class: 'ctrl-list' });
        SS.forEach(({ l, S }) => list.append(el('label', { class: 'ctrl-l' + (S ? ' studied' : '') + (nxt && nxt.l.id === l.id ? ' next' : '') }, el('input', { type: 'checkbox', checked: set.has(l.id) ? '' : null, onchange: e => { e.target.checked ? set.add(l.id) : set.delete(l.id); } }),
          el('span', {}, el('b', { text: l.title }), el('small', { class: 'note', text: ' — ' + (l.unit || '') }), S ? el('small', { class: 'lstudy', text: D.studyLine(S) }) : (nxt && nxt.l.id === l.id ? el('small', { class: 'lnext', text: '▶ الدرس التالي' }) : null)))));
        lp.append(list); } });
    const tg = (k, t, d) => el('label', { class: 'sndrow' }, el('input', { type: 'checkbox', checked: snd[k] ? '' : null, onchange: e => { snd[k] = e.target.checked; } }), el('span', {}, el('b', { text: t }), el('small', { class: 'note', text: d })));
    const sp = el('div', { class: 'panel accbox' }, el('b', { text: '3) الأصوات' }),
      tg('voice', '🗣️ الشرح الصوتي', 'قراءة الشرح والنصوص بالصوت. إذا أوقفته يقرأ ' + p.name + ' بنفسه.'),
      tg('praise', '👏 كلمات التشجيع', '«أحسنت! ممتاز!» بعد الإجابة الصحيحة.'),
      tg('fx', '🔔 المؤثرات الصوتية', 'نغمات الصح والخطأ والفوز.'),
      tg('cls', '🎙️ ترحيب المعلم في الدروس', 'تحية في بداية الدرس، وكلمة عند الانتقال بين الخطوات، وخلاصة في نهايته — كأنه في الفصل.'),
      el('span', { class: 'note', text: 'ملاحظة: دروس الإنجليزي، وحروف اللغة العربية للصفوف 1–3، وأسئلة «اسمع واختر»، وتلاوة القرآن يبقى صوتها دائماً لأنها تعتمد عليه.' }),
      (() => { const k = gNum(p.grade) <= 6 ? 'p' : 's'; const tp = teacherPick(k, (snd.tv || {})[k] || '', v => { snd.tv = { ...(snd.tv || {}), [k]: v }; if (!v) delete snd.tv[k]; });
        return tp ? el('div', { class: 'stack', style: 'gap:6px' }, el('b', { text: '🎙️ المدرّس المفضّل لـ' + p.name }), el('small', { class: 'note', text: 'اختر الصوت الذي يشرح له الدروس، واضغط ▶ لتسمعه. لا تنسَ «حفظ» في الأسفل.' }), tp) : null; })(),
      el('b', { text: '4) لوحة الأبطال' }), el('label', { class: 'sndrow' }, el('input', { type: 'checkbox', checked: p.board !== false ? '' : null, onchange: e => { boardOn = e.target.checked; } }), el('span', {}, el('b', { text: '🏆 إظهار ' + p.name + ' في لوحة الترتيب' }), el('small', { class: 'note', text: 'يظهر الاسم الأول والصورة الرمزية والنقاط فقط، لطلاب الصف نفسه.' }))));
    // 5) جدول الضرب: ثلاثة أنماط للتحكم (لا تؤثر على الزوار)
    const tmp = el('div', { class: 'panel accbox' }, el('b', { text: '5) ✖️ جدول الضرب' }), el('span', { class: 'note', text: 'النجاح في كل مستوى يحتاج 80% على الأقل في الاختبار، ويستطيع ' + p.name + ' إعادة المحاولة. تظهر تدريباته ونتائجه في تقريره.' }));
    [['prog', '📈 فتح المستويات تدريجياً', 'لا يُفتح المستوى التالي إلا بعد النجاح بـ 80% (الافتراضي)'], ['all', '🔓 فتح جميع المستويات', 'كل الجداول وكل المستويات مفتوحة'], ['manual', '✋ جداول أحددها بنفسي', 'تظهر له الجداول التي تختارها فقط، ومستوياتها بالتدريج']]
      .forEach(([k, t, d]) => tmp.append(el('label', { class: 'sndrow' }, el('input', { type: 'radio', name: 'tmc' + pid, checked: tmc.mode === k ? '' : null, onchange: () => { tmc.mode = k; draw(); } }), el('span', {}, el('b', { text: t }), el('small', { class: 'note', text: ' ' + d })))));
    if (tmc.mode === 'manual') tmp.append(el('div', { class: 'gpick' }, ...Array.from({ length: 12 }, (_, i) => i + 1).map(n => el('button', { class: 'btn ghost sm' + (tmc.tables.includes(n) ? ' on' : ''), text: (tmc.tables.includes(n) ? '✓ ' : '') + 'جدول ' + n,
      onclick: () => { tmc.tables = tmc.tables.includes(n) ? tmc.tables.filter(x => x !== n) : [...tmc.tables, n].sort((a, b) => a - b); draw(); } }))));
    // 6) حلول تمارين الكتاب: مفتوحة افتراضياً، وولي الأمر يقرر
    const slp = el('div', { class: 'panel accbox' }, el('b', { text: '6) ✍️ حلول تمارين الكتاب' }), el('span', { class: 'note', text: 'حلول تمارين الكتاب المدرسي: الناتج النهائي وخطوات الحل. اختر ما يُسمح لـ ' + p.name + ' برؤيته.' }));
    [['on', '🔓 مفتوحة كاملة', 'الناتج النهائي وخطوات الحل (الافتراضي)'], ['ans', '✅ الناتج النهائي فقط', 'يتأكد من إجابته دون أن يرى طريقة الحل'], ['off', '🔒 مغلقة', 'لا تظهر له الحلول أبداً']]
      .forEach(([k, t, d]) => slp.append(el('label', { class: 'sndrow' }, el('input', { type: 'radio', name: 'solk' + pid, checked: solK === k ? '' : null, onchange: () => { solK = k; } }), el('span', {}, el('b', { text: t }), el('small', { class: 'note', text: ' ' + d })))));
    box.append(lp, sp, tmp, slp,
      el('button', { class: 'btn sun', text: '💾 حفظ', onclick: async e => { e.target.disabled = true;
        const ctrl = { subjects: all ? [] : [...selS], lessons: {} }; Object.entries(selL).forEach(([k, v]) => { if (v.size && (all || selS.has(k))) ctrl.lessons[k] = [...v]; });
        if (tmc.mode === 'manual' && !tmc.tables.length) { fbk(msg, 'bad', 'اختر جدولاً واحداً على الأقل في «جدول الضرب».'); e.target.disabled = false; return; }
        const tmcS = { mode: tmc.mode, tables: tmc.mode === 'manual' ? tmc.tables : [] };
        try { await setDoc(pref(pid), { name: p.name, ctrl, snd: { ...snd }, board: boardOn, tmc: tmcS, sol: solK, ctrlAt: serverTimestamp() }, { mergeFields: ['name', 'ctrl', 'snd', 'board', 'tmc', 'sol', 'ctrlAt'] }); p.ctrl = ctrl; p.snd = { ...snd }; p.board = boardOn; p.tmc = tmcS; p.sol = solK; fbk(msg, 'ok', '✓ تم الحفظ. يظهر التغيير على جهاز ' + p.name + ' عند فتح المنصة.'); D.cheer && D.cheer('win'); }
        catch (x) { fbk(msg, 'bad', errMsg(x)); } e.target.disabled = false; } }), msg);
  };
  draw(); s.append(box);
}
/* ---------- parent: weekly timetable for a child ---------- */
function renderTT(pid) {
  if (!ACC.user || !isAdult()) { go('login'); return; }
  const p = ACC.profiles.find(x => x.id === pid); if (!p) { go('who'); return; }
  if (!D.App.catalog) { setTimeout(() => renderTT(pid), 300); return; }
  const g = String(p.grade || ''); const subs = D.App.catalog.grades[g] || []; const TT = D.TT;
  const s = page('📅 جدول ' + p.name, 'الصف ' + gradeName(g) + ' — من الأحد إلى الخميس', 'who'); s.append(kidStrip(p, '📅 الجدول الدراسي', 'حصص ' + p.name + ' من الأحد إلى الخميس، مثل المدرسة'));
  const clone = o => JSON.parse(JSON.stringify(o));
  let tt = p.tt ? clone(p.tt) : TT.deflt(g); tt.days = [0, 1, 2, 3, 4].map(i => (tt.days && tt.days[i]) || []);
  const msg = el('div'); const box = el('div', { class: 'stack' }); s.append(box, msg);
  const subName = sid => (subs.find(x => x.id === sid) || {}).name || sid;
  const lessonsOf = sid => { const sb = subs.find(x => x.id === sid); if (!sb) return []; const out = []; (sb.books || [{ units: sb.units }]).forEach(b => (b.units || []).forEach(u => u.lessons.forEach(l => { if (l.ready && !out.some(x => x.id === l.id)) out.push(l); }))); return out; };
  const inp = (attrs, on) => { const e = el('input', attrs); e.addEventListener('change', () => { on(e); draw(); }); return e; };
  function draw() {
    box.innerHTML = '';
    const cnt = {}; tt.days.flat().forEach(x => cnt[x.s] = (cnt[x.s] || 0) + 1);
    box.append(el('div', { class: 'panel accbox' }, el('b', { text: '⚙️ الإعدادات' }),
      el('label', { class: 'sndrow' }, inp({ type: 'checkbox', checked: tt.on ? '' : null }, e => tt.on = e.checked), el('span', {}, el('b', { text: 'تفعيل الجدول' }), el('small', { class: 'note', text: 'يظهر لـ' + p.name + ' جدول اليوم والحصة الحالية في الصفحة الرئيسية.' }))),
      el('label', { class: 'sndrow' }, inp({ type: 'checkbox', checked: tt.mandatory ? '' : null }, e => tt.mandatory = e.checked), el('span', {}, el('b', { text: '🔒 الجدول إلزامي' }), el('small', { class: 'note', text: 'وقت الحصة لا يظهر إلا مادتها (ودرسها إن حدّدته). وقت الاستراحة تظهر شاشة استراحة.' }))),
      tt.mandatory ? el('label', { class: 'sndrow' }, inp({ type: 'checkbox', checked: tt.outside === 'closed' ? '' : null }, e => tt.outside = e.checked ? 'closed' : 'open'), el('span', {}, el('b', { text: 'إغلاق المنصة خارج أوقات الجدول' }), el('small', { class: 'note', text: 'قبل الحصة الأولى وبعد الأخيرة ويومي الجمعة والسبت.' }))) : null,
      el('div', { class: 'ttset' },
        el('label', {}, el('span', { text: 'بداية الحصة الأولى' }), inp({ type: 'time', value: tt.start }, e => tt.start = e.value || '08:00')),
        el('label', {}, el('span', { text: 'مدة الحصة (دقيقة)' }), inp({ type: 'number', min: 10, max: 90, value: tt.len }, e => tt.len = Math.max(10, Math.min(90, +e.value || 45)))),
        el('label', {}, el('span', { text: 'مراجعة الدرس السابق أول الحصة' }), (() => { const sel = el('select', {}, ...[[0, 'بدون'], [5, '5 دقائق'], [10, '10 دقائق']].map(([v, t]) => el('option', { value: v, text: t }))); sel.value = String(tt.review || 0); sel.onchange = () => { tt.review = +sel.value; draw(); }; return sel; })())),
      el('div', { class: 'ttset' },
        el('label', { class: 'row', style: 'gap:6px' }, inp({ type: 'checkbox', checked: tt.brk.on ? '' : null }, e => tt.brk.on = e.checked), el('span', { text: '☕ استراحة' })),
        el('label', {}, el('span', { text: 'بعد الحصة رقم' }), inp({ type: 'number', min: 1, max: 8, value: tt.brk.after }, e => tt.brk.after = +e.value || 3)),
        el('label', {}, el('span', { text: 'مدتها (دقيقة)' }), inp({ type: 'number', min: 5, max: 60, value: tt.brk.len }, e => tt.brk.len = +e.value || 30))),
      el('button', { class: 'btn ghost sm', text: '↺ جدول افتراضي حسب الخطة الدراسية للوزارة', onclick: () => { const d = TT.deflt(g); tt.days = d.days; draw(); } }),
      el('span', { class: 'note', text: 'الحصص في الأسبوع: ' + Object.entries(cnt).map(([k, v]) => subName(k) + ' ' + v).join('، ') })));
    tt.days.forEach((day, di) => { const T = TT.times(tt, day.length);
      const dbox = el('div', { class: 'panel accbox ttday' }, el('b', { text: TT.DAYS[di] + ' — ' + day.length + ' حصص' + (day.length ? ' (' + TT.hm(T[0][0]) + ' – ' + TT.hm(T[T.length - 1][1]) + ')' : '') }));
      day.forEach((x, i) => {
        const ss = el('select', {}, ...subs.map(sb => el('option', { value: sb.id, text: sb.name }))); ss.value = x.s; ss.onchange = () => { x.s = ss.value; x.l = null; draw(); };
        const ls = el('select', {}, el('option', { value: '', text: '▶ الدرس التالي تلقائياً' }), ...lessonsOf(x.s).map(l => { const S = D.lessonStudy(l.id, p.stats || {}); return el('option', { value: l.id, text: (S ? '✓ ' : '') + l.title }); }));
        ls.value = x.l || ''; ls.onchange = () => { x.l = ls.value || null; };
        dbox.append(el('div', { class: 'ttrow' }, el('span', { class: 'tttime', text: (i + 1) + ') ' + TT.hm(T[i][0]) }), ss, ls,
          el('button', { class: 'btn ghost sm', title: 'لأعلى', text: '↑', onclick: () => { if (i) { [day[i - 1], day[i]] = [day[i], day[i - 1]]; draw(); } } }),
          el('button', { class: 'btn ghost sm', title: 'حذف', text: '✕', onclick: () => { day.splice(i, 1); draw(); } })));
        if (tt.brk.on && i + 1 === +tt.brk.after && i + 1 < day.length) dbox.append(el('div', { class: 'ttbrk', text: '☕ استراحة ' + tt.brk.len + ' دقيقة' }));
      });
      dbox.append(el('button', { class: 'btn ghost sm', text: '+ إضافة حصة', onclick: () => { day.push({ s: (subs[0] || {}).id, l: null }); draw(); } }));
      box.append(dbox); });
    box.append(el('button', { class: 'btn sun', text: '💾 حفظ الجدول', onclick: async e => { e.target.disabled = true;
      const save = { ...clone(tt), days: Object.fromEntries(tt.days.map((d, i) => [String(i), d])) };
      try { await setDoc(pref(pid), { name: p.name, tt: save }, { mergeFields: ['name', 'tt'] }); p.tt = save; fbk(msg, 'ok', '✓ حُفظ الجدول. يظهر على جهاز ' + p.name + ' عند فتح المنصة.'); D.cheer && D.cheer('win'); }
      catch (x) { fbk(msg, 'bad', errMsg(x)); } e.target.disabled = false; } }));
  }
  draw();
}
async function renderLinkKid(pid) {
  if (!ACC.user || !isAdult()) { go('login'); return; }
  const p = ACC.profiles.find(x => x.id === pid); if (!p) { go('who'); return; }
  const s = page('ربط موبايل ' + p.name, 'خطوة واحدة على موبايل الابن', 'who'); s.classList.add('kx-lk');
  const gn = gNum(p.grade), im = 'img/ui/' + (gn <= 3 ? 'k2' : gn <= 6 ? 'k4' : 'k6') + '.webp';
  const stp = (n, t, d) => el('div', { class: 'st' }, el('span', { class: 'n', text: n }), el('span', {}, el('b', { text: t }), el('small', { text: d })));
  s.append(el('div', { class: 'lk-hero' }, el('img', { src: im, alt: '' }), el('div', {}, el('b', { text: 'موبايل ' + p.name + ' يدخل مباشرة' }), el('span', { text: 'بدون رقم ولا كلمة سر، ولا يرى حسابك أو الدفع أو ملفات إخوته.' }))),
    el('div', { class: 'lk-steps' },
      stp('1', 'اضغط الزر الأصفر', 'يظهر رمز من 6 أرقام ورمز QR'),
      stp('2', 'على موبايل ' + p.name, 'امسح رمز QR بالكاميرا، أو افتح المنصة ← «دخول» ← «🧒 أنا طالب، عندي رمز» واكتب الأرقام'),
      stp('3', 'انتهى! ✓', 'يبقى موبايله مفتوحاً على ملفه دائماً ويظهر في الأجهزة بالأسفل')),
    await kidDevicesBox(p));
}

/* ---------- parent: one child's report ---------- */
async function renderKid(pid) {
  if (!D.App.catalog) { setTimeout(() => renderKid(pid), 300); return; }
  if (!ACC.user || !isAdult()) { go('login'); return; }
  let p = ACC.profiles.find(x => x.id === pid); if (!p) { go('who'); return; }
  const s = page('تقرير ' + p.name, 'الصف ' + gradeName(p.grade), 'who');
  s.append(el('p', { class: 'note', text: 'جارٍ التحديث…' }));
  try { const d = await withTimeout(getDoc(pref(pid))); if (d.exists()) { Object.assign(p, d.data()); } } catch (e) {}
  s.innerHTML = '';
  const st = p.stats || {}, lv = D.GAME.level(st.stars || 0), mins = st.mins || {}, goal = p.goal || 20;
  const rbox = el('div'); s.append(rbox);
  const drawRep = per => { rbox.innerHTML = ''; rbox.append(D.REPORT.view({ name: p.name, grade: p.grade, stats: st, goal }, per, drawRep)); };
  drawRep('day');
  s.append(el('button', { class: 'btn sun', style: 'width:100%;margin-top:12px', text: '▶ ابدأ الدراسة كـ ' + p.name, onclick: async () => { await setActive(pid); go('g' + p.grade); } }));
  // goal setting
  const gsel = el('div', { class: 'gpick' }); const msg = el('div');
  [10, 15, 20, 30, 45, 60].forEach(v => gsel.append(el('button', { class: 'btn' + (v === goal ? ' on' : ''), text: v + ' د', onclick: async () => {
    try { await setDoc(pref(pid), { name: p.name, goal: v }, { merge: true }); p.goal = v; if (ACC.pid === pid) { try { localStorage.setItem('darsi_p_' + pid + '_g_goal', JSON.stringify(v)); } catch (e) {} } renderKid(pid); }
    catch (x) { fbk(msg, 'bad', errMsg(x)); } } })));
  s.append(el('div', { class: 'panel accbox' }, el('b', { text: '🎯 الهدف اليومي' }), el('span', { class: 'note', text: 'كم دقيقة تريد أن يتعلّم ' + p.name + ' كل يوم؟ سيظهر له عدّاد، ويحتفل التطبيق معه عند تحقيقه.' }), gsel, msg));
  s.append(await kidDevicesBox(p));
}

function renderKidAccount() {
  const p = activeProfile() || {}; const U = n => 'img/ui/' + n + '.webp';
  const s = page('حسابي', '', 'home'); s.classList.add('kx-acc');
  const gn = gNum(p.grade), pair = gn <= 3 ? ['k1', 'k2'] : gn <= 6 ? ['k3', 'k4'] : ['k5', 'k6'];
  const st = p.stats || {}, G = D.GAME, ls = (G.stats && G.stats()) || {}, stars = Math.max(st.stars || 0, ls.stars || 0), lv = G.level(stars), nx = lv.next, stk = Math.max(liveStreak(st), ls.streak || 0);
  s.append(el('div', { class: 'kx-ph' },
    el('div', { class: 'bgx' }), el('span', { class: 'sp1', text: '✨' }), el('span', { class: 'sp2', text: '⭐' }),
    el('div', { class: 'avw' + (p.avatar ? ' emo' : '') }, p.avatar ? el('span', { text: p.avatar }) : el('img', { src: U(pair[0]), alt: '' })),
    el('h2', { text: p.name || '' }),
    el('div', { class: 'chips' }, el('span', { class: 'c', text: '🎒 الصف ' + gradeName(p.grade) + (p.grade === 'k' ? ' (روضة)' : /^s/.test(String(p.grade)) ? '' : ' أساسي') }), el('span', { class: 'c', text: lv.icon + ' ' + lv.name })),
    el('div', { class: 'stats' },
      el('div', {}, el('b', { text: String(stars) }), el('small', { text: 'نجمة' })),
      el('div', {}, el('b', { text: String(stk) }), el('small', { text: 'يوم متتالٍ 🔥' })),
      el('div', {}, el('b', { text: nx ? String(Math.max(0, nx[0] - stars)) : '👑' }), el('small', { text: nx ? 'نجمة للمستوى التالي' : 'أعلى مستوى' })))));
  s.append(el('button', { class: 'kx-sub on', onclick: () => go('g' + p.grade) }, el('img', { src: U(pair[1]), alt: '' }),
    el('span', { class: 'tx' }, el('small', { text: 'جاهز للتعلّم؟' }), el('b', { text: '📚 دروسي' }), el('small', { text: 'كل مواد الصف ' + gradeName(p.grade) })), el('span', { class: 'go', text: 'ادخل ←' })));
  const T = [['n_ach', 'تقريري', () => go('myreport')], ['q_review', 'أخطائي', () => go('mistakes')], ['q_comp', 'لوحة الأبطال', () => go('board')],
    ['q_times', 'جدول الضرب', () => go('times')], ['q_test', 'اختبر مستواك', () => go('test')], ['x_all', 'كتبي PDF', () => go('books')]];
  s.append(el('div', { class: 'kx-qk' }, ...T.map(([im, t, fn]) => el('button', { onclick: fn }, el('span', { class: 'ib' }, el('img', { src: U(im), alt: '', loading: 'lazy' })), el('b', { text: t })))));
  { const tc = teacherCard([gNum(p.grade) <= 6 ? 'p' : 's']); if (tc) s.append(tc); }
  s.append(el('div', { class: 'kx-linked' }, el('span', { class: 'i', text: '🔗' }), el('span', {}, el('b', { text: 'هذا الجهاز مربوط بحساب ولي أمرك' }), el('small', { text: 'نجومك وتقدّمك تُحفظ تلقائياً ويراها ولي أمرك.' }))));
}

/* ---------- إدارة الحساب: تعديل الاسم، حذف الحساب ---------- */
function manageRows(P, redraw, m) {
  const w = el('div', { class: 'stack', style: 'gap:6px' });
  const nm = el('input', { class: 'tinput', value: P.name || '', 'aria-label': 'الاسم', maxlength: '60' });
  w.append(el('div', { class: 'row', style: 'gap:6px;flex-wrap:nowrap' }, nm, el('button', { class: 'btn ghost sm', text: '💾 حفظ الاسم', onclick: async () => { const v = nm.value.trim(); if (v.length < 2) { fbk(m, 'bad', 'اكتب الاسم.'); return; }
    try { await setDoc(uref(), { name: v }, { merge: true }); P.name = v; try { await updateProfile(ACC.user, { displayName: v }); } catch (e) {} fbk(m, 'ok', '✓ حُفظ الاسم.'); } catch (e) { fbk(m, 'bad', errMsg(e)); } } })));
  const del = el('button', { class: 'linkbtn', style: 'color:#c22a43;align-self:flex-start', text: '🗑️ حذف حسابي نهائياً', onclick: () => {
    const conf = el('input', { class: 'tinput', placeholder: 'اكتب: حذف', 'aria-label': 'تأكيد الحذف' });
    const go2 = el('button', { class: 'btn', style: 'background:#c22a43;color:#fff', text: 'احذف الحساب', onclick: async () => {
      if (conf.value.trim() !== 'حذف') { fbk(m, 'bad', 'اكتب كلمة «حذف» للتأكيد.'); return; } go2.disabled = true; fbk(m, 'info', 'جارٍ حذف الحساب…');
      try { await call('deleteMyAccount', { confirm: 'حذف' }); AXe('account_deleted', {});
        ['ob', 'pref_role', 'pend_pay', 'sub_who', 'welcomed', 'last_order'].forEach(k => { try { localStorage.removeItem('darsi_' + k); } catch (e) {} });
        try { await signOut(auth); } catch (e) {} location.hash = 'start'; location.reload(); }
      catch (e) { go2.disabled = false; fbk(m, 'bad', fnErr(e)); } } });
    w.replaceChild(el('div', { class: 'stack', style: 'gap:6px;border:1.5px solid #f3c2c9;background:#fff5f6;border-radius:14px;padding:10px' },
      el('b', { text: '⚠️ حذف الحساب نهائياً' }),
      el('span', { class: 'note', text: 'يُحذف حسابك وملفات أبنائك وتقدّمهم وأجهزتهم المرتبطة، ولا يمكن استرجاعها. بعدها يمكنك التسجيل من جديد بنفس الرقم أو البريد واختيار النوع الصحيح. (إذا كان عندك اشتراك مدفوع فعّال لا يمكن الحذف.)' }),
      conf, el('div', { class: 'row', style: 'gap:6px' }, go2, el('button', { class: 'btn ghost', text: 'إلغاء', onclick: redraw }))), del); } });
  w.append(del); return w;
}
function renderAccount() {
  if (!ACC.user) { go('login'); return; }
  if (ACC.kid) { renderKidAccount(); return; }
  if (!ACC.profile) { go('onboard'); return; }
  const P = ACC.profile, u = ACC.user, [ic, rt] = ROLES[P.role] || ['👤', ''];
  const U = n => 'img/ui/' + n + '.webp'; const ph = P.phone || phoneOf(u); const subOn = ACC.hasAnySub();
  const s = page('حسابي', '', 'home'); s.classList.add('kx-acc');
  const kids = isAdult() ? kidsOf() : [];
  const tot = kids.reduce((a, k) => a + ((k.stats || {}).stars || 0), 0);
  /* ---- hero ---- */
  s.append(el('div', { class: 'kx-ph' },
    el('div', { class: 'bgx' }), el('span', { class: 'sp1', text: '✨' }), el('span', { class: 'sp2', text: '⭐' }),
    el('div', { class: 'avw' }, el('img', { src: U(P.role === 'teacher' ? 'k6' : P.role === 'student' ? 'k3' : 'k5'), alt: '' })),
    el('h2', { text: P.name }),
    el('div', { class: 'chips' }, el('span', { class: 'c', text: ic + ' ' + rt }),
      ph ? el('span', { class: 'c', dir: 'ltr', text: ph.replace('+218', '0') + (P.phoneVerified ? ' ✓' : '') }) : u.email ? el('span', { class: 'c', dir: 'ltr', text: u.email }) : null),
    isAdult() ? el('div', { class: 'stats' },
      el('div', {}, el('b', { text: String(kids.length) }), el('small', { text: 'أبناء' })),
      el('div', {}, el('b', { text: String(tot) }), el('small', { text: 'نجمة جمعوها' })),
      el('div', {}, el('b', { text: subOn ? '⭐' : '—' }), el('small', { text: subOn ? 'مشترك' : 'مجاني' }))) : null));
  /* ---- نوع الحساب: يمكن تصحيحه ---- */
  if (!ACC.co) { const box = el('div', { class: 'kx-card' }); const m = el('div');
    const drawR = () => { box.innerHTML = ''; box.append(el('div', { class: 'hd' }, el('b', { text: '⚙️ إدارة الحساب' })), manageRows(P, drawR, m), el('div', { class: 'hd' }, el('b', { text: '👤 نوع الحساب: ' + rt }), el('button', { class: 'lnk', text: 'تغيير', onclick: () => {
      box.innerHTML = ''; let g = null; const gs = el('div', { class: 'gpick', hidden: true });
      GRADES.forEach(([k, n]) => gs.append(el('button', { class: 'btn ghost sm', text: n, onclick: e => { g = k; [...gs.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); } })));
      const opts = el('div', { class: 'plans' }); let pick = null;
      Object.entries(ROLES).filter(([k]) => k !== P.role).forEach(([k, [ic2, t2, d2]]) => opts.append(el('button', { class: 'plan', onclick: e => { pick = k; [...opts.children].forEach(b => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); gs.hidden = k !== 'student'; } }, el('b', { text: ic2 + ' ' + t2 }), el('span', { class: 'note', text: d2 }))));
      box.append(el('b', { text: 'غيّر نوع حسابك إلى:' }), opts, gs, el('div', { class: 'row', style: 'gap:8px' },
        el('button', { class: 'btn sun', text: 'حفظ', onclick: async ev2 => { if (!pick) { fbk(m, 'bad', 'اختر النوع.'); return; } if (pick === 'student' && !g) { fbk(m, 'bad', 'اختر صفك.'); return; } ev2.currentTarget.disabled = true;
          try { await call('setMyRole', { role: pick, grade: g }); P.role = pick; AXe('role_change', { role: pick }); fbk(m, 'ok', '✓ تم التغيير.'); setTimeout(() => location.reload(), 700); } catch (x) { fbk(m, 'bad', fnErr(x)); ev2.currentTarget.disabled = false; } } }),
        el('button', { class: 'btn ghost', text: 'إلغاء', onclick: drawR })), m); } })),
      el('small', { class: 'note', text: P.role === 'student' ? 'إذا كنت ولي أمر وتريد متابعة أبنائك والاشتراك لهم، غيّر النوع إلى «ولي أمر».' : P.role === 'parent' ? 'إذا كنت طالباً تدرس لنفسك، غيّر النوع إلى «طالب».' : '' }), m); };
    drawR(); s.append(box); }
  /* ---- kids strip ---- */
  if (isAdult()) s.append(el('div', { class: 'kx-card' }, el('div', { class: 'hd' }, el('b', { text: '👨‍👩‍👧 أبنائي' }), el('button', { class: 'lnk', text: 'إدارة ←', onclick: () => go('kids') })),
    el('div', { class: 'kx-kids' }, ...kids.map(k => { const st = k.stats || {}; return el('button', { class: 'kx-kid1', onclick: () => go('kid-' + k.id) },
      el('span', { class: 'kav', text: k.avatar || '🙂' }), el('b', { text: k.name }), el('small', { text: k.grade ? 'الصف ' + gradeName(k.grade) : '' }), el('span', { class: 'kst', text: '⭐ ' + (st.stars || 0) })); }),
      kids.length < MAX_KIDS && !ACC.co ? el('button', { class: 'kx-kid1 add', onclick: () => go('kids') }, el('span', { class: 'kav', text: '+' }), el('b', { text: 'أضف ابناً' }), el('small', { text: 'حتى ' + MAX_KIDS })) : null)));
  /* ---- subscription card ---- */
  { const sub = ACC.subs && ACC.subs.find(x => x.kind !== 'trial') ; const subs = (ACC.subs || []).filter(x => x.kind !== 'trial');
    s.append(subOn && sub ? el('button', { class: 'kx-sub on', onclick: () => go('subscribe') }, el('img', { src: U('q_comp'), alt: '' }),
        el('span', { class: 'tx' }, el('small', { text: 'اشتراكك فعّال ⭐' }), el('b', { text: subName(sub) }), el('small', { text: subs.length > 1 ? subs.length + ' اشتراكات · ' + 'أقربها ينتهي ' + fmtDate(Math.min(...subs.map(x => x.end.toMillis()))) : 'حتى ' + fmtDate(sub.end.toMillis()) })), el('span', { class: 'go', text: 'التفاصيل' }))
      : el('button', { class: 'kx-sub', onclick: () => go('subscribe') }, el('img', { src: U('q_learn'), alt: '' }),
        el('span', { class: 'tx' }, el('small', { text: 'حسابك مجاني الآن' }), el('b', { text: 'افتح كل الدروس والمواد' }), el('small', { text: 'باقات للطالب والعائلة — شهري أو حتى نهاية العام' })), el('span', { class: 'go', text: '⭐ ترقية' }))); }
  /* ---- quick tiles ---- */
  { const T = [];
    T.push(['n_ach', 'التقارير', () => go(isAdult() && kids.length ? 'who' : 'myreport')]);
    { const tc = (ACC.access || {}).teach || {}; if (tc.on || ACC.isAdmin) T.push(['n_lessons', 'دوراتي', () => go('courses-mine')]); }
    if (P.role === 'teacher' || ACC.isAdmin) T.push(['k6', 'منصة المعلم', () => go('studio')]);
    if ((P.role === 'teacher' && ((ACC.access || {}).shopOn)) || ACC.isAdmin) T.push(['x_all', 'مكتبة المعلم', () => go('matshop')]);
    T.push(['x_all', 'كتب PDF', () => go('books')], ['q_test', 'اختبر مستوى', () => go('test')], ['q_times', 'جدول الضرب', () => go('times')]);
    s.append(el('div', { class: 'kx-qk' }, ...T.slice(0, 6).map(([im, t, fn]) => el('button', { onclick: fn }, el('span', { class: 'ib' }, el('img', { src: U(im), alt: '', loading: 'lazy' })), el('b', { text: t }))))); }
  /* ---- settings list (each row opens its panel) ---- */
  const list = el('div', { class: 'kx-set' });
  const row = (icon, bg, title, sub, mk, danger) => { const box = el('div', { class: 'body', hidden: true }); let made = false;
    const b = el('button', { class: 'r' + (danger ? ' danger' : ''), onclick: () => {
      if (!made) { made = true; const c = mk(); if (c) box.append(c); } box.hidden = !box.hidden; b.classList.toggle('open', !box.hidden); } },
      el('span', { class: 'ic', style: 'background:' + bg, text: icon }), el('span', { class: 'tt' }, el('b', { text: title }), sub ? el('small', { text: sub }) : null), el('span', { class: 'ch', text: '‹' }));
    list.append(el('div', { class: 'it' }, b, box)); };
  const link = (icon, bg, title, sub, fn, danger) => list.append(el('div', { class: 'it' }, el('button', { class: 'r' + (danger ? ' danger' : ''), onclick: fn },
    el('span', { class: 'ic', style: 'background:' + bg, text: icon }), el('span', { class: 'tt' }, el('b', { text: title }), sub ? el('small', { text: sub }) : null), el('span', { class: 'ch', text: '‹' }))));
  row('🔔', '#fff1c2', 'الإشعارات', 'تذكير بالدروس وتقارير الأبناء', () => pushRow());
  if (!ACC.kid && !ACC.co) row('🎁', '#ffe1ec', 'ادعُ عائلة واكسب أياماً مجانية', 'رابطك الخاص للمشاركة', () => refBox());
  if (isAdult()) row('👫', '#e2f0ff', 'ولي أمر آخر', 'الأم أو الأب يتابع معك نفس الأبناء', () => { const w = el('div', { class: 'stack' }); w.append(coParentBox()); if (!ACC.co && !kids.length) w.append(coRedeemBox()); return w; });
  if ((ACC.subs || []).length) row('🧾', '#e3f7ea', 'اشتراكاتي', (ACC.subs || []).length + ' اشتراك', () => el('div', { class: 'stack' }, ...ACC.subs.map(x => el('div', { class: 'kidrow' }, el('span', {}, el('b', { text: subName(x) }), el('span', { class: 'note', text: ' — حتى ' + fmtDate(x.end.toMillis()) }))))));
  if (P.role === 'parent') row('👩‍🏫', '#efe6ff', 'هل أنت معلم أيضاً؟', 'حوّل حسابك لحساب معلم', () => { const m = el('div');
    return el('div', { class: 'stack' }, el('span', { class: 'note', text: 'حوّل حسابك إلى حساب معلم وتبقى إدارة أبنائك كما هي.' }),
      el('button', { class: 'btn ghost', text: 'نعم، أنا معلم أيضاً', onclick: async () => {
        try { await setDoc(uref(), { ...P, role: 'teacher' }); await setDoc(pref('me'), { name: P.name, grade: null, avatar: '👩‍🏫', createdAt: serverTimestamp() });
          ACC.profile = { ...P, role: 'teacher' }; await loadProfiles(); D.cheer && D.cheer('win'); renderAccount(); } catch (e) { fbk(m, 'bad', errMsg(e)); } } }), m); });
  const admSlot = el('div'); list.append(admSlot);
  link('🔒', '#eef0f6', 'الخصوصية وشروط الاستخدام', '', () => go('privacy'));
  link('🚪', '#ffe4e4', 'تسجيل الخروج', '', async () => { await signOut(auth); go('home'); }, true);
  { const tc = teacherCard(P.role === 'student' && P.grade ? [gNum(P.grade) <= 6 ? 'p' : 's'] : null); if (tc) s.append(tc); }
  s.append(el('div', { class: 'kx-card pad0' }, el('div', { class: 'hd', style: 'padding:12px 14px 4px' }, el('b', { text: '⚙️ الإعدادات' })), list));
  call('adminCheck', {}).then(() => { ACC.isAdmin = true; admSlot.append(el('div', { class: 'it' }, el('button', { class: 'r', 'data-adm-row': '1', onclick: () => go('admin') },
    el('span', { class: 'ic', style: 'background:#fff1c2', text: '🛠️' }), el('span', { class: 'tt' }, el('b', { text: 'لوحة الإدارة' }), el('small', { text: 'للمدير والمشرفين' })), el('span', { class: 'ch', text: '‹' })))); ACC.tkMark(); ACC.tkPoll(); }).catch(() => {});
  s.append(el('p', { class: 'note', dir: 'ltr', style: 'text-align:center;font-size:.7rem;opacity:.5;margin:0', text: 'ID: ' + u.uid }));
}

/* ---------- SMS verification: only before the first payment (resala, via our server) ---------- */
ACC.phoneVerified = () => !!(ACC.profile && ACC.profile.phoneVerified);
ACC.verifyPhone = box => new Promise(resolve => {
  if (ACC.phoneVerified()) { resolve(true); return; }
  box.innerHTML = ''; const msg = el('div');
  const known = (ACC.profile && ACC.profile.phone) || phoneOf(ACC.user) || '';
  const ph = el('input', { type: 'tel', inputmode: 'numeric', placeholder: '091 234 5678', 'aria-label': 'رقم الهاتف', value: known.replace('+218', '0') });
  const code = el('input', { inputmode: 'numeric', placeholder: 'الرمز (4 أرقام)', 'aria-label': 'رمز التحقق', autocomplete: 'one-time-code', maxlength: '4' });
  const send = el('button', { class: 'btn', text: 'أرسل رمز التأكيد' });
  const ok = el('button', { class: 'btn', text: 'تأكيد' });
  const codeRow = el('div', { class: 'code', hidden: true }, code, ok);
  send.onclick = async () => { msg.innerHTML = ''; const n = libyanPhone(ph.value);
    if (!n) { fbk(msg, 'bad', 'اكتب رقماً ليبياً من 10 أرقام يبدأ بـ 091 أو 092 أو 093 أو 094 أو 095، مثل 0912345678.'); return; }
    send.disabled = true;
    try { await call('sendOtp', { phone: n.replace('+218', '0'), deviceId }); codeRow.hidden = false; code.focus(); fbk(msg, 'ok', 'أرسلنا رمزاً من 4 أرقام إلى ' + n.replace('+218', '0') + '.'); }
    catch (e) { fbk(msg, 'bad', fnErr(e)); }
    send.disabled = false; };
  ok.onclick = async () => { msg.innerHTML = ''; ok.disabled = true;
    try { const r = await call('verifyOtp', { code: code.value.trim() });
      if (r.ok) { ACC.profile = { ...ACC.profile, phone: r.phone, phoneVerified: true }; fbk(msg, 'ok', '✓ تم تأكيد رقمك.'); resolve(true); }
      else fbk(msg, 'bad', 'الرمز غير صحيح. بقيت ' + r.left + ' محاولات.'); }
    catch (e) { fbk(msg, 'bad', fnErr(e)); }
    ok.disabled = false; };
  box.append(el('div', { class: 'panel accbox' }, el('b', { text: '📱 أكّد رقم هاتفك قبل الدفع' }), el('span', { class: 'note', text: 'نرسل رسالة واحدة فقط لتأكيد أن الرقم لك. لا نرسلها مرة أخرى بعد التأكيد.' }), el('div', { class: 'code' }, ph, send), codeRow, msg));
});

/* ---------- paid lessons: fetched from the server for subscribers, then kept on this device ---------- */
const FN_URL = 'https://europe-west1-mujtahid-810d7.cloudfunctions.net';
const PAID_CACHE = 'mj-paid-v1';
async function cacheGet(id) { try { const c = await caches.open(PAID_CACHE); const r = await c.match('/paid/' + id); return r ? r.json() : null; } catch (e) { return null; } }
async function cachePut(id, data) { try { const c = await caches.open(PAID_CACHE); await c.put('/paid/' + id, new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } })); } catch (e) {} }
ACC.loadPaid = async id => {
  const cached = await cacheGet(id);
  if (cached && (!navigator.onLine || !ACC.user)) return cached;           // offline: what was opened before keeps working
  if (!ACC.user || ACC.user.isAnonymous && !ACC.kid) { // زائر: الدروس التي جعلتها الإدارة مجانية للجميع تأتي بدون تسجيل
    const f = D.findLesson(id); if (f && D.adminFree && D.adminFree(f.grade, f.subject.id, id)) {
      const r = await fetch(FN_URL + '/freeLesson?id=' + encodeURIComponent(id)).catch(() => null); const j = r ? await r.json().catch(() => null) : null;
      if (r && r.ok && j && j.lesson) { await cachePut(id, j.lesson); return j.lesson; } const e = new Error('free'); e.userMsg = (j && j.error) || 'تعذّر تحميل الدرس. تحقق من الاتصال.'; throw e; }
    const e = new Error('login'); e.userMsg = 'سجّل الدخول لفتح هذا الدرس.'; throw e; }
  try { const r = await call('getLesson', ACC.adminBrowse ? { id, admin: true } : { id, pid: ACC.pid || null }); await cachePut(id, r.lesson); return r.lesson; }
  catch (e) { if (cached && /unavailable|internal|deadline/i.test(e.code || '')) return cached;
    const x = new Error('paid'); x.userMsg = fnErr(e); throw x; }
};

/* ---------- subscriptions ---------- */
ACC.subs = []; ACC.perms = []; ACC.owner = false;
ACC.can = p => !!ACC.isAdmin && (ACC.owner || (ACC.perms || []).includes(p));
/* تذاكر الدعم المفتوحة: علامة حمراء على «حسابي» وعلى «لوحة الإدارة» قبل الدخول (للمدير ومن له صلاحية الدعم) */
ACC.tkOpen = 0;
const tkBadge = n => el('span', { class: 'tk-bd', text: n > 9 ? '9+' : String(n) });
ACC.tkMark = () => { const n = ACC.tkOpen; document.querySelectorAll('.tk-bd').forEach(x => x.remove()); if (!n) return;
  document.querySelectorAll('.kx-nav .kx-nv').forEach(b => { const im = b.querySelector('img'); if (im && /n_acc/.test(im.getAttribute('src') || '')) b.append(tkBadge(n)); });
  document.querySelectorAll('[data-adm-row]').forEach(b => b.append(tkBadge(n))); };
ACC.tkPoll = async () => { if (!ACC.can('support')) { ACC.tkOpen = 0; return; } try { const r = await call('adminTickets', { op: 'list' }); ACC.tkOpen = (r.list || []).filter(t => t.status === 'open').length; } catch (e) { return; } ACC.tkMark(); };
setInterval(() => { if (ACC.isAdmin && document.visibilityState === 'visible') ACC.tkPoll(); }, 5 * 60000);
document.addEventListener('visibilitychange', () => { if (ACC.isAdmin && document.visibilityState === 'visible') ACC.tkPoll(); });
async function loadSubs() {
  ACC.subs = [];
  try { const q = query(collection(db, 'subscriptions'), where('uid', '==', OW()));
    const sn = await getDocs(q); const now = Date.now();
    ACC.subs = sn.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => x.active !== false && x.end && x.end.toMillis() > now);
  } catch (e) { console.warn('subs', e); }
}
const subApplies = sub => {
  const sc = sub.scope || {}, role = ACC.profile && ACC.profile.role;
  if (sc.any) return true;                        // منحة الإدارة: لكل ملفات الحساب
  if (sc.teacherOnly) return role === 'teacher' && ACC.pid === 'me';
  if (sc.kids) { if (!ACC.pid || ACC.pid === 'me') return false; if (sc.kidIds) return sc.kidIds.includes(ACC.pid);
    if (sc.maxKids) { const isK = p => String(p.grade || '') === 'k', preP = sub.plan === 'pre_k'; /* أطفال التمهيدي لا يأخذون مكاناً من عدد الطلاب؛ باقة التمهيدي لأطفاله فقط */
      const ks = (ACC.profiles || []).filter(p => p.id !== 'me' && (preP ? isK(p) : !isK(p))).sort((x, y) => ((x.createdAt && x.createdAt.toMillis && x.createdAt.toMillis()) || 0) - ((y.createdAt && y.createdAt.toMillis && y.createdAt.toMillis()) || 0)).map(p => p.id);
      return ks.slice(0, sc.maxKids).includes(ACC.pid); } return true; }
  if (ACC.kid) return false;
  return role === 'student' || (!!sc.self && ACC.pid === 'me');
};
ACC.trialN = g => { const t = ACC.subs.find(x => x.kind === 'trial'); if (!t) return 0; const gs = (t.scope || {}).grades || []; if (g != null && !gs.includes(String(g))) return 0; return (t.scope || {}).trialN || 5; };
/* free days: one grade, chosen once by the account owner and locked */
function trialPick() {
  const t = ACC.subs.find(x => x.kind === 'trial'); if (!t || ACC.kid) return null; const sc = t.scope || {}, N = sc.trialN || 5;
  if ((sc.grades || []).length) return el('div', { class: 'feedback info', text: '🎁 أيامك المجانية سارية حتى ' + fmtDate(t.end.toMillis()) + ': أول ' + N + ' دروس في كل مادة للصف ' + gradeName(sc.grades[0]) + '.' });
  if (ACC.co) return el('div', { class: 'feedback info', text: '🎁 عندكم أيام مجانية. يختار ولي الأمر الأساسي الصف من حسابه.' });
  const kids = ACC.profiles.filter(p => p.id !== 'me' && p.grade); const me = ACC.profiles.find(p => p.id === 'me');
  const opts = kids.length ? [...new Map(kids.map(k => [String(k.grade), k.name])).entries()].map(([g]) => [g, 'الصف ' + gradeName(g) + ' (' + kids.filter(k => String(k.grade) === g).map(k => k.name).join('، ') + ')'])
    : (me && me.grade) ? [[String(me.grade), 'الصف ' + gradeName(me.grade)]] : GRADES.map(([g, n]) => [g, 'الصف ' + n]);
  let sel = opts.length === 1 ? opts[0][0] : null; const m = el('div');
  const box = el('div', { class: 'panel', style: 'border:2px solid #16a34a;display:flex;flex-direction:column;gap:8px;margin:8px 0' },
    el('b', { text: '🎁 عندك أيام مجانية حتى ' + fmtDate(t.end.toMillis()) }), el('span', { class: 'note', text: 'اختر صفاً واحداً تُفتح فيه أول ' + N + ' دروس من كل مادة. لا يمكن تغيير الصف بعد الاختيار.' }));
  const gp = el('div', { class: 'gpick' }); const drawG = () => { gp.innerHTML = ''; opts.forEach(([g, t2]) => gp.append(el('button', { class: 'btn ghost sm' + (sel === g ? ' on' : ''), text: t2, onclick: () => { sel = g; drawG(); conf.dataset.c = ''; conf.textContent = '✓ اعتمد هذا الصف'; } }))); };
  const conf = el('button', { class: 'btn sun', text: '✓ اعتمد هذا الصف', onclick: async () => { if (!sel) { fbk(m, 'bad', 'اختر الصف.'); return; }
    if (conf.dataset.c !== '1') { conf.dataset.c = '1'; conf.textContent = '⚠️ تأكيد: الصف ' + gradeName(sel) + ' (لا يمكن تغييره)'; return; }
    conf.disabled = true; try { await call('trialGrade', { grade: sel }); await loadSubs(); D.cheer && D.cheer('win'); D.route(); } catch (e) { fbk(m, 'bad', fnErr(e)); conf.disabled = false; } } });
  drawG(); box.append(gp, conf, m); return box;
}
/* التمهيدي مجاني لكل أطفال ولي الأمر المشترك في أي باقة مدفوعة (نفس قاعدة الخادم) */
ACC.preFree = () => ACC.subs.some(x => x.kind !== 'trial' && x.active !== false && x.end && x.end.toMillis() > Date.now() && !(x.scope || {}).teacherOnly && x.plan !== 'pre_k');
ACC.hasAccess = (g, s) => (String(g) === 'k' && ACC.preFree()) || ACC.subs.some(sub => { if (sub.kind === 'trial' || !subApplies(sub)) return false; const sc = sub.scope || {};
  if (sc.pairs) return sc.pairs.includes(g + ':' + s);
  return (sc.grades || []).some(x => x === '*' || x === g) && (sc.subjects || []).some(x => x === '*' || x === s); });
let _plansC = null; ACC.getPlans = () => { if (_plansC && Date.now() - _plansC.t < 3e5) return Promise.resolve(_plansC.r); return call('getPlans', {}).then(r => { _plansC = { t: Date.now(), r }; return r; }); };
ACC.paidSub = () => ACC.subs.some(x => !['trial', 'gift'].includes(x.kind) && subApplies(x));
ACC.hasAnySub = () => ACC.subs.some(x => x.kind !== 'trial' && subApplies(x));
ACC.hasGrade = g => ACC.subs.some(sub => { if (sub.kind === 'trial' || !subApplies(sub)) return false; const sc = sub.scope || {}; if (sc.any) return true;
  if (sc.pairs) return sc.pairs.some(x => x.startsWith(g + ':')); return (sc.grades || []).some(x => x === '*' || x === g); });
const fmtDate = ms => new Date(ms).toLocaleDateString('ar-LY', { year: 'numeric', month: 'long', day: 'numeric' });
const KINDS = {
  gift: ['🎁', 'اشتراك مجاني', 'منحة من الإدارة', []],
  student_subject: ['📘', 'مادة واحدة', 'مادة واحدة في صف واحد', ['student', 'teacher']],
  student_grade: ['📚', 'الصف كاملاً', 'كل مواد صف واحد', ['student', 'teacher']],
  parent_grade: ['👨‍👩‍👧', 'العائلة — صف واحد', 'كل مواد صف واحد لأبنائك (حتى 5)', ['parent', 'teacher']],
  parent_all: ['🏫', 'العائلة — كل الصفوف', 'كل الصفوف والمواد لأبنائك (حتى 5)', ['parent', 'teacher']],
};
const subName = sub => { const k = KINDS[sub.kind] || ['', sub.kind]; const sc = sub.scope || {};
  let t = sub.planName || k[1]; if (sc.pairs) t += ' — ' + sc.pairs.length + ' مادة'; else if (sc.grades && sc.grades[0] !== '*') t += ' — الصف ' + gradeName(sc.grades[0]);
  if (sc.subjects && sc.subjects[0] && sc.subjects[0] !== '*') t += ' — ' + subjName(sc.grades[0], sc.subjects[0]); return k[0] + ' ' + t; };
const PAID_SUBJECTS = ['ar', 'math', 'en', 'sci', 'soc', 'hist', 'geo', 'comp', 'art'];
function subjectsOf(g) { const c = D.App.catalog; return ((c && c.grades[g]) || []).filter(s => PAID_SUBJECTS.includes(s.id)); }
function subjName(g, sid) { const s = subjectsOf(g).find(x => x.id === sid); return s ? s.name : sid; }

const BASE_ROLES = { student_subject: ['student', 'teacher'], student_grade: ['student', 'teacher'], parent_grade: ['parent', 'teacher'], parent_all: ['parent', 'teacher'] };
const BASE_ICON = { student_subject: '📘', student_grade: '📚', parent_grade: '👨‍👩‍👧', parent_all: '🏫' };
// ما الذي تشمله كل باقة — يُبنى من بيانات الباقة نفسها (لا تغيير في الأسعار)
const kidsOfPlan = p => ['parent_grade', 'parent_all'].includes(p.base) ? (p.kids || 5) : 1;
const scopeLabel = p => ({ student_subject: 'مادة واحدة تختارها في صف واحد', student_grade: 'كل مواد صف واحد', parent_grade: 'كل مواد صف واحد', parent_all: 'كل الصفوف والمواد المتاحة' })[p.base] || '';
const perKid = p => { const k = kidsOfPlan(p); if (k < 2 || !(p.price > 0)) return null; const v = Math.round(p.price * 10 / k) / 10; const d = p.dur || {};
  const per = d.t === 'days' ? (d.days === 30 ? 'في الشهر' : 'للمدة كاملة') : 'للعام الدراسي'; return { v, k, per }; };
function planDetails(p) {
  const isP = kidsOfPlan(p) > 1, pk = perKid(p), c = D.App.catalog; const gN = c ? Object.keys(c.grades).length : 0;
  const li = (ic, t) => el('li', { style: 'display:flex;gap:8px;align-items:flex-start;line-height:1.7' }, el('span', { text: ic }), el('span', { text: t }));
  return el('div', { class: 'panel', style: 'border:2px solid #ffc98a;display:flex;flex-direction:column;gap:6px' },
    el('b', { text: '✨ ماذا تشمل «' + p.name + '»؟' }),
    el('ul', { style: 'list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px' },
      li('👥', isP ? 'حتى ' + kidsOfPlan(p) + ' ' + (kidsOfPlan(p) === 2 ? 'ابنين' : 'أبناء') + ' في حساب واحد، ولكل ابن صفه وتقريره' : 'طالب واحد (حسابك أنت)'),
      li('⏳', 'المدة: ' + durLabel(p)),
      li('📚', scopeLabel(p) + (p.base === 'parent_all' && gN ? ' (' + gN + ' صفوف حالياً، وكل ما يُضاف خلال المدة)' : '') + ' — كل الدروس بالصوت والصورة والتمارين والاختبارات'),
      isP ? li('👨‍👩‍👧', 'لولي الأمر: تقرير لكل ابن (الدقائق والنجوم ونقاط القوة والضعف)، واختيار المواد والدروس التي يراها، وجدول دراسي، وربط هاتف الابن برمز') : null,
      li('✅', 'بعد الدفع: تُفتح الدروس فوراً وتلقائياً، دون انتظار أو تفعيل يدوي'),
      pk ? li('💡', 'عند استخدامها لـ ' + pk.k + ' أبناء تصبح تكلفة الطالب الواحد نحو ' + pk.v + ' د.ل ' + pk.per + ' — والسعر الإجمالي للباقة ' + p.price + ' د.ل') : null));
}
const durLabel = p => { const d = p.dur || {}; return d.t === 'days' ? (d.days % 30 === 0 ? (d.days === 30 ? 'شهر واحد' : d.days === 60 ? 'شهران' : (d.days / 30) + ' أشهر') : d.days + ' يوماً') + ' من يوم الاشتراك' : 'حتى ' + fmtDate(p.end); };

/* ---------- جدول الأسعار: عدد الطلاب × المدة (من لوحة الإدارة) ---------- */
const kidsLbl = n => n === 1 ? 'طالب واحد' : n === 2 ? 'طالبان' : n + ' طلاب';
function mxDays(c) { return c.dur && c.dur.t === 'days' ? c.dur.days : Math.max(1, Math.ceil((c.end - Date.now()) / 864e5)); }
function matrixView(M, st, onChange, opts = {}) {
  const w = el('div', { class: 'mx' });
  const draw = () => { w.innerHTML = ''; const max = M.rows.length; st.n = Math.min(Math.max(1, st.n || 1), max);
    if (!opts.fixedN) { const ch = el('div', { class: 'mx-n' }); for (let i = 1; i <= max; i++) ch.append(el('button', { class: st.n === i ? 'on' : '', 'aria-pressed': String(st.n === i), onclick: () => { st.n = i; draw(); onChange(st); } }, el('b', { text: String(i) }), el('small', { text: i === 1 ? 'طالب' : i === 2 ? 'طالبان' : 'طلاب' })));
      w.append(el('div', { class: 'mx-h', text: opts.kidsTitle || 'كم طالباً تريد أن تشترك له؟' }), ch); }
    const row = M.rows[st.n - 1] || [];
    const cells = M.cols.map((c, j) => ({ c, j, price: Number(row[j]) || 0, days: mxDays(c) })).filter(x => x.price > 0);
    const ref = cells.find(x => x.days <= 7) || cells[0]; const refDay = ref ? ref.price / ref.days : 0;
    cells.forEach(x => { x.perDay = x.price / x.days; x.save = refDay ? Math.round((1 - x.perDay / refDay) * 100) : 0; });
    const best = cells.reduce((a, x) => (!a || x.perDay < a.perDay ? x : a), null), pop = cells.find(x => x.c.id === 'm1') || cells[1];
    if (!st.col || !cells.some(x => x.c.id === st.col)) st.col = (pop || cells[0] || {}).c && (pop || cells[0]).c.id;
    w.append(el('div', { class: 'mx-h', text: opts.durTitle || 'اختر المدة' }));
    const list = el('div', { class: 'mx-d' });
    cells.forEach(x => { const on = st.col === x.c.id;
      list.append(el('button', { class: 'mx-c' + (on ? ' on' : '') + (x === best ? ' best' : ''), 'aria-pressed': String(on), onclick: () => { st.col = x.c.id; draw(); onChange(st, true); } },
        x === best && cells.length > 1 ? el('span', { class: 'rib g', text: '💎 الأوفر' }) : x === pop ? el('span', { class: 'rib', text: '⭐ مقترح' }) : null,
        el('span', { class: 'rd' }),
        el('span', { class: 'tx' }, el('b', { text: x.c.name }), el('small', { text: x.c.dur.t === 'days' ? (x.days + ' يوماً من يوم الدفع') : ('حتى ' + fmtDate(x.c.end)) }),
          el('small', { class: 'pd', text: '≈ ' + (Math.round(x.perDay * 100) / 100) + ' د.ل في اليوم' + (st.n > 1 ? ' · ' + (Math.round(x.price / st.n * 10) / 10) + ' د.ل للطالب' : '') })),
        el('span', { class: 'pr' }, el('b', { text: String(x.price) }), el('small', { text: 'د.ل' }), x.save >= 5 ? el('em', { text: 'وفّر ' + x.save + '%' }) : null))); });
    w.append(list); };
  draw(); return w;
}
const mxPick = (M, st) => { const j = M.cols.findIndex(c => c.id === st.col); const price = j >= 0 ? Number((M.rows[st.n - 1] || [])[j]) || 0 : 0; const c = M.cols[j];
  return price > 0 ? { id: 'mx' + st.n + '_' + c.id, price, name: kidsLbl(st.n) + ' — ' + c.name, col: c, n: st.n, dur: c.dur, end: c.end, base: 'parent_all', mx: true } : null; };
ACC.matrixView = matrixView; ACC.mxPick = mxPick;
function renderSubscribe() {
  if (ACC.co) { const s = page('الاشتراك', '', 'who'); s.append(el('div', { class: 'feedback info', text: 'الاشتراك يتم من حساب ولي الأمر الأساسي، ويشمل الأبناء عندك تلقائياً.' })); return; }
  if (ACC.kid) { const s = page('الاشتراك', '', 'home'); s.append(el('div', { class: 'feedback info', text: 'هذا الدرس يحتاج اشتراكاً. اطلب من ولي أمرك أن يشترك لك من حسابه، وسيفتح عندك مباشرة.' })); return; }
  const logged = !!ACC.user && !(ACC.user.isAnonymous && !ACC.kid);
  const s = page('الاشتراك', 'اختر الباقة وادفع — دقيقة واحدة', D.App.after && D.App.after !== 'subscribe' ? D.App.after : 'home');
  const U = n => 'img/ui/' + n + '.webp';
  s.append(el('div', { class: 'kx-subhero' }, el('div', { class: 'bgx' }), el('img', { class: 'k1', src: U('k2'), alt: '' }), el('img', { class: 'k2', src: U('k3'), alt: '' }),
    el('div', { class: 'tx' }, el('span', { class: 'cap', text: '⭐ اشتراك المجتهد' }), el('h2', { text: 'افتح المنصة كاملة لأبنائك' }),
      el('p', { text: 'كل دروس المنهج الليبي بالصوت والصورة، من الصف الأول الأساسي حتى الأول الثانوي' }))));
  s.append(el('div', { class: 'kx-ben' }, ...[['q_learn', 'كل الدروس', 'بالصوت والصورة'], ['q_review', 'تمارين واختبارات', 'تصحيح فوري'], ['n_ach', 'تقارير لولي الأمر', 'بالدقيقة والنسبة'], ['q_comp', 'مسابقات وأوسمة', 'تحفيز يومي']]
    .map(([im, t, sm]) => el('div', {}, el('img', { src: U(im), alt: '', loading: 'lazy' }), el('b', { text: t }), el('small', { text: sm })))));
  if (logged && ACC.profile) { const mine = ACC.subs.filter(subApplies); if (mine.length) s.append(el('div', { class: 'feedback ok', text: '✓ عندك اشتراك فعّال: ' + mine.map(x => subName(x) + ' (حتى ' + fmtDate(x.end.toMillis()) + ')').join('، ') })); }
  const pend = store.get('pend_pay', null);
  const obR = (store.get('ob', null) || {}).role;
  let who = ACC.profile ? ACC.profile.role : (pend && pend.who) || (obR === 'student' ? 'student' : obR === 'parent' || obR === 'teacher' ? 'parent' : store.get('sub_who', 'parent'));
  const box = el('div', { class: 'stack' }), msg = el('div');
  let plans = null, pl = null, grade = (pend && pend.grade) || null, subject = (pend && pend.subject) || null;
  const kidsN = (ACC.profiles || []).filter(p => p.id !== 'me' && String(p.grade || '') !== 'k').length; // أطفال التمهيدي مجانيون مع أي باقة ولا يُحسبون
  const kidsK = (ACC.profiles || []).filter(p => p.id !== 'me' && String(p.grade || '') === 'k'); let spKid = kidsK.length === 1 ? kidsK[0].id : null;
  const nameIn = el('input', { class: 'tinput', placeholder: 'اسمك (ولي الأمر أو الطالب)', 'aria-label': 'الاسم', value: (ACC.user && ACC.user.displayName) || '' });
  let M = null, SP = [], spOn = null; const mst = { n: 0, col: null };
  /* باقات صف ثابت (التمهيدي): تظهر أعلى جدول الأسعار، وتظهر أولاً لمن جاء من صفحات التمهيدي أو عنده ابن في التمهيدي */
  const spFirst = () => /(^|-)k(-|$)|^gk/.test(String(D.App.after || '')) || (ACC.profiles || []).some(p => String(p.grade) === 'k');
  const spCards = () => { if (!SP.length) return null; const w = el('div', { class: 'stack', style: 'gap:8px' });
    if (ACC.preFree && ACC.preFree()) { w.append(el('div', { class: 'feedback ok', text: '🧸 التمهيدي مجاني لكل أطفالك ضمن اشتراكك الحالي — أضفهم من «أبنائي» ويُفتح لهم مباشرة.' })); return w; }
    SP.forEach(p => w.append(el('button', { class: 'kx-plan' + (spOn === p ? ' on' : ''), style: 'width:100%', onclick: () => { spOn = spOn === p ? null : p; if (spOn) { AXe('plan_select', { plan: p.id, price: p.price, who }); pl = p; grade = p.grade; } else { pl = null; grade = null; } store.set('pend_pay', null); draw(); setTimeout(() => { const t = box.querySelector('.kx-pay'); t && t.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60); } },
      el('span', { class: 'rib', text: '🧸 الروضة' }), el('span', { class: 'rd' }),
      el('span', { class: 'tx' }, el('b', { text: p.name }), p.desc ? el('small', { text: p.desc }) : null, el('span', { class: 'du', text: '⏳ ' + ((p.dur || {}).t === 'days' ? p.dur.days + ' يوماً من يوم الدفع' : durLabel(p)) })),
      el('span', { class: 'pr' }, el('b', { text: String(p.price) }), el('small', { text: 'دينار' })))));
    return w; };
  const drawMx = () => {
    if (!mst.n) { const pm = pend && /^mx(\d+)_(\w+)$/.exec(pend.plan || ''); if (pm) { mst.n = +pm[1]; mst.col = pm[2]; } else mst.n = who === 'student' ? 1 : Math.max(1, kidsN || ((store.get('ob', null) || {}).n | 0) || 1); }
    if (who === 'student') mst.n = 1;
    if (ACC.profile && ACC.profile.role === 'student') box.append(el('div', { class: 'feedback info' }, 'حسابك مسجّل كـ«طالب»، فالاشتراك لك وحدك. أنت ولي أمر وتريد الاشتراك لأبنائك؟ ', el('a', { href: '#account', text: 'غيّر نوع الحساب ←' })));
    if (!drawMx._seen || drawMx._seen !== who) { drawMx._seen = who; AXe('plans_view', { plans: ['matrix'], who, logged: logged ? 1 : 0 }); }
    box.append(matrixView(M, mst, (x, picked) => { if (picked) { const p = mxPick(M, mst); p && AXe('plan_select', { plan: p.id, price: p.price, who }); } store.set('pend_pay', null); draw(); }, { fixedN: who === 'student', kidsTitle: kidsN ? 'عدد الطلاب (عندك ' + kidsN + ' في الحساب)' : 'كم طالباً تريد أن تشترك له؟' }));
    pl = mxPick(M, mst); if (!pl) return;
    if (who !== 'student' && kidsN > mst.n) { box.append(el('div', { class: 'feedback info', text: 'عندك ' + kidsN + ' أبناء في الحساب. اختر ' + kidsLbl(kidsN) + ' أو أكثر ليشملهم الاشتراك.' })); return; }
    box.append(el('div', { class: 'mx-inc' }, el('b', { text: '✅ يشمل:' }), el('span', { text: who === 'student' ? 'كل مواد صفّك ودروسه بالصوت والصورة، والتمارين والاختبارات، والمسابقات.' : 'كل الصفوف والمواد لـ' + kidsLbl(mst.n) + '، لكل طالب ملفه وتقريره، وربط هاتفه، والجدول والتحكم. 🧸 والتمهيدي مجاني لكل أطفالك طوال مدة الاشتراك.' })));
    if (who === 'student') { const me = (ACC.profiles || []).find(p => p.id === 'me'); if (me && me.grade && !grade) grade = String(me.grade);
      if (!me || !me.grade) { const w = el('div', { class: 'gpick' }); GRADES.forEach(([g, n]) => w.append(el('button', { class: 'btn ghost sm' + (String(grade) === String(g) ? ' on' : ''), text: n, onclick: () => { grade = g; draw(); } }))); box.append(el('div', { class: 'kx-h kx-step', text: 'في أي صف أنت؟' }), w); if (!grade) return; } }
    payArea();
  };
  const draw = () => {
    box.innerHTML = '';
    if (!plans && !M) { box.append(el('span', { class: 'note', text: 'جارٍ تحميل الباقات…' })); return; }
    if (spOn) { box.append(spCards(), el('div', { class: 'mx-inc' }, el('b', { text: '✅ يشمل:' }), el('span', { text: 'كل دروس التمهيدي (الأرقام، الحروف العربية، الحروف الإنجليزية) بالصوت والصورة والألعاب، لطفل واحد. 💡 مع أي باقة من باقات المنصة يكون التمهيدي مجانياً لكل أطفالك.' })));
      if (kidsK.length > 1 && who !== 'student') { const w = el('div', { class: 'gpick' }); kidsK.forEach(k => w.append(el('button', { class: 'btn ghost sm' + (spKid === k.id ? ' on' : ''), text: (k.avatar || '🙂') + ' ' + k.name, onclick: () => { spKid = k.id; draw(); } }))); box.append(el('div', { class: 'kx-h kx-step', text: 'لأي طفل تشترك؟' }), w); if (!spKid) return; }
      payArea(); return; }
    if (SP.length && spFirst()) box.append(el('div', { class: 'kx-h', text: 'لطفلك في الروضة 👇' }), spCards(), el('div', { class: 'kx-h', text: 'أو باقات المنصة كاملة 👇' }));
    if (M) { if (SP.length && !spFirst()) box.append(spCards()); if (!ACC.profile) box.append(el('div', { class: 'rp-seg kx-who2' }, ...[['parent', '👨‍👩‍👧 لأبنائي'], ['student', '🎒 لنفسي (طالب)']].map(([k, t]) =>
      el('button', { class: who === k ? 'on' : '', text: t, onclick: () => { who = k; store.set('sub_who', k); grade = null; mst.n = 0; draw(); } })))); drawMx(); return; }
    if (!ACC.profile) box.append(el('div', { class: 'rp-seg kx-who2' }, ...[['parent', '👨‍👩‍👧 لأبنائي'], ['student', '🎒 لنفسي (طالب)']].map(([k, t]) =>
      el('button', { class: who === k ? 'on' : '', text: t, onclick: () => { who = k; store.set('sub_who', k); pl = null; grade = null; subject = null; draw(); } }))));
    const mineP = plans.filter(p => (BASE_ROLES[p.base] || []).includes(who));
    if (!mineP.length) { box.append(el('div', { class: 'feedback info', text: 'لا توجد باقات متاحة حالياً. عُد قريباً.' })); return; }
    if (!pl && pend) { pl = mineP.find(p => p.id === pend.plan) || null; }
    const pg = el('div', { class: 'kx-plans' });
    const best = mineP.find(p => p.base === 'parent_all' && (p.dur || {}).t !== 'days') || mineP.find(p => (p.dur || {}).t !== 'days');
    if (!draw._seen || draw._seen !== who) { draw._seen = who; AXe('plans_view', { plans: mineP.map(p => p.id), who, logged: logged ? 1 : 0 }); }
    mineP.forEach(p => pg.append(el('button', { class: 'kx-plan' + (pl === p ? ' on' : '') + (p === best ? ' best' : ''), 'aria-pressed': String(pl === p), onclick: () => { if (pl !== p) AXe('plan_select', { plan: p.id, price: p.price, who }); pl = p; grade = null; subject = null; store.set('pend_pay', null); draw(); setTimeout(() => { const t = box.querySelector('.kx-step,.kx-pay'); t && t.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60); } },
      p === best ? el('span', { class: 'rib', text: '🔥 الأكثر طلباً' }) : null, el('span', { class: 'rd' }),
      el('span', { class: 'tx' }, el('b', { text: (BASE_ICON[p.base] || '⭐') + ' ' + p.name }), p.desc ? el('small', { text: p.desc }) : null, el('span', { class: 'du', text: '⏳ ' + durLabel(p) }),
        perKid(p) ? el('span', { class: 'du', style: 'color:#1b7f3a;font-weight:800', text: '💡 ≈ ' + perKid(p).v + ' د.ل للطالب ' + perKid(p).per + ' عند ' + perKid(p).k + ' أبناء' }) : null),
      el('span', { class: 'pr' }, el('b', { text: String(p.price) }), el('small', { text: 'دينار' })))));
    box.append(el('div', { class: 'kx-h', text: 'اختر الباقة 👇' }), pg);
    if (!pl) { box.append(el('p', { class: 'note', style: 'text-align:center', text: 'اضغط على أي باقة لترى ما تشمله بالتفصيل. السعر المكتوب هو السعر الكامل للباقة.' })); return; }
    box.append(planDetails(pl));
    const isParent = ['parent_grade', 'parent_all'].includes(pl.base);
    if (isParent && pl.kids && pl.kids < 5 && kidsN > pl.kids) { box.append(el('div', { class: 'feedback info', text: 'هذه الباقة ' + (pl.kids === 2 ? 'لابنين' : 'لـ' + pl.kids + ' أبناء') + ' فقط، وعندك ' + kidsN + '. اختر باقة العائلة.' })); return; }
    const AG = (() => { if (pl.base === 'parent_grade') { const k = [...new Set((ACC.profiles || []).filter(p => p.id !== 'me' && p.grade).map(p => String(p.grade)))]; return k.length ? k : null; }
      const me = (ACC.profiles || []).find(p => p.id === 'me'); if (who === 'student' && me && me.grade) return [String(me.grade)]; return null; })();
    if (AG && AG.length === 1 && !grade) grade = AG[0];
    const needG = ['student_subject', 'student_grade', 'parent_grade'].includes(pl.base);
    if (needG) { const w = el('div', { class: 'gpick' }); GRADES.filter(([g]) => !AG || AG.includes(String(g))).forEach(([g, n]) => w.append(el('button', { class: 'btn ghost sm' + (String(grade) === String(g) ? ' on' : ''), text: n, onclick: () => { grade = g; subject = null; draw(); setTimeout(() => { const t = box.querySelector('.kx-pay,.kx-sbj'); t && t.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60); } })));
      box.append(el('div', { class: 'kx-h kx-step', text: isParent ? 'في أي صف ابنك؟' : 'في أي صف أنت؟' }), w); }
    if (pl.base === 'student_subject' && grade) { const w = el('div', { class: 'gpick kx-sbj' }); subjectsOf(grade).forEach(x => w.append(el('button', { class: 'btn ghost sm' + (subject === x.id ? ' on' : ''), text: x.name, onclick: () => { subject = x.id; draw(); } }))); box.append(el('div', { class: 'kx-h', text: 'أي مادة؟' }), w); }
    const ready = pl.base === 'parent_all' || (pl.base === 'student_subject' ? grade && subject : !!grade);
    if (!ready) return;
    if (logged && ACC.profile) {
      const isDays = (pl.dur || {}).t === 'days', want = pl.base === 'student_subject' ? { g: [grade], s: [subject] } : pl.base === 'parent_all' ? { g: ['*'], s: ['*'] } : { g: [grade], s: ['*'] };
      const kidIds = ACC.profiles.filter(p => p.id !== 'me').map(p => p.id), forKids = isParent;
      const inc = (have, w) => (have || []).includes('*') || w.every(v => (have || []).includes(v));
      const cov = ACC.subs.find(x => { if (x.kind === 'trial') return false; if (isDays && x.plan === pl.id) return false; const sc = x.scope || {}; if (sc.teacherOnly) return false;
        const whoOk = sc.any || (forKids ? (sc.kids && (!sc.kidIds || kidIds.every(k => sc.kidIds.includes(k)))) : (sc.self || (!sc.kids && ACC.profile.role === 'student')));
        return whoOk && inc(sc.grades, want.g) && (sc.any || inc(sc.subjects, want.s)) && x.end.toMillis() >= pl.end - 864e5; });
      if (cov) { box.append(el('div', { class: 'feedback ok', text: '✓ أنت مشترك بالفعل في «' + subName(cov).replace(/^\S+\s/, '') + '» حتى ' + fmtDate(cov.end.toMillis()) + '، وهو يشمل ما اخترته. لا حاجة لاشتراك جديد.' })); return; }
    }
    payArea();
  };
  const payArea = () => {
    const d = pl.dur || {}, endTxt = pl.mx ? (d.t === 'days' ? 'المدة ' + d.days + ' يوماً من يوم الدفع.' : 'صالح حتى ' + fmtDate(pl.end) + '.') : d.t === 'days' ? 'المدة ' + durLabel(pl) + ' من يوم الدفع.' : 'صالح ' + durLabel(pl) + '.';
    const gname = grade ? (GRADES.find(([g]) => String(g) === String(grade)) || [, ''])[1] : '';
    box.append(el('div', { class: 'paybox kx-pay' },
      el('div', { class: 'sum' }, el('span', {}, el('small', { text: 'الباقة' }), el('b', { text: pl.name + (gname && !pl.grade ? ' · ' + gname : '') })), el('span', { class: 'tot' }, el('small', { text: 'المبلغ' }), el('b', { text: pl.price + ' د.ل' }))),
      el('span', { class: 'note', text: endTxt }),
      logged && !ACC.profile ? el('div', { class: 'stack', style: 'gap:4px' }, el('b', { text: 'ما اسمك؟' }), nameIn) : null,
      el('div', { class: 'ways' }, ...['سداد', 'ادفع لي', 'موبي كاش', 'معاملات', 'يسر باي', 'صحارى باي'].map(t => el('span', { text: t }))),
      payBtn, msg,
      el('p', { class: 'note', style: 'margin:0;font-size:11.5px;text-align:center' }, 'بالضغط على «ادفع» أنت توافق على ', el('a', { href: '#privacy', text: 'الشروط' }), '. يتفعّل الاشتراك تلقائياً بعد الدفع.')));
    payBtn.textContent = logged ? '🔒 ادفع ' + pl.price + ' د.ل الآن' : '🔒 سجّل وادفع ' + pl.price + ' د.ل';
  };
  const payBtn = el('button', { class: 'btn sun paybig', onclick: async () => {
    msg.innerHTML = ''; AXe('pay_click', { plan: pl.id, price: pl.price, logged: logged ? 1 : 0, g: grade || '' });
    if (!logged) { store.set('pend_pay', { plan: pl.id, grade, subject, who }); D.App.after = 'subscribe'; go('login'); return; }
    payBtn.disabled = true;
    try {
      if (!ACC.profile) { let nm = nameIn.value.trim(); if (nm.length < 2) nm = defName('parent');
        const u = ACC.user; const data = { name: nm, role: who, phone: phoneOf(u) || u.phoneNumber || null, email: phoneOf(u) ? null : (u.email || null), createdAt: serverTimestamp() };
        { const ob = obData(); if (ob) data.ob = ob; }
        await saveNewProfile(data); try { await updateProfile(u, { displayName: nm }); } catch (e) {}
        ACC.profile = data; AXe('signup_done', { role: who, g: grade || '', via: 'pay' }); await claimRef();
        if (who === 'student') { await setDoc(pref('me'), { name: nm, grade: grade || null, avatar: AVATARS[0], createdAt: serverTimestamp() }); await loadProfiles(); await setActive('me'); } else ACC.profiles = []; }
      fbk(msg, 'info', 'جارٍ فتح صفحة الدفع…');
      const r = await call('createOrder', { plan: pl.id, kind: pl.base, grade, subject, kid: pl.grade ? spKid || undefined : undefined, force: payBtn._force ? true : undefined }); payBtn._force = false;
      store.set('pend_pay', null); store.set('last_order', r.orderId); AXe('pay_redirect', { plan: pl.id, oid: r.orderId, amt: r.amount }); if (window.AX) await AX.flush(); location.href = r.url;
    } catch (e) { AXe('pay_error', { plan: pl.id, code: String(e.code || 'x').slice(0, 40), msg: String(fnErr(e)).slice(0, 80) }); payBtn.disabled = false;
      const pm = /^PENDING:([A-Za-z0-9]+):(.*)$/s.exec(String(e && e.message || ''));
      if (pm) { msg.innerHTML = ''; msg.append(el('div', { class: 'feedback bad', text: '⚠️ ' + pm[2] }),
        el('div', { class: 'row', style: 'gap:8px;flex-wrap:wrap;margin-top:8px' },
          el('button', { class: 'btn sun', text: '✅ دفعت بالفعل — تحقّق من اشتراكي', onclick: () => go('paid-' + pm[1]) }),
          el('button', { class: 'btn ghost', text: 'لم يُخصم مني شيء — دفع جديد', onclick: () => { if (!confirm('تأكد من رصيدك أولاً: إذا خُصم منك المبلغ فلا تدفع مرة أخرى.\n\nهل أنت متأكد أنه لم يُخصم منك شيء؟')) return; payBtn._force = true; payBtn.click(); } })));
        return; }
      fbk(msg, 'bad', fnErr(e)); } } });
  s.append(box);
  draw();
  call('getPlans', {}).then(r => { plans = r.plans || []; SP = r.special || []; if (pend && pend.plan) { const sp = SP.find(p => p.id === pend.plan); if (sp) { spOn = sp; pl = sp; grade = sp.grade; } } M = r.matrix && r.matrix.on && r.matrix.cols.length ? r.matrix : null; draw(); if (pend && pl) setTimeout(() => { const t = box.querySelector('.kx-pay'); t && t.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 100); }).catch(e => fbk(msg, 'bad', fnErr(e)));
}

/* ---------- back from MyPay ---------- */
function payHelp(orderId) {
  return el('div', { class: 'card', style: 'margin-top:12px;border:2px solid #f59e0b' },
    el('b', { text: '⚠️ إذا خُصم منك المبلغ فلا تدفع مرة أخرى' }),
    el('p', { class: 'note', text: 'طلبك محفوظ برقمه أدناه. أرسل لنا تذكرة من «المساعدة» (يُرفق رقم الطلب تلقائياً) ونفعّل اشتراكك يدوياً بعد التأكد من الدفع.' }),
    el('div', { class: 'code', dir: 'ltr', style: 'font-weight:800;word-break:break-all', text: orderId }),
    el('div', { class: 'row', style: 'gap:8px;flex-wrap:wrap' },
      el('button', { class: 'btn ghost', text: '📋 نسخ رقم الطلب', onclick: async (ev) => { try { await navigator.clipboard.writeText(orderId); ev.target.textContent = '✓ نُسخ'; } catch (e) {} } }),
      el('button', { class: 'btn sun', text: '✉️ أرسل تذكرة دعم', onclick: () => { store.set('last_order', orderId); store.set('help_ctx', 'paid'); ACC.helpOpt = { cat: 'pay', focus: true }; go('help'); } }),
      el('button', { class: 'btn ghost', text: '🔄 إعادة التحقق', onclick: () => renderPaid(orderId, false) })));
}
function renderPaid(orderId, cancelled) {
  const s = page('نتيجة الدفع', '', 'home');
  const st = el('div'); s.append(st); AXe(cancelled ? 'pay_cancel' : 'pay_return', { oid: orderId }, orderId);
  if (!ACC.user) { fbk(st, 'info', 'سجّل الدخول بنفس الحساب لنتأكد من الدفع.'); s.append(payHelp(orderId)); return; }
  // حتى عند الرجوع من «الإلغاء» نتحقق أولاً: بعض البوابات ترجع لرابط الإلغاء رغم نجاح الدفع
  fbk(st, 'info', cancelled ? '⏳ نتحقق من حالة الدفع…' : '⏳ جارٍ تأكيد الدفع… لا تغلق الصفحة.');
  let n = 0;
  const tick = async () => {
    try { const g = await getDoc(doc(db, 'matGrants', orderId)).catch(() => null);
      if (g && g.exists()) { D.cheer && D.cheer('win'); AXe('pay_confirmed', { oid: orderId, k: 'mat' }, orderId); fbk(st, 'ok', '🎉 تم الدفع وفُتحت لك المواد حتى ' + fmtDate(g.data().until.toMillis()) + '.'); s.append(el('button', { class: 'btn sun', text: '📦 افتح مكتبتي وحمّل الملفات ←', onclick: () => go('matshop') })); return; } } catch (e) {}
    try { const d = await getDoc(doc(db, 'subscriptions', orderId));
      if (d.exists()) { await loadSubs(); D.cheer && D.cheer('win'); AXe('pay_confirmed', { oid: orderId }, orderId); fbk(st, 'ok', '🎉 تم الدفع وتفعيل اشتراكك حتى ' + fmtDate(d.data().end.toMillis()) + '.');
        if (isAdult() && !kidsOf().length) s.append(el('div', { class: 'feedback info', text: 'خطوة أخيرة: أضف أسماء أبنائك وصفوفهم ليبدؤوا الدراسة.' }), el('button', { class: 'btn sun', text: '👨‍👩‍👧 أضف أبنائي ←', onclick: () => go('kids') }));
        else s.append(el('button', { class: 'btn sun', text: 'ابدأ التعلّم ←', onclick: () => go('home') })); return; }
    } catch (e) {}
    if (++n < (cancelled ? 4 : 30)) setTimeout(tick, 3000);
    else if (cancelled) { fbk(st, 'info', 'لم تكتمل عملية الدفع ولم يُخصم شيء على حد علمنا.'); s.append(payHelp(orderId), el('button', { class: 'btn sun', style: 'margin-top:10px', text: 'العودة إلى الباقات ←', onclick: () => go('subscribe') })); }
    else { AXe('pay_unconfirmed', { oid: orderId }, orderId); fbk(st, 'bad', 'لم يصلنا تأكيد الدفع من البوابة بعد. قد يتأخر التأكيد قليلاً، ويتفعّل اشتراكك تلقائياً عند وصوله.'); s.append(payHelp(orderId)); }
  };
  tick();
}

/* ---------- admin dashboard ---------- */
const ROLE_AR = { student: 'طالب', parent: 'ولي أمر', teacher: 'معلم' };
/* ---------- admin: open / close grades, subjects, lessons; maintenance; open-for-all day ---------- */
async function loadAccess() { try { const d = await getDoc(doc(db, 'config', 'access')); ACC.access = d.exists() ? d.data() : {}; } catch (e) { ACC.access = ACC.access || {}; } }
function accessBox() {
  const A = JSON.parse(JSON.stringify(ACC.access || {})); ['closed', 'subsOnly', 'extraFree', 'regFree', 'intro'].forEach(k => A[k] = new Set(A[k] || [])); A.maint = A.maint || { on: false, msg: '' };
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '🔐 فتح وإغلاق المحتوى' }),
    el('span', { class: 'note', text: 'لكل صف أو مادة أو وحدة أو درس: «عادي» (حسب الاشتراك)، أو «مجاني» للجميع حتى بدون تسجيل، أو «للمسجلين» مجاناً لمن عنده حساب فقط، أو «للمشتركين» فقط، أو «مغلق» مؤقتاً. الإعداد الأدق يغلب (الدرس قبل الوحدة قبل المادة قبل الصف)، والمغلق يغلب الجميع. ولي الأمر يستطيع تقييد أبنائه داخل المتاح فقط ولا يفتح ما أغلقته الإدارة.' }));
  const msg = el('div'); const body = el('div', { class: 'stack' });
  const mOn = el('input', { type: 'checkbox', checked: A.maint.on ? '' : null }), mMsg = el('input', { value: A.maint.msg || '', placeholder: 'رسالة الصيانة (اختياري)' });
  const oAll = el('input', { type: 'checkbox', checked: A.openAll ? '' : null });
  box.append(el('label', { class: 'sndrow' }, oAll, el('span', {}, el('b', { text: '🎉 افتح المنصة كاملة مجاناً للجميع' }), el('small', { class: 'note', text: 'مثلاً يوم الجمعة أو أيام العروض. (يحتاج الزائر تسجيل الدخول لفتح الدروس المدفوعة)' }))),
    el('label', { class: 'sndrow' }, mOn, el('span', {}, el('b', { text: '🛠️ إغلاق كامل للصيانة' }), el('small', { class: 'note', text: 'يرى الجميع صفحة صيانة، ما عدا المدير.' }))), mMsg);
  const state = k => A.closed.has(k) ? 'closed' : A.subsOnly.has(k) ? 'subs' : A.extraFree.has(k) ? 'free' : A.regFree.has(k) ? 'reg' : 'open';
  const setState = (k, v) => { ['closed', 'subsOnly', 'extraFree', 'regFree'].forEach(x => A[x].delete(k)); if (v === 'closed') A.closed.add(k); if (v === 'subs') A.subsOnly.add(k); if (v === 'free') A.extraFree.add(k); if (v === 'reg') A.regFree.add(k); };
  const OPTS = [['open', 'عادي'], ['free', 'مجاني للجميع'], ['reg', 'للمسجلين'], ['subs', 'للمشتركين'], ['closed', 'مغلق']];
  const picker = (k, redraw) => { const w = el('div', { class: 'accpick' }); OPTS.forEach(([v, t]) => w.append(el('button', { class: 'btn ghost sm acc-' + v + (state(k) === v ? ' on' : ''), text: t, onclick: () => { setState(k, v); redraw(); } }))); return w; };
  const gsel = el('select', { class: 'qsel' }, ...GRADES.map(([g, n]) => el('option', { value: g, text: 'الصف ' + n })));
  const draw = () => { body.innerHTML = ''; const g = gsel.value; const subs = (D.App.catalog && D.App.catalog.grades[g]) || [];
    body.append(el('div', { class: 'accrow head' }, el('b', { text: 'الصف ' + gradeName(g) + ' كاملاً' }), picker('g' + g, draw)));
    subs.forEach(sb => { const k = 'g' + g + '-' + sb.id; const row = el('div', { class: 'accrow' }, el('span', {}, el('b', { text: sb.name }), el('button', { class: 'linkbtn', text: sb._accOpen ? '▲ إخفاء الدروس' : '▼ الدروس', onclick: () => { sb._accOpen = !sb._accOpen; draw(); } })), picker(k, draw));
      body.append(row);
      if (sb._accOpen) { const lw = el('div', { class: 'ctrl-list' });
        (sb.books || [{ units: sb.units }]).forEach((b, bi) => (b.units || []).forEach((u, ui) => { const rl = u.lessons.filter(l => l.ready); if (!rl.length) return;
          lw.append(el('div', { class: 'accrow', style: 'background:var(--paper)' }, el('b', { text: '📂 ' + (u.title || 'الوحدة ' + (ui + 1)) }), picker('u-' + g + '-' + sb.id + '-' + bi + '-' + ui, draw)));
          rl.forEach(l => lw.append(el('div', { class: 'accrow sm' }, el('span', { text: l.title }), picker('l-' + l.id, draw)))); }));
        body.append(lw); } });
    const cnt = A.closed.size + A.subsOnly.size + A.extraFree.size + A.regFree.size; body.append(el('span', { class: 'note', text: 'إعدادات خاصة مفعّلة: ' + cnt }));
  };
  gsel.addEventListener('change', draw);
  // الدروس التعريفية المجانية: أي درس من أي صف ومادة، مستقلة عن ترتيب المنهج
  const intro = el('div', { class: 'stack', style: 'gap:6px' });
  const drawIntro = () => { intro.innerHTML = ''; const c = D.App.catalog;
    intro.append(el('b', { text: '🎁 الدروس التعريفية المجانية (' + A.intro.size + ')' }), el('span', { class: 'note', text: 'دروس تختارها للتعريف بالمنصة: تُفتح مجاناً للجميع حتى بدون تسجيل، من أي صف أو مادة، ولا يُشترط أن تكون الأولى في المنهج.' }));
    [...A.intro].forEach(id => { const f = D.findLesson(id); intro.append(el('div', { class: 'accrow sm' }, el('span', { text: f ? f.lesson.title + ' — ' + f.subject.name + ' — الصف ' + gradeName(f.grade) : id }), el('button', { class: 'btn ghost sm', text: '✕ إزالة', onclick: () => { A.intro.delete(id); drawIntro(); } }))); });
    const ig = el('select', { class: 'qsel' }, el('option', { value: '', text: '— الصف —' }), ...GRADES.filter(([g]) => c && c.grades[g]).map(([g, n]) => el('option', { value: g, text: 'الصف ' + n })));
    const is = el('select', { class: 'qsel' }), il = el('select', { class: 'qsel' });
    const fillS = () => { is.innerHTML = ''; il.innerHTML = ''; ((c && c.grades[ig.value]) || []).forEach(sb => is.append(el('option', { value: sb.id, text: sb.name }))); fillL(); };
    const fillL = () => { il.innerHTML = ''; const sb = ((c && c.grades[ig.value]) || []).find(x => x.id === is.value); if (!sb) return; (sb.books || [{ units: sb.units }]).forEach(b => (b.units || []).forEach(u => u.lessons.forEach(l => { if (l.ready && !A.intro.has(l.id)) il.append(el('option', { value: l.id, text: l.title })); }))); };
    ig.onchange = fillS; is.onchange = fillL;
    intro.append(el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, ig, is, il, el('button', { class: 'btn ghost sm', text: '+ أضف درساً تعريفياً', onclick: () => { if (il.value) { A.intro.add(il.value); drawIntro(); } } }))); };
  setTimeout(drawIntro, 0);
  box.append(el('b', { text: 'اختر الصف:' }), gsel, body, el('div', { class: 'panel', style: 'border:2px dashed #ffc98a' }, intro), el('button', { class: 'btn sun', text: '💾 حفظ الإعدادات', onclick: async e => { e.target.disabled = true;
    try { await call('adminSetAccess', { maint: { on: mOn.checked, msg: mMsg.value }, openAll: oAll.checked, closed: [...A.closed], subsOnly: [...A.subsOnly], extraFree: [...A.extraFree], regFree: [...A.regFree], intro: [...A.intro] });
      await loadAccess(); fbk(msg, 'ok', '✓ حُفظت. تظهر للمستخدمين عند فتح المنصة أو تحديثها.'); } catch (x) { fbk(msg, 'bad', fnErr(x)); } e.target.disabled = false; } }), msg);
  setTimeout(draw, 0); return box;
}
/* ---------- admin: cloud voice (Google Chirp HD) — on/off, voice per stage, speed, audition ---------- */
/* ===== اختيار المدرّس المفضّل: ولي الأمر (لكل ابن) أو المستخدم نفسه يختار صوت مدرّس من قائمة المدير ===== */
const TV_URL = 'https://europe-west1-mujtahid-810d7.cloudfunctions.net/tts'; let tvAudio = null;
const TV_FEM = /-(Achernar|Aoede|Autonoe|Callirrhoe|Despina|Erinome|Gacrux|Kore|Laomedeia|Leda|Pulcherrima|Sulafat|Vindemiatrix|Zephyr)$/;
const tvCfg = () => (ACC.access || {}).tts || {};
const tvList = st => { const t = tvCfg(); return t.on && t.pick !== 'off' ? ((t[st] || {}).t || []) : []; };
const tvCan = () => { const t = tvCfg(); return t.pick !== 'subs' || ACC.isAdmin || ACC.kid || ACC.co || (ACC.hasAnySub && ACC.hasAnySub()); };
const tvName = v => ((tvCfg().names || {})[v] || '').trim();
const tvFem = v => { const n = tvName(v); if (/^(ال)?(أستاذة|استاذة|معلمة|مدرسة|المدرّسة)\s/.test(n)) return true; if (/^(ال)?(أستاذ|استاذ|معلم|مدرس|شيخ)\s/.test(n)) return false; return TV_FEM.test(v); };
const tvPlay = (st, v, btn) => { const n = tvName(v); const fem = tvFem(v);
  const txt = 'مرحباً يا بطل! ' + (n ? 'أنا ' + n + '، ' : '') + (fem ? 'سأكون معلمتك' : 'سأكون معلمك') + ' في دروس المجتهد. هيا نتعلم معاً!';
  const r = (tvCfg()[st] || {}).rate; if (tvAudio) tvAudio.pause();
  tvAudio = new Audio(TV_URL + '?st=' + st + '&v=' + encodeURIComponent(v) + (r ? '&r=' + r : '') + '&k=2&t=' + encodeURIComponent(txt));
  if (btn) { btn.disabled = true; const done = () => { btn.disabled = false; }; tvAudio.onended = done; tvAudio.onerror = done; setTimeout(done, 9000); }
  tvAudio.play().catch(() => { if (btn) btn.disabled = false; }); };
/* st: 'p' (1–6) أو 's' (7–9) · cur: الصوت المختار حالياً · onPick(v) ('' = تلقائي) */
function teacherPick(st, cur, onPick) { const L = tvList(st); if (!L.length) return null; const can = tvCan(); let sel = L.includes(cur) ? cur : '';
  const w = el('div', { class: 'tvgrid' });
  const draw = () => { w.innerHTML = '';
    w.append(el('button', { class: 'tvc' + (!sel ? ' on' : ''), disabled: can ? null : '', onclick: () => { sel = ''; onPick(''); draw(); } },
      el('span', { class: 'tvi', text: '🎲' }), el('span', { class: 'tvt' }, el('b', { text: 'تلقائي' + (!sel ? ' ✓' : '') }), el('small', { text: 'تختار المنصة المدرّس حسب المادة والدرس' }))));
    L.forEach(v => { const n = tvName(v) || (tvFem(v) ? 'معلمة' : 'معلم'); const d = ((tvCfg().descs || {})[v] || '');
      w.append(el('div', { class: 'tvc' + (sel === v ? ' on' : '') + (can ? '' : ' lock'), role: 'button', tabindex: '0', onclick: e => { if (!can || e.target.closest('.tvp')) return; sel = v; onPick(v); draw(); } },
        el('span', { class: 'tvi', text: tvFem(v) ? '👩‍🏫' : '👨‍🏫' }), el('span', { class: 'tvt' }, el('b', { text: n + (sel === v ? ' ✓' : '') }), d ? el('small', { text: d }) : null),
        el('button', { class: 'btn ghost sm tvp', title: 'اسمع صوته', text: '▶', onclick: e => { e.stopPropagation(); tvPlay(st, v, e.currentTarget); } }))); });
    if (!can) w.append(el('div', { class: 'feedback info', style: 'margin:0;grid-column:1/-1' }, '⭐ اختيار المدرّس متاح للمشتركين — يمكنك سماع الأصوات الآن. ', el('a', { href: '#subscribe', text: 'اشترك' }))); };
  draw(); return w; }
/* بطاقة «معلمك المفضّل» في صفحة الحساب: تُحفظ في هذا الجهاز */
function teacherCard(stages) { const st0 = (stages || ['p', 's']).filter(k => tvList(k).length); if (!st0.length) return null;
  const box = el('div', { class: 'kx-card' }, el('div', { class: 'hd' }, el('b', { text: '🎙️ معلمك المفضّل' })),
    el('span', { class: 'note', text: 'اختر الصوت الذي يشرح لك الدروس. اضغط ▶ لتسمع كل مدرّس.' }));
  st0.forEach(k => { if (st0.length > 1) box.append(el('b', { style: 'display:block;margin-top:8px', text: k === 'p' ? 'الصفوف 1–6' : 'الصفوف 7–9' }));
    box.append(teacherPick(k, store.get('tv_' + k, ''), v => { store.set('tv_' + k, v); })); });
  return box; }
function ttsBox() {
  const T0 = (ACC.access || {}).tts || {};
  const stage = (x, oldV, oldR, defV) => { x = x || {}; return { rate: Number(x.rate != null ? x.rate : (oldR != null ? oldR : 0.9)), a: x.a || oldV || defV, b: x.b || '', mode: x.mode || 'single', subj: Object.assign({}, x.subj || {}), t: [...(x.t || [])] }; };
  const C = { on: !!T0.on, p: stage(T0.p, T0.f, T0.rate, 'ar-XA-Chirp3-HD-Aoede'), s: stage(T0.s, T0.m, T0.rate, 'ar-XA-Chirp3-HD-Charon'), dict: (T0.dict || []).map(e => [e[0], e[1]]), names: Object.assign({}, T0.names || {}), descs: Object.assign({}, T0.descs || {}), pick: T0.pick || 'all', cap: { day: (T0.cap || {}).day || 33000, month: (T0.cap || {}).month || 950000 }, cls: { on: !!(T0.cls || {}).on, trial: [...((T0.cls || {}).trial || ['ar-1-l0', 'math-1-c1-l3', 'ar-5-u1-l1', 'ar-8-u1-l1'])] } };
  const stBox = el('div', { class: 'feedback ' + (C.on ? 'ok' : 'info'), text: C.on ? '✅ الصوت الجديد مفعّل الآن في كل الدروس' : '⏸️ الصوت الجديد غير مفعّل بعد — اضغط «تفعيل الصوت الجديد الآن»' });
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '🔊 القراءة الصوتية التلقائية' }),
    el('span', { class: 'note', text: 'صوت Google المختار هو الصوت الرسمي لكل الدروس، حتى لو لم يكن في جهاز الطالب صوت عربي. لكل مرحلة سرعة خاصة وصوتان (مثلاً معلم ومعلمة)، وتختار كيف يُستعملان. يُنشأ صوت كل جملة مرة واحدة ويُحفظ للجميع.' }), stBox);
  const msg = el('div'), body = el('div', { class: 'stack' }); box.append(body, msg);
  const sample = el('textarea', { rows: '2', text: 'أحسنت يا بطل! اسمع جيداً، ثم اضغط على حرف الباء. خمسة في ستة يساوي ثلاثين.' });
  let audio = null;
  const tryV = async (voice, rate, btn) => { btn.disabled = true; fbk(msg, 'info', '⏳ جارٍ التوليد…');
    try { const r = await call('adminTts', { op: 'try', text: sample.value, voice, rate }); msg.innerHTML = '';
      if (audio) audio.pause(); audio = new Audio('data:audio/mpeg;base64,' + r.audio); audio.play(); } catch (e) { fbk(msg, 'bad', fnErr(e)); } btn.disabled = false; };
  const SUBJ = { p: [['ar', 'اللغة العربية'], ['math', 'الرياضيات'], ['sci', 'العلوم'], ['isl', 'التربية الإسلامية'], ['soc', 'الاجتماعيات'], ['civ', 'التربية الوطنية'], ['comp', 'الحاسوب']],
    s: [['ar', 'اللغة العربية'], ['math', 'الرياضيات'], ['sci', 'العلوم'], ['isl', 'التربية الإسلامية'], ['hist', 'التاريخ'], ['geo', 'الجغرافيا'], ['civ', 'التربية الوطنية'], ['comp', 'الحاسوب']] };
  body.append(el('span', { class: 'note', text: 'جارٍ جلب الأصوات…' }));
  box._lazy = () => call('adminTts', { op: 'voices' }).then(r => { body.innerHTML = '';
    /* الأصوات الحديثة (Chirp3-HD) فقط افتراضياً؛ الأصوات القديمة (Wavenet/Neural2/Standard) ثقيلة وآلية فتُخفى إلا عند الطلب */
    const all = r.voices.filter(v => /Chirp3-HD|Chirp-HD|Neural2|Wavenet|Standard/.test(v.name)).sort((a, b) => (/Chirp3/.test(b.name) - /Chirp3/.test(a.name)) || a.name.localeCompare(b.name));
    let showOld = store.get('tts_old', false); const list = [];
    const fillList = () => { list.length = 0; all.filter(v => showOld || /Chirp3-HD/.test(v.name)).forEach(v => list.push(v)); }; fillList();
    const lab = v => v.name.replace('ar-XA-', '').replace('Chirp3-HD-', '') + (v.g === 'FEMALE' ? ' — صوت أنثى' : v.g === 'MALE' ? ' — صوت ذكر' : '');
    const vsel = (val, onch, blank) => { if (val && !list.some(v => v.name === val)) { const o = all.find(v => v.name === val); if (o) list.push(o); } const x = el('select', { class: 'qsel', onchange: e => onch(e.target.value) }, ...(blank ? [el('option', { value: '', text: blank })] : []), ...list.map(v => el('option', { value: v.name, text: lab(v) }))); x.value = val || ''; return x; };
    const setOn = async (v, btn) => { btn.disabled = true;
      try { await call('adminTts', { op: 'cfg', on: v, p: C.p, s: C.s, dict: C.dict, names: C.names, cls: C.cls, descs: C.descs, pick: C.pick, cap: C.cap }); await loadAccess(); C.on = v;
        stBox.className = 'feedback ' + (v ? 'ok' : 'info'); stBox.textContent = v ? '✅ الصوت الجديد مفعّل الآن في كل الدروس' : '⏸️ الصوت الجديد موقوف'; fbk(msg, 'ok', v ? '✓ تم التفعيل. افتح أي درس وجرّب.' : '✓ تم الإيقاف.'); drawOnBtn(); }
      catch (x) { fbk(msg, 'bad', fnErr(x)); } btn.disabled = false; };
    const onWrap = el('div'); const drawOnBtn = () => { onWrap.innerHTML = ''; onWrap.append(C.on ? el('button', { class: 'btn ghost', text: '⏸️ إيقاف الصوت الجديد', onclick: e => setOn(false, e.target) }) : el('button', { class: 'btn sun paybig', text: '✅ تفعيل الصوت الجديد الآن', onclick: e => setOn(true, e.target) })); };
    drawOnBtn();
    /* اسم المدرس لهذا الصوت: يُذكر في ترحيب الدرس («معكم الأستاذة رنا») — اتركه فارغاً بدون اسم */
    const nameIn = v => v ? el('input', { class: 'tinput', value: C.names[v] || '', placeholder: 'اسم المدرس لهذا الصوت (مثل: الأستاذة رنا) — اختياري', oninput: e => { const x = e.target.value.trim(); if (x) C.names[v] = x; else delete C.names[v]; } }) : null;
    const stagePanel = (k, title) => { const S = C[k]; const w = el('div', { style: 'border:1px solid var(--line);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:8px' });
      const draw = () => { w.innerHTML = '';
        const rl = el('b', { text: 'السرعة: ' + S.rate.toFixed(2) + (S.rate < 0.85 ? ' (بطيئة)' : S.rate > 1.05 ? ' (سريعة)' : ' (عادية)') });
        w.append(el('b', { style: 'font-size:1.05rem', text: title }), rl, el('input', { type: 'range', min: '0.65', max: '1.2', step: '0.05', value: String(S.rate), oninput: e => { S.rate = Number(e.target.value); rl.textContent = 'السرعة: ' + S.rate.toFixed(2) + (S.rate < 0.85 ? ' (بطيئة)' : S.rate > 1.05 ? ' (سريعة)' : ' (عادية)'); } }),
          el('span', { class: 'note', text: 'الصوت الأول (الأساسي):' }), el('div', { class: 'row', style: 'gap:6px' }, vsel(S.a, v => { S.a = v; draw(); }), el('button', { class: 'btn ghost sm', text: '▶ اسمع', onclick: e => tryV(S.a, S.rate, e.target) })), nameIn(S.a),
          el('span', { class: 'note', text: 'الصوت الثاني (مثلاً صوت ذكر إذا كان الأول أنثى):' }), el('div', { class: 'row', style: 'gap:6px' }, vsel(S.b, v => { S.b = v; draw(); }, '— بدون صوت ثانٍ —'), el('button', { class: 'btn ghost sm', text: '▶ اسمع', onclick: e => S.b && tryV(S.b, S.rate, e.target) })), S.b ? nameIn(S.b) : null,
          el('span', { class: 'note', text: 'كيف تُستعمل الأصوات في الدروس؟' }));
        [['single', '🎙️ صوت واحد في كل الدروس', 'الصوت الأول فقط'], ['alt', '🔁 تناوب بين الصوتين حسب الدرس', 'درس بصوت المعلم ودرس بصوت المعلمة — كأن الدروس من أكثر من مدرّس'], ['subject', '📚 صوت لكل مادة', 'تختار صوت كل مادة، ويبقى نفسه في كل صفوف المرحلة']].forEach(([m, t, d]) =>
          w.append(el('label', { class: 'sndrow', style: 'margin:0' }, el('input', { type: 'radio', name: 'tmode_' + k, checked: S.mode === m ? '' : null, onchange: () => { S.mode = m; draw(); } }), el('span', {}, el('b', { text: t }), el('small', { class: 'note', text: ' — ' + d })))));
        if (S.mode === 'subject') SUBJ[k].forEach(([sid, sn]) => w.append(el('div', { class: 'row', style: 'gap:6px;align-items:center' }, el('span', { style: 'min-width:110px;font-weight:700', text: sn }),
          vsel(S.subj[sid] || '', v => { if (v) S.subj[sid] = v; else delete S.subj[sid]; draw(); }, '— الصوت الأول —'), el('button', { class: 'btn ghost sm', text: '▶', onclick: e => tryV(S.subj[sid] || S.a, S.rate, e.target) })),
          S.subj[sid] && S.subj[sid] !== S.a && S.subj[sid] !== S.b ? nameIn(S.subj[sid]) : el('small', { class: 'note', text: S.subj[sid] ? '(اسم المدرس نفسه المكتوب أعلاه لهذا الصوت)' : '' })));
        { const nm = v => (C.names[v] ? ' — ' + C.names[v] : ''); const short = v => (v || '').replace('ar-XA-', '').replace('Chirp3-HD-', '');
          w.append(el('div', { class: 'feedback info', style: 'margin:0' }, '🎧 ما يسمعه الطالب: ' + (S.mode === 'alt' && S.b ? 'درس بصوت ' + short(S.a) + nm(S.a) + ' ودرس بصوت ' + short(S.b) + nm(S.b) + ' (يتبدّل من درس لآخر، ويبقى ثابتاً داخل الدرس الواحد)'
            : S.mode === 'subject' ? 'كل مادة بصوتها المختار أدناه، والمواد غير المحددة بصوت ' + short(S.a) + nm(S.a) : 'كل الدروس بصوت ' + short(S.a) + nm(S.a))));
          if (k === 's') w.append(el('span', { class: 'note', style: 'color:#b45309', text: 'ℹ️ دروس الصفوف 7–9 (غير الإنجليزي) صامتة بطبيعتها: الطالب يقرأ بنفسه. هذا الصوت يُسمع فيها فقط في ترحيب المعلم وانتقالاته، وكلمات التشجيع، والأجزاء العربية في دروس الإنجليزي. نطق الكلمات الإنجليزية نفسها بصوت الجهاز وليس من هنا.' })); }
        if (S.mode === 'alt' && !S.b) w.append(el('span', { class: 'note', style: 'color:#b45309', text: '⚠️ اختر الصوت الثاني ليعمل التناوب.' }));
        /* مدرّسو المرحلة: يختار منهم ولي الأمر صوت المدرّس المفضّل لابنه */
        const tw = el('div', { style: 'border-top:1px dashed var(--line);padding-top:8px;display:flex;flex-direction:column;gap:6px' });
        tw.append(el('b', { text: '👩‍🏫 مدرّسون يختار منهم ولي الأمر (' + S.t.length + ' من 6)' }),
          el('span', { class: 'note', text: 'المقترح 4 (معلمتان ومعلمان). اكتب لكل صوت اسماً ووصفاً قصيراً (مثلاً: «صوت هادئ ودافئ، يناسب الصغار»). من لم يختر يبقى له الإعداد أعلاه.' }));
        S.t.forEach((v, i) => tw.append(el('div', { class: 'stack', style: 'gap:4px;border:1px solid var(--line);border-radius:10px;padding:8px' },
          el('div', { class: 'row', style: 'gap:6px;align-items:center' }, el('b', { text: (i + 1) + '.' }), vsel(v, nv => { if (nv && !S.t.includes(nv)) { S.t[i] = nv; draw(); } }),
            el('button', { class: 'btn ghost sm', text: '▶ اسمع', onclick: e => tryV(v, S.rate, e.target) }),
            i > 0 ? el('button', { class: 'btn ghost sm', title: 'تقديم', text: '↑', onclick: () => { S.t.splice(i - 1, 0, S.t.splice(i, 1)[0]); draw(); } }) : null,
            el('button', { class: 'btn ghost sm', title: 'حذف', text: '✕', onclick: () => { S.t.splice(i, 1); draw(); } })),
          nameIn(v),
          el('input', { class: 'tinput', value: C.descs[v] || '', placeholder: 'وصف قصير يظهر لولي الأمر — اختياري', oninput: e => { const x = e.target.value.trim(); if (x) C.descs[v] = x; else delete C.descs[v]; } }))));
        if (S.t.length < 6) tw.append(el('button', { class: 'btn ghost sm', text: '+ أضف مدرّساً', onclick: () => { const nv = list.map(x => x.name).find(n => !S.t.includes(n)); if (nv) { S.t.push(nv); draw(); } } }));
        w.append(tw); };
      draw(); w.redraw = draw; return w; };
    const st = r.stats || {};
    /* قاموس النطق: كلمة يقرؤها الصوت خطأ → اكتب كيف تُقرأ (بالتشكيل أو بطريقة أخرى)، جرّبها، ثم احفظ */
    const dictW = el('div', { class: 'stack', style: 'gap:6px' });
    const tryText = async (text, btn) => { btn.disabled = true; try { const r2 = await call('adminTts', { op: 'try', text, voice: C.p.a, rate: C.p.rate }); if (audio) audio.pause(); audio = new Audio('data:audio/mpeg;base64,' + r2.audio); audio.play(); } catch (e) { fbk(msg, 'bad', fnErr(e)); } btn.disabled = false; };
    const drawDict = () => { dictW.innerHTML = '';
      C.dict.forEach((e, i) => { const a = el('input', { class: 'tinput', value: e[0], placeholder: 'كما في الدرس', oninput: x => { e[0] = x.target.value; } }), b = el('input', { class: 'tinput', value: e[1], placeholder: 'كيف يُقرأ', oninput: x => { e[1] = x.target.value; } });
        dictW.append(el('div', { class: 'row', style: 'gap:6px;flex-wrap:nowrap;align-items:center' }, a, el('span', { text: '←' }), b,
          el('button', { class: 'btn ghost sm', title: 'اسمع النطق الجديد', text: '▶', onclick: ev => (e[1] || e[0]) && tryText(e[1] || e[0], ev.target) }),
          el('button', { class: 'btn ghost sm', title: 'حذف', text: '✕', onclick: () => { C.dict.splice(i, 1); drawDict(); } }))); });
      dictW.append(el('button', { class: 'btn ghost sm', text: '+ أضف كلمة', onclick: () => { C.dict.push(['', '']); drawDict(); } })); };
    drawDict();
    const trialIn = el('input', { class: 'tinput', value: C.cls.trial.join(' '), placeholder: 'أرقام الدروس للتجربة', oninput: e => { C.cls.trial = e.target.value.split(/[\s,،]+/).filter(Boolean); } });
    const clsBox = el('div', { class: 'panel', style: 'border:2px dashed #ffc98a' }, el('b', { text: '🎙️ المعلم في الفصل (ترحيب، انتقالات، خلاصة)' }),
      el('span', { class: 'note', text: 'تحية في بداية كل درس بعنوانه وما سنتعلمه، وجملة عند الانتقال بين الخطوات، وخلاصة ووداع في النهاية — بأسلوب يناسب المرحلة. ولي الأمر يستطيع إيقافها لابنه.' }),
      el('label', { class: 'sndrow', style: 'margin:0' }, el('input', { type: 'checkbox', checked: C.cls.on ? '' : null, onchange: e => { C.cls.on = e.target.checked; } }), el('span', {}, el('b', { text: 'مفعّل لكل الطلاب في كل الدروس' }), el('small', { class: 'note', text: ' — إذا لم تفعّله يعمل لك أنت (المدير) فقط في دروس التجربة أدناه' }))),
      el('span', { class: 'note', text: 'دروس التجربة (للمدير فقط قبل التفعيل العام):' }), trialIn,
      el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, ...C.cls.trial.map(id => el('a', { class: 'btn ghost sm', href: '#l-' + id, text: '▶ ' + id }))));
    /* سقف الأحرف الجديدة: المجاني في جوجل مليون حرف شهرياً، وبعده 30 دولاراً لكل مليون */
    const capNum = (k, lab, note) => el('div', { class: 'row', style: 'gap:6px;align-items:center;flex-wrap:wrap' }, el('b', { style: 'min-width:120px', text: lab }),
      el('input', { class: 'tinput', type: 'number', min: '1000', step: '1000', style: 'width:130px', value: String(C.cap[k]), oninput: e => { C.cap[k] = +e.target.value || 0; } }), el('small', { class: 'note', text: note }));
    const mUsed = r.month != null ? r.month : null;
    const capBox = el('div', { class: 'panel', style: 'border:2px dashed #fca5a5' }, el('b', { text: '💰 سقف استهلاك الأصوات الجديدة' }),
      el('span', { class: 'note', text: 'جوجل تعطي مليون حرف مجاناً كل شهر، وبعدها 30 دولاراً لكل مليون. إذا وصل أحد السقفين يتوقف توليد الجمل الجديدة فقط، والجمل المحفوظة تبقى تعمل. العدّ بتوقيت فاتورة جوجل: يتجدد اليومي الساعة 10:00 صباحاً بتوقيت ليبيا شتاءً (9:00 صيفاً)، والشهري أول كل شهر في نفس الساعة.' }),
      capNum('day', 'السقف اليومي:', 'حرف — 33,000 يومياً ≈ مليون في الشهر'), capNum('month', 'السقف الشهري:', 'حرف — اتركه 950,000 ليبقى كل شيء مجانياً'),
      el('div', { class: 'feedback ' + (mUsed != null && mUsed > 900000 ? 'bad' : 'info'), style: 'margin:0', text: '📊 اليوم: ' + (r.today || 0).toLocaleString('en') + ' حرف · هذا الشهر: ' + (mUsed != null ? mUsed.toLocaleString('en') + ' حرف' : 'يُحسب مع أول جملة جديدة') }));
    const pickBox = el('div', { class: 'panel', style: 'border:2px dashed #c4b5fd' }, el('b', { text: '👩‍🏫 من يستطيع اختيار المدرّس المفضّل؟' }),
      el('span', { class: 'note', text: 'يظهر لولي الأمر في «تحكّم» كل ابن، وللطالب في «حسابي». الصوت المختار يُستعمل في كل دروس المرحلة.' }),
      ...[['all', '🌍 الجميع', 'مجاناً لكل المستخدمين (مناسب وقت الإطلاق والدعاية)'], ['subs', '⭐ المشتركون فقط', 'غير المشترك يسمع الأصوات لكن لا يختار'], ['off', '⏸️ موقوف', 'لا تظهر قائمة المدرّسين']]
        .map(([m, t, d]) => el('label', { class: 'sndrow', style: 'margin:0' }, el('input', { type: 'radio', name: 'tvpick', checked: C.pick === m ? '' : null, onchange: () => { C.pick = m; } }), el('span', {}, el('b', { text: t }), el('small', { class: 'note', text: ' — ' + d })))));
    const dictBox = el('div', { class: 'panel', style: 'border:2px dashed #9ad0d6' }, el('b', { text: '📖 قاموس النطق' }),
      el('span', { class: 'note', text: 'إذا سمعت كلمة تُنطق خطأ في درس، اكتبها كما هي في الدرس، واكتب بجانبها كيف تُقرأ (بالتشكيل الكامل غالباً)، ثم اضغط ▶ لتسمع، ثم «حفظ». يُطبَّق على كل الدروس.' }), dictW);
    const oldT = el('label', { class: 'sndrow', style: 'margin:0' }, el('input', { type: 'checkbox', checked: showOld ? '' : null, onchange: e => { showOld = e.target.checked; store.set('tts_old', showOld); fillList(); panels.forEach(p => p.redraw()); } }), el('span', {}, el('b', { text: 'إظهار الأصوات القديمة' }), el('small', { class: 'note', text: ' — Wavenet/Neural2: آلية وثقيلة، لا يُنصح بها' })));
    const panels = [stagePanel('p', '🧒 الصفوف 1–6'), stagePanel('s', '🧑 الصفوف 7–9')];
    body.append(onWrap, oldT, ...panels,
      el('span', { class: 'note', text: 'نص التجربة (غيّره كما تريد):' }), sample, capBox, pickBox, clsBox, dictBox,
      el('span', { class: 'note', text: 'المحفوظ: ' + (st.items || 0) + ' جملة (' + (st.chars || 0) + ' حرف) · اليوم: ' + (r.today || 0) + ' حرف. مجاني حتى نحو مليون حرف شهرياً. تغيير الصوت أو السرعة يُنشئ الجمل من جديد تلقائياً عند الحاجة.' }),
      el('button', { class: 'btn', text: '💾 حفظ الأصوات والسرعات والقاموس', onclick: async e => { e.target.disabled = true;
        try { await call('adminTts', { op: 'cfg', on: C.on, p: C.p, s: C.s, dict: C.dict, names: C.names, cls: C.cls, descs: C.descs, pick: C.pick, cap: C.cap }); await loadAccess(); fbk(msg, 'ok', '✓ حُفظت. تظهر في الدروس خلال دقيقة.'); }
        catch (x) { fbk(msg, 'bad', fnErr(x)); } e.target.disabled = false; } }));
  }).catch(e => { body.innerHTML = ''; body.append(el('span', { class: 'note', text: '⚠️ ' + fnErr(e) }),
    el('a', { href: 'https://console.cloud.google.com/apis/library/texttospeech.googleapis.com?project=mujtahid-810d7', target: '_blank', rel: 'noopener', class: 'btn sun', text: 'تفعيل Cloud Text-to-Speech API' })); });
  return box;
}
/* ---------- admin: textbooks (PDF) — per grade / subject: for everyone, subscribers only, or hidden ---------- */
function booksBox() {
  const M = Object.assign({}, (ACC.access || {}).books || {});
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '📚 الكتب المدرسية PDF' }),
    el('span', { class: 'note', text: 'لكل صف أو مادة: تظهر للجميع، أو للمشتركين في ذلك الصف فقط، أو مخفية. إعداد المادة يتقدّم على إعداد الصف، وإعداد الصف على الإعداد العام.' }));
  const OPTS = [['all', 'للجميع'], ['subs', 'للمشتركين'], ['off', 'مخفية']], CLS = { all: 'free', subs: 'subs', off: 'closed' };
  const cur = k => M[k] || (k === 'all' ? 'all' : '');
  const pick = (k, redraw, inherit) => { const w = el('div', { class: 'accpick' });
    if (inherit) w.append(el('button', { class: 'btn ghost sm acc-open' + (!M[k] ? ' on' : ''), text: 'كالصف', onclick: () => { delete M[k]; redraw(); } }));
    OPTS.forEach(([v, t]) => w.append(el('button', { class: 'btn ghost sm acc-' + CLS[v] + (cur(k) === v ? ' on' : ''), text: t, onclick: () => { if (v === 'all' && k !== 'all' && !inherit) delete M[k]; else M[k] = v; if (k === 'all' && v === 'all') delete M.all; redraw(); } }))); return w; };
  const body = el('div', { class: 'stack' }), msg = el('div'); let B = null, open = {};
  const draw = () => { body.innerHTML = ''; if (!B) { body.append(el('span', { class: 'note', text: 'جارٍ التحميل…' })); return; }
    body.append(el('div', { class: 'accrow head' }, el('b', { text: 'كل الكتب (الإعداد العام)' }), pick('all', draw)));
    Object.keys(B.grades).forEach(g => { const subs = [...new Set(B.grades[g].map(b => b.s))]; const gk = 'g' + g;
      body.append(el('div', { class: 'accrow' }, el('span', {}, el('b', { text: 'الصف ' + gradeName(g) + ' (' + B.grades[g].length + ' كتاب)' }), el('button', { class: 'linkbtn', text: open[g] ? '▲ إخفاء المواد' : '▼ المواد', onclick: () => { open[g] = !open[g]; draw(); } })), pick(gk, draw, true)));
      if (open[g]) { const lw = el('div', { class: 'ctrl-list' }); subs.forEach(sb => lw.append(el('div', { class: 'accrow sm' }, el('span', { text: (B.subjects[sb] || {}).name || sb }), pick(gk + '-' + sb, draw, true)))); body.append(lw); } });
    body.append(el('span', { class: 'note', text: 'إعدادات خاصة: ' + Object.keys(M).length + ' — "كالصف" يعني يأخذ إعداد الصف أو الإعداد العام.' })); };
  fetch('data/books.json').then(r => r.json()).then(j => { B = j; draw(); }).catch(() => fbk(msg, 'bad', 'تعذّر تحميل قائمة الكتب.'));
  box.append(body, el('button', { class: 'btn sun', text: '💾 حفظ إعدادات الكتب', onclick: async e => { e.target.disabled = true;
    try { await call('adminSetBooks', { books: M }); await loadAccess(); fbk(msg, 'ok', '✓ حُفظت. تظهر للمستخدمين عند فتح المنصة أو تحديثها.'); } catch (x) { fbk(msg, 'bad', fnErr(x)); } e.target.disabled = false; } }), msg);
  draw(); return box;
}
/* ---------- admin: المواد التعليمية — حزم ملفات الدروس من برنامج التحويل → Cloudflare R2 ---------- */
let _jszip;
const loadJSZip = () => _jszip || (_jszip = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js'; sc.onload = () => res(window.JSZip); sc.onerror = () => { _jszip = null; rej(new Error('تعذّر تحميل قارئ ملفات ZIP — تحقق من الإنترنت')); }; document.head.append(sc); }));
const MAT_TYPES = { pptx: 'باوربوينت', ppsx: 'ملف عرض (يُنزَّل)', ppsx_voice: 'ملف عرض بالصوت (يُنزَّل)', docx: 'وورد', pdf: 'PDF', html: 'HTML', sol_pptx: '✍️ حل التمارين', sol_ppsx: '✍️ حل التمارين (عرض)', sol_docx: '✍️ حل التمارين (وورد)' };
const MAT_STATE = [['hidden', '🔒 مخفية (الإدارة فقط)'], ['subs', '⭐ للمشتركين'], ['all', '🌍 للجميع']];
const MAT_MIME = { pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', ppsx: 'application/vnd.openxmlformats-officedocument.presentationml.slideshow', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', pdf: 'application/pdf', html: 'text/html; charset=utf-8' };
const mb = n => (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + ' ميغا';
/* إعداد «عرض المجتهد»: تشغيل، لمن يظهر، أي صوت، ومعاينة مجانية لغير المشترك */
/* ===== 💳 الاستهلاك والتكاليف: كل خدمة مدفوعة، المجاني منها، ما استهلكناه، التكلفة التقديرية، والسقوف والإيقاف الطارئ ===== */
function usageBox() {
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '💳 الاستهلاك والتكاليف' }),
    el('span', { class: 'note', text: 'كل خدمة مدفوعة في المنصة: كم المجاني، كم استهلكنا اليوم وهذا الشهر، والتكلفة التقديرية بعد المجاني. يُحدَّث تلقائياً كل ساعة، ويصلك إشعار عند الاقتراب من نهاية المجاني، وتتوقف الخدمات التي تختارها تلقائياً إذا وصلت التكلفة حدّك الشهري.' }));
  const body = el('div', { class: 'stack' }), msg = el('div'); box.append(body, msg);
  const fmt = n => Math.round(Number(n || 0)).toLocaleString('en');
  const bar = (pct, color) => el('div', { style: 'height:9px;border-radius:9px;background:#eef0f4;overflow:hidden' }, el('i', { style: 'display:block;height:100%;width:' + Math.min(100, Math.max(pct ? 2 : 0, pct)) + '%;background:' + color }));
  const STOP_T = { tts: ['🔊 توليد الأصوات الجديدة', 'الجمل المحفوظة تبقى تعمل؛ لا تُولَّد جمل جديدة'], sms: ['📱 رسائل رمز التحقق', '⚠️ يمنع التسجيل والدخول برقم الهاتف'], arena: ['🏟️ الساحة (المسابقات)', 'تتوقف مهمة الساحة كل 15 دقيقة'], push: ['🔔 الإشعارات الآلية اليومية', 'أثقل مهمة على قاعدة البيانات (تقرأ كل المستخدمين يومياً)'] };
  const load = async refresh => { body.innerHTML = ''; body.append(el('span', { class: 'note', text: refresh ? '⏳ جارٍ القراءة من جوجل…' : 'جارٍ التحميل…' }));
    try { draw(await call('adminUsage', { op: 'get', refresh: !!refresh })); } catch (e) { body.innerHTML = ''; fbk(body, 'bad', fnErr(e)); } };
  const draw = r => { body.innerHTML = ''; const S = r.snap || { items: {}, total: 0 }, D = r.def, C = r.cfg, own = !!ACC.owner, lim = C.limits.monthUsd;
    /* الملخص */
    const pct = lim ? S.total / lim * 100 : 0, stops = Object.keys(r.stop || {}).filter(k => r.stop[k]);
    body.append(el('div', { class: 'feedback ' + (S.total > 0 ? (lim && pct >= 80 ? 'bad' : 'info') : 'ok'), style: 'margin:0;display:flex;flex-direction:column;gap:6px' },
      el('b', { style: 'font-size:1.15rem', text: S.total > 0 ? '💵 التكلفة التقديرية لهذا الشهر: ' + S.total + '$' + (lim ? ' من حدّك ' + lim + '$' : '') : '✅ كل شيء ضمن المجاني هذا الشهر' }),
      lim ? bar(pct, pct >= 100 ? '#c62828' : pct >= 80 ? '#b45309' : '#2e7d32') : null,
      S.mStart ? el('small', { text: '📅 شهر فاتورة جوجل بدأ ' + new Date(S.mStart).toLocaleString('ar-LY-u-nu-latn', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Tripoli' }) + ' بتوقيت ليبيا · يوم المجاني في قاعدة البيانات وسقف الأصوات اليومي يتجددان الساعة ' + new Date(S.dStart).toLocaleTimeString('ar-LY-u-nu-latn', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Tripoli' }) }) : null,
      el('small', { text: 'آخر تحديث: ' + (S.at ? new Date(S.at).toLocaleString('ar-LY-u-nu-latn', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric' }) : '—') }),
      el('button', { class: 'btn ghost sm', style: 'align-self:flex-start', text: '🔄 تحديث الآن', onclick: () => load(true) })));
    if (stops.length) body.append(el('div', { class: 'feedback bad', style: 'margin:0', text: '🛑 متوقف الآن: ' + stops.map(k => (STOP_T[k] || [k])[0]).join('، ') + ' — أعد تشغيله من «الإيقاف الطارئ» أدناه.' }));
    /* الخدمات */
    Object.keys(D).forEach(k => { const d = D[k], it = S.items[k] || {}, sv = C.svc[k]; const used = d.period === 'day' ? it.today : it.month; const p = sv.free ? used / sv.free * 100 : (used ? 100 : 0);
      const col = sv.free && p >= 100 ? '#c62828' : p >= C.limits.alertPct ? '#b45309' : '#2e7d32';
      const st = !sv.free ? (sv.price ? '💵 مدفوع من أول وحدة' : 'ℹ️ اكتب سعر الوحدة في الإعدادات') : p >= 100 ? '⛔ تجاوز المجاني' : p >= C.limits.alertPct ? '⚠️ قريب من نهاية المجاني' : '✅ ضمن المجاني';
      body.append(el('div', { style: 'border:1px solid var(--line);border-radius:12px;padding:9px;display:flex;flex-direction:column;gap:5px' },
        el('div', { class: 'row', style: 'justify-content:space-between;gap:6px;flex-wrap:wrap' }, el('b', { text: d.t }), el('small', { style: 'color:' + col + ';font-weight:700', text: st })),
        sv.free ? bar(p, col) : null,
        el('small', { class: 'note', text: 'اليوم: ' + fmt(it.today) + ' ' + d.unit + ' · هذا الشهر: ' + fmt(it.month) + ' ' + d.unit + (sv.free ? ' · المجاني: ' + fmt(sv.free) + ' ' + d.unit + (d.period === 'day' ? ' يومياً' : ' شهرياً') : '') + ' · التكلفة: ' + (it.cost || 0) + '$' }),
        it.err ? el('small', { style: 'color:#c62828', text: '⚠️ ' + it.err }) : null)); });
    /* من أين جاءت القراءات؟ */
    { const B = S.byFn || {}, rd = (S.items || {}).fs_read || {};
      const FN_AR = { tts: '🔊 الأصوات (جلب الجمل المحفوظة)', adminax: '📈 فتح «تحليلات المنصة»', axwatch: '🌙 مراقبة التحليلات الليلية', pushauto: '🔔 الإشعارات الآلية اليومية', adminpush: '🔔 الإشعارات (لوحة الإدارة)',
        adminactivity: '🏆 الأبطال وتصفح الطلاب (الإدارة)', adminstats: '📊 الإحصائيات (الإدارة)', arenatick: '🏟️ الساحة (كل 15 دقيقة)', arena: '🏟️ الساحة', adminarena: '🏟️ الساحة (الإدارة)', adminrefs: '🎁 الدعوات (الإدارة)',
        adminorders: '💰 الطلبات (الإدارة)', admintickets: '🎫 تذاكر الدعم (الإدارة)', adminteach: '👨‍🏫 المعلمون (الإدارة)', usagewatch: '💳 مراقبة الاستهلاك', cron: '⏰ المهام المجدولة (الساحة، الإشعارات، المراقبة، التحليل الأسبوعي)', adminusage: '💳 لوحة الاستهلاك', adminmat: '📦 المواد التعليمية',
        getlesson: '📖 فتح الدروس', initme: '👤 بدء الجلسة', kiddevicestate: '📱 أجهزة الأبناء', admincheck: '🛠️ فحص صلاحية الإدارة', adminfinduser: '🔎 البحث عن مستخدم', teach: '👨‍🏫 المعلمون', admintts: '🔊 إعدادات الأصوات' };
      const row = (lab, t, m, bold) => el('div', { class: 'row', style: 'justify-content:space-between;gap:8px;border-bottom:1px dashed var(--line);padding:3px 0' + (bold ? ';font-weight:700' : '') }, el('span', { text: lab }), el('small', { style: 'white-space:nowrap', text: 'اليوم ' + fmt(t) + ' · الشهر ' + fmt(m) }));
      const fns = Object.keys(B.month || {}).sort((a, b) => (B.today[b] || 0) - (B.today[a] || 0) || B.month[b] - B.month[a]);
      const sT = fns.reduce((a, f) => a + (B.today[f] || 0), 0), sM = fns.reduce((a, f) => a + (B.month[f] || 0), 0);
      const det = el('details', { open: '' }, el('summary', { text: '🔎 من أين جاءت قراءات قاعدة البيانات؟' }),
        fns.length ? el('small', { class: 'note', text: 'العدّ يعمل منذ يوم ' + (B.since || '—') + ' من الشهر. «المتصفحات» = ما يقرؤه الطلاب والزوار وصفحات الإدارة مباشرة (تقديري = المجموع − الخادم).' }) : el('small', { class: 'note', text: 'العدّ يبدأ بعد نشر التحديث — ستظهر هنا القراءات لكل جزء من المنصة.' }),
        ...fns.slice(0, 15).map(f => row(FN_AR[f] || f, B.today[f] || 0, B.month[f] || 0)),
        fns.length ? row('🌐 المتصفحات مباشرة (تقديري)', Math.max(0, (rd.today || 0) - sT), Math.max(0, (rd.month || 0) - sM)) : null,
        fns.length ? row('المجموع (من مراقبة جوجل)', rd.today || 0, rd.month || 0, true) : null);
      body.append(det); }
    if (Object.values(S.items || {}).some(x => /مراقبة جوجل/.test(x.err || ''))) body.append(el('a', { class: 'btn sun sm', target: '_blank', rel: 'noopener', href: 'https://console.cloud.google.com/apis/library/monitoring.googleapis.com?project=mujtahid-810d7', text: 'تفعيل Cloud Monitoring API (لقراءة استهلاك قاعدة البيانات والدوال)' }));
    body.append(el('span', { class: 'note', text: 'الأرقام تقديرية من عدّادات المنصة ومراقبة جوجل. الفاتورة الحقيقية: ' }),
      el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, el('a', { class: 'btn ghost sm', target: '_blank', rel: 'noopener', href: 'https://console.cloud.google.com/billing?project=mujtahid-810d7', text: '🧾 فواتير جوجل' }),
        el('a', { class: 'btn ghost sm', target: '_blank', rel: 'noopener', href: 'https://dash.cloudflare.com/?to=/:account/r2/overview', text: '🗄️ Cloudflare R2' })));
    if (!own) return;
    /* الإيقاف الطارئ */
    const stop = Object.assign({}, r.stop || {});
    body.append(el('b', { style: 'margin-top:6px', text: '🛑 الإيقاف الطارئ' }), el('span', { class: 'note', text: 'أوقف أي خدمة مكلفة فوراً، وأعد تشغيلها متى شئت.' }),
      ...Object.entries(STOP_T).map(([k, [t, d]]) => el('label', { class: 'sndrow', style: 'margin:0' }, el('input', { type: 'checkbox', checked: stop[k] ? '' : null, onchange: e => { stop[k] = e.target.checked; } }), el('span', {}, el('b', { text: 'إيقاف ' + t }), el('small', { class: 'note', text: ' — ' + d })))),
      el('button', { class: 'btn', text: '💾 حفظ حالة الخدمات', onclick: async e => { e.target.disabled = true; try { await call('adminUsage', { op: 'stop', stop }); await loadAccess(); fbk(msg, 'ok', '✓ حُفظت.'); load(); } catch (x) { fbk(msg, 'bad', fnErr(x)); } e.target.disabled = false; } }));
    /* السقوف والحدود */
    const L = Object.assign({}, C.limits), TC = Object.assign({}, r.ttsCap), SC = Object.assign({}, r.smsCap), SV = JSON.parse(JSON.stringify(C.svc));
    const num = (o, k, w) => el('input', { class: 'tinput', type: 'number', min: '0', step: 'any', style: 'width:' + (w || 120) + 'px', value: String(o[k] != null ? o[k] : ''), oninput: e => { o[k] = Number(e.target.value) || 0; } });
    const line = (lab, inp, note) => el('div', { class: 'row', style: 'gap:6px;align-items:center;flex-wrap:wrap' }, el('b', { style: 'min-width:170px', text: lab }), inp, note ? el('small', { class: 'note', text: note }) : null);
    const adv = el('details', {}, el('summary', { text: '⚙️ المجاني والأسعار لكل خدمة (متقدم)' }),
      ...Object.keys(D).map(k => line(D[k].t, el('span', { class: 'row', style: 'gap:4px;align-items:center' }, 'المجاني:', num(SV[k], 'free', 110), 'السعر $:', num(SV[k], 'price', 90)), 'لكل ' + fmt(D[k].per) + ' ' + D[k].unit + (D[k].period === 'day' ? ' (المجاني يومي)' : ''))));
    body.append(el('b', { style: 'margin-top:6px', text: '🎚️ السقوف والحدود' }),
      line('حد الإنفاق الشهري ($):', num(L, 'monthUsd', 90), '0 = بدون حد. عند الوصول إليه تتوقف تلقائياً الخدمات المختارة أدناه'),
      el('div', { class: 'row', style: 'gap:10px;flex-wrap:wrap' }, el('small', { class: 'note', text: 'يتوقف تلقائياً:' }), ...Object.entries(STOP_T).map(([k, [t]]) => el('label', { class: 'row', style: 'gap:4px;align-items:center' },
        el('input', { type: 'checkbox', checked: L.auto.includes(k) ? '' : null, onchange: e => { L.auto = e.target.checked ? [...new Set([...L.auto, k])] : L.auto.filter(x => x !== k); } }), el('small', { text: t })))),
      line('نسبة التنبيه (%):', num(L, 'alertPct', 70), 'إشعار لك عند الوصول لهذه النسبة من المجاني'),
      line('🔊 أحرف الأصوات يومياً:', num(TC, 'day'), '33,000 ≈ مليون شهرياً'), line('🔊 أحرف الأصوات شهرياً:', num(TC, 'month'), '950,000 = يبقى مجانياً'),
      line('📱 رسائل التحقق يومياً:', num(SC, 'day'), 'الحماية من الإساءة'), line('📱 رسائل التحقق شهرياً:', num(SC, 'month'), '0 = بدون سقف شهري'), adv,
      el('button', { class: 'btn', text: '💾 حفظ السقوف والحدود', onclick: async e => { e.target.disabled = true;
        try { await call('adminUsage', { op: 'cfg', cfg: { svc: SV, limits: L }, ttsCap: TC, smsCap: SC }); await loadAccess(); fbk(msg, 'ok', '✓ حُفظت.'); load(); } catch (x) { fbk(msg, 'bad', fnErr(x)); } e.target.disabled = false; } }));
  };
  box._lazy = () => load(); return box;
}
function viewerBox() { const V = Object.assign({ on: false, who: 'admin', voice: 'base', free: 3 }, (ACC.access || {}).viewer || {}); const m = el('div'), stat = el('span', { class: 'note', text: '…' });
  const loadStat = () => call('adminMat', { op: 'dstat' }).then(r => { stat.textContent = '🎬 العروض المرفوعة: ' + r.total + ' درس' + (r.total ? ' (' + Object.entries(r.by).map(([g, n]) => 'الصف ' + g + ': ' + n).join(' · ') + ')' : ' — جهّزها من البرنامج: تبويب «تجهيز للرفع» ← «تجهيز عرض المجتهد لكل دروس المنصة»'); }).catch(() => { stat.textContent = ''; });
  const radios = (name, key, opts) => opts.map(([v, t, d]) => el('label', { class: 'sndrow', style: 'margin:0' }, el('input', { type: 'radio', name, checked: V[key] === v ? '' : null, onchange: () => { V[key] = v; } }), el('span', {}, el('b', { text: t }), d ? el('small', { class: 'note', text: ' — ' + d }) : null)));
  const vb = el('div', { class: 'panel', style: 'border:2px dashed #c4b5fd;margin-bottom:10px' }, el('b', { text: '🎬 عرض المجتهد (شرائح الدرس داخل المنصة)' }),
    el('span', { class: 'note', text: 'زر «🎬 عرض الدرس شرائح» في صفحة الدرس: يعمل على الموبايل والآيفون واللابتوب وشاشة الفصل، تلقائياً بالصوت أو يدوياً للمعلم. قبل التفعيل يظهر لك أنت فقط للتجربة.' }), stat,
    el('label', { class: 'sndrow', style: 'margin:0' }, el('input', { type: 'checkbox', checked: V.on ? '' : null, onchange: e => { V.on = e.target.checked; } }), el('b', { text: 'مفعّل' })),
    el('span', { class: 'note', text: 'لمن يظهر؟' }), ...radios('vwho', 'who', [['admin', '🛠️ للمدير فقط', 'للتجربة'], ['reg', '👤 للمسجلين', 'غير المسجل يرى معاينة ثم «سجّل مجاناً»'], ['subs', '⭐ للمشتركين', 'غير المشترك يرى معاينة ثم «اشترك»'], ['all', '🌍 للجميع', '']]),
    el('div', { class: 'row', style: 'gap:6px;align-items:center' }, el('span', { text: 'عدد شرائح المعاينة المجانية:' }), el('input', { class: 'tinput', type: 'number', min: '0', max: '30', style: 'width:80px', value: String(V.free), oninput: e => { V.free = +e.target.value || 0; } }), el('small', { class: 'note', text: '(0 = لا يظهر الزر لغير المسموح لهم)' })),
    el('span', { class: 'note', text: 'الصوت في العروض:' }), ...radios('vvoice', 'voice', [['base', '💰 الصوت الأساسي للمرحلة (موفّر)', 'نفس صوت فيديوهات البرنامج — الجمل المولّدة سابقاً لا تُحسب من الحصة'], ['teacher', '👩‍🏫 المدرّس المفضّل للطالب', 'كل مدرّس يُولِّد جمله مرة واحدة — استهلاك أكبر في البداية']]),
    el('button', { class: 'btn', text: '💾 حفظ إعداد العروض', onclick: async e => { e.target.disabled = true; try { await call('adminMat', { op: 'vcfg', viewer: V }); await loadAccess(); fbk(m, 'ok', '✓ حُفظ.'); } catch (x) { fbk(m, 'bad', fnErr(x)); } e.target.disabled = false; } }), m);
  vb._load = loadStat; return vb;
}
function matBox() {
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '📦 المواد التعليمية (ملفات الدروس)' }),
    el('span', { class: 'note', text: 'ارفع حزمة مادة كاملة (ملف ZIP من «برنامج التحويل ← تجهيز للرفع»). كل ملف يذهب لدرسه تلقائياً، وإعادة رفع نفس المادة تستبدل القديمة. الفيديوهات تُرفع ليوتيوب وتُربط هنا برابط قائمة التشغيل. طريقة ظهورها للمعلمين وأولياء الأمور تُفعَّل لاحقاً.' }));
  const msg = el('div'), prev = el('div', { class: 'stack' }), list = el('div', { class: 'stack' });
  const inp = el('input', { type: 'file', accept: '.zip,application/zip', multiple: true });
  const onlyDecks = el('input', { type: 'checkbox' });
  let busy = false;
  // قراءة حزمة: الفهرس + التأكد أن كل ملفاته موجودة داخلها
  const readPack = async f => { const JSZip = await loadJSZip(); let zip; try { zip = await JSZip.loadAsync(f); } catch (er) { throw new Error('هذا ليس ملف ZIP صالحاً (أو الملف تالف)'); }
    const mf = zip.file('manifest.json'); if (!mf) throw new Error('ليس حزمة من برنامج التحويل (لا يوجد فهرس)');
    const M = JSON.parse(await mf.async('string'));
    if (M.format === 'mujtahid-decks') { const decks = (M.decks || []).filter(x => zip.file(x.deck)).map(x => ({ id: x.ref, arc: x.deck, subject: x.subject, grade: M.grade }));
      if (!decks.length) throw new Error('حزمة العروض فارغة'); return { zip, M, files: [], decks }; }
    if (M.format !== 'mujtahid-pack') throw new Error('صيغة الحزمة غير معروفة');
    const files = M.lessons.flatMap(l => l.files); const miss = files.filter(x => !zip.file('files/' + x.key));
    if (miss.length) throw new Error('الحزمة ناقصة: ' + miss.length + ' ملف غير موجود داخلها');
    const decks = M.lessons.filter(l => l.deck && zip.file(l.deck)).map(l => ({ id: (l.ref || ('g' + M.grade + '-' + M.subject + '-' + l.order)).toLowerCase(), arc: l.deck, subject: M.subject, grade: M.grade }));
    return { zip, M, files, decks }; };
  /* «عرض المجتهد»: الشرائح تُحفظ في المنصة على دفعات صغيرة */
  const uploadDecks = async (zip, decks, onp) => { let done = 0, batch = [], size = 0;
    const send = async () => { if (!batch.length) return; for (let t = 0; t < 3; t++) { try { await call('adminMat', { op: 'decks', items: batch }); break; } catch (er) { if (t === 2) throw er; await new Promise(z => setTimeout(z, 2000 * (t + 1))); } }
      done += batch.length; onp(done); batch = []; size = 0; };
    for (const x of decks) { const js = await zip.file(x.arc).async('string'); batch.push({ id: x.id, grade: x.grade, subject: x.subject, deck: JSON.parse(js) }); size += js.length;
      if (batch.length >= 40 || size > 1500000) await send(); }
    await send(); return done; };
  // رفع حزمة واحدة: روابط مؤقتة ← رفع مباشر إلى R2 (4 ملفات معاً، 3 محاولات لكل ملف) ← حفظ الفهرس
  const uploadPack = async (f, onp) => { const { zip, M, files: all, decks } = await readPack(f);
    /* الرفع اليومي: الملفات المرفوعة من قبل بنفس الاسم والحجم لا تُرفع مرة ثانية (فقط الجديد مثل العرض بالصوت) */
    const have = {}; if (all.length && !onlyDecks.checked) { try { const g = await call('adminMat', { op: 'get', id: (String(M.grade) + '_' + M.subject).replace(/[^a-z0-9_-]/gi, '').slice(0, 40) });
      ((g.item || {}).lessons || []).forEach(l => (l.files || []).forEach(x => { have[x.key] = x.size; })); } catch (e) { /* مادة جديدة */ } }
    const files = all.filter(x => have[x.key] !== x.size), same = all.length - files.length;
    const tot = (onlyDecks.checked ? 0 : files.length) + decks.length;
    if (onlyDecks.checked || !all.length) { const n = await uploadDecks(zip, decks, d => onp(d, tot, 0)); return { lessons: n, files: 0, bytes: 0, decks: n }; }
    const r = files.length ? await call('adminMat', { op: 'urls', grade: M.grade, subject: M.subject, files: files.map(x => ({ key: x.key, size: x.size })) }) : { urls: {} };
    let done = 0; const fail = []; const q = [...files];
    const put = async x => { const blob = await zip.file('files/' + x.key).async('blob'); const ext = x.key.split('.').pop();
      for (let t = 0; t < 3; t++) { try { const res = await fetch(r.urls[x.key], { method: 'PUT', body: blob, headers: { 'Content-Type': MAT_MIME[ext] || 'application/octet-stream' } }); if (res.ok) return true; } catch (er) { /* إعادة المحاولة */ } await new Promise(z => setTimeout(z, 2000 * (t + 1))); } return false; };
    const worker = async () => { while (q.length) { const x = q.shift(); if (!(await put(x))) fail.push(x); done++; onp(done, tot, fail.length); } };
    await Promise.all([worker(), worker(), worker(), worker()]);
    if (fail.length) throw new Error('لم يكتمل رفع ' + fail.length + ' ملف — أعد رفع هذه الحزمة (الملفات المرفوعة لن تتكرر)');
    const c = await call('adminMat', { op: 'commit', grade: M.grade, subject: M.subject, manifest: M }); c.same = same; c.sent = files.length;
    c.decks = decks.length ? await uploadDecks(zip, decks, d => onp(files.length + d, tot, 0)) : 0; return c; };

  inp.addEventListener('change', async () => { prev.innerHTML = ''; msg.innerHTML = ''; const F = [...(inp.files || [])]; if (!F.length) return;
    const rows = [], ok = [];
    for (const f of F) { const st = el('span', { class: 'note', text: 'جارٍ القراءة…' }), bar = el('progress', { max: 1, value: 0, style: 'width:100%', hidden: true });
      const row = el('div', { style: 'border:1px solid var(--line);border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:4px' }, el('b', { text: f.name.replace(/\.zip$/i, '') }), st, bar);
      prev.append(row); rows.push({ f, st, bar });
      try { const { M, files, decks } = await readPack(f); const bytes = files.reduce((a, x) => a + x.size, 0);
        st.textContent = M.format === 'mujtahid-decks' ? '🎬 عروض المجتهد: ' + decks.length + ' درس (الصف ' + (M.grade_name || M.grade) + ')'
          : M.lessons.length + ' درس · ' + files.length + ' ملف · ' + mb(bytes) + ' · مربوط بالمنصة: ' + M.lessons.filter(l => l.ref).length + ' من ' + M.lessons.length + (decks.length ? ' · 🎬 ' + decks.length + ' عرض' : '');
        ok.push(rows[rows.length - 1]); rows[rows.length - 1].n = files.length + decks.length; rows[rows.length - 1].nd = decks.length; }
      catch (x) { st.textContent = '❌ ' + fnErr(x); st.style.color = '#c62828'; } }
    if (!ok.length) return;
    if (ok.some(R => R.nd && R.n > R.nd)) prev.append(el('label', { class: 'sndrow', style: 'margin:0' }, onlyDecks, el('span', {}, el('b', { text: '🎬 ارفع العروض فقط' }), el('small', { class: 'note', text: ' — بدون إعادة رفع ملفات الباوربوينت والوورد (أسرع بكثير إذا كانت الملفات مرفوعة من قبل)' }))));
    prev.append(el('span', { class: 'note', text: '💡 للرفع الليلي: اترك هذه الصفحة مفتوحة والجهاز على الشاحن، وشغّل «🌙 إبقاء الجهاز مستيقظاً» في برنامج التحويل. الشاشة لن تنطفئ أثناء الرفع.' }));
    prev.append(el('button', { class: 'btn sun', text: '⬆️ رفع ' + (ok.length > 1 ? 'كل الحزم (' + ok.length + ')' : 'الحزمة') + ' إلى المنصة', onclick: async e => {
      if (busy) return; busy = true; e.target.disabled = true; inp.disabled = true;
      let lock = null; try { lock = await navigator.wakeLock.request('screen'); } catch (er) { /* غير مدعوم */ }
      let good = 0, total = 0; const t0 = Date.now();
      for (const R of ok) { R.bar.hidden = false; R.bar.max = R.n || 1; R.st.style.color = ''; R.st.textContent = 'جارٍ الرفع…';
        try { const c = await uploadPack(R.f, (d, n, fl) => { R.bar.max = n || 1; R.bar.value = d; R.st.textContent = 'تم رفع ' + d + ' من ' + n + (fl ? ' — فشل ' + fl : ''); });
          R.st.textContent = '✓ رُفعت: ' + (c.files ? c.lessons + ' درس · ' + c.files + ' ملف · ' + mb(c.bytes) : '') + (c.same ? ' · (أُرسل ' + c.sent + ' ملف جديد/معدّل فقط، و' + c.same + ' موجود من قبل)' : '') + (c.decks ? (c.files ? ' · ' : '') + '🎬 ' + c.decks + ' عرض' : '') + (c.removed ? ' · حُذف ' + c.removed + ' ملف قديم' : ''); R.st.style.color = '#2e7d32'; good++; total += c.bytes; }
        catch (x) { R.st.textContent = '❌ ' + fnErr(x); R.st.style.color = '#c62828'; } }
      try { if (lock) await lock.release(); } catch (er) { /* */ }
      const mins = Math.max(1, Math.round((Date.now() - t0) / 60000));
      fbk(msg, good === ok.length ? 'ok' : 'bad', (good === ok.length ? '✓ اكتمل الرفع: ' : 'اكتمل جزئياً: ') + good + ' من ' + ok.length + ' حزمة · ' + mb(total) + ' · خلال ' + mins + ' دقيقة' + (good < ok.length ? ' — أعد اختيار الحزم الفاشلة فقط وارفعها.' : ''));
      busy = false; inp.disabled = false; inp.value = ''; loadList(); } }));
  });

  const loadList = () => { list.innerHTML = ''; list.append(el('span', { class: 'note', text: 'جارٍ تحميل المواد المرفوعة…' }));
    call('adminMat', { op: 'list' }).then(r => { list.innerHTML = ''; const L = (r.list || []).sort((a, b) => String(a.grade).localeCompare(String(b.grade), 'ar', { numeric: true }) || String(a.subject_name).localeCompare(String(b.subject_name), 'ar'));
      if (!L.length) { list.append(el('span', { class: 'note', text: 'لا توجد مواد مرفوعة بعد.' })); return; }
      list.append(el('b', { text: 'المواد المرفوعة (' + L.length + ') — المجموع ' + mb(L.reduce((a, x) => a + x.bytes, 0)) }));
      L.forEach(m => list.append(matRow(m, loadList))); }).catch(e => { list.innerHTML = ''; fbk(list, 'bad', fnErr(e)); }); };

  /* ربط برنامج الكمبيوتر (رفع الفيديوهات إلى يوتيوب تلقائياً) — للمالك */
  const pk = el('div', { class: 'panel', style: 'border:2px dashed #fca5a5;margin-bottom:10px' }, el('b', { text: '🔑 ربط برنامج الكمبيوتر (رفع فيديوهات يوتيوب)' }),
    el('span', { class: 'note', text: 'البرنامج يرفع الفيديوهات إلى قناة المنصة المربوطة باسم الدرس والمادة والصف ووصف كامل، بلا تكرار. أنشئ مفتاحاً والصقه في البرنامج (تبويب «📺 يوتيوب»). إنشاء مفتاح جديد يُبطل القديم.' }));
  if (ACC.owner) pk.append(el('button', { class: 'btn ghost sm', style: 'align-self:flex-start', text: '🔑 إنشاء مفتاح للبرنامج', onclick: async e => { e.target.disabled = true;
    try { const r = await call('adminMat', { op: 'progKey' }); const inp2 = el('input', { class: 'tinput', readonly: '', value: r.key, style: 'direction:ltr;width:100%' });
      e.target.replaceWith(el('div', { class: 'stack', style: 'gap:6px' }, inp2, el('div', { class: 'row', style: 'gap:6px' },
        el('button', { class: 'btn sm', text: '📋 نسخ المفتاح', onclick: ev => { inp2.select(); try { navigator.clipboard.writeText(r.key); } catch (x) { document.execCommand('copy'); } ev.target.textContent = '✓ نُسخ'; } })),
        el('small', { class: 'note', text: '⚠️ لن يظهر المفتاح مرة أخرى. الصقه في البرنامج الآن، ولا ترسله لأحد.' }))); }
    catch (x) { e.target.disabled = false; fbk(msg, 'bad', fnErr(x)); } } }));
  const vb = viewerBox();
  const shp = el('details', { class: 'panel', style: 'margin:0' }, el('summary', { style: 'cursor:pointer;font-weight:800', text: '🛒 بيع المواد للمعلمين (الأسعار، الباقات، الصلاحية، المبيعات)' }));
  const shb = el('div', { class: 'stack', style: 'gap:8px;margin-top:8px' }); shp.append(shb);
  shp.addEventListener('toggle', () => { if (shp.open && !shp._l) { shp._l = 1; import('./shopadmin.js').then(x => x.default({ el, call, fbk, fnErr }, shb)).catch(e => fbk(shb, 'bad', 'تعذّر التحميل: ' + e.message)); } });
  box.append(pk, vb, shp, el('div', { class: 'row', style: 'gap:8px;align-items:center;flex-wrap:wrap' }, el('span', { text: 'اختر حزمة أو أكثر (يمكن اختيار كل مواد الصف معاً، وحزم «عروض المجتهد» أيضاً):' }), inp), prev, msg, el('hr'), list);
  box._lazy = () => { loadList(); vb._load(); }; return box;
}
function matRow(m, reload) {
  const w = el('div', { style: 'border:1px solid var(--line);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:8px' }), m2 = el('div'), det = el('div', { class: 'stack', hidden: true });
  const stSel = el('select', { class: 'qsel' }, ...MAT_STATE.map(([v, t]) => el('option', { value: v, text: t }))); stSel.value = m.state || 'hidden';
  const yt = el('input', { type: 'url', placeholder: 'رابط قائمة تشغيل يوتيوب للمادة (اختياري)', value: m.yt || '', style: 'flex:1;min-width:220px', dir: 'ltr' });
  let sure = false;
  w.append(el('div', { class: 'row', style: 'justify-content:space-between;flex-wrap:wrap;gap:6px' },
      el('b', { text: (m.subject_name || m.subject) + ' — الصف ' + (m.grade_name || m.grade) }),
      el('span', { class: 'note', text: m.lessons + ' درس · ' + m.files + ' ملف · ' + mb(m.bytes) + (m.updated ? ' · ' + new Date(m.updated).toLocaleDateString('en-GB') : '') })),
    el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;align-items:center' }, el('span', { text: 'الظهور:' }), stSel,
      el('button', { class: 'btn ghost sm', text: '💾 حفظ الظهور', onclick: async () => { try { await call('adminMat', { op: 'state', id: m.id, state: stSel.value }); fbk(m2, 'ok', '✓ حُفظ (العرض للجمهور يُفعَّل لاحقاً).'); } catch (e) { fbk(m2, 'bad', fnErr(e)); } } })),
    el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, yt,
      el('button', { class: 'btn ghost sm', text: '💾 حفظ الرابط', onclick: async () => { try { await call('adminMat', { op: 'yt', id: m.id, yt: yt.value }); fbk(m2, 'ok', '✓ حُفظ رابط يوتيوب.'); } catch (e) { fbk(m2, 'bad', fnErr(e)); } } })),
    el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' },
      el('button', { class: 'btn ghost sm', text: '📂 الدروس والملفات', onclick: async () => { det.hidden = !det.hidden; if (det.hidden || det.dataset.ok) return;
        det.append(el('span', { class: 'note', text: 'جارٍ التحميل…' }));
        try { const r = await call('adminMat', { op: 'get', id: m.id }); det.innerHTML = ''; det.dataset.ok = '1';
          (r.item.lessons || []).forEach(l => det.append(el('div', { class: 'accrow sm', style: 'flex-wrap:wrap;gap:4px' }, el('span', { text: String(l.order).padStart(2, '0') + ' - ' + l.title + (l.ref ? '' : ' ⚠️ غير مربوط بدرس') }),
            el('span', { class: 'row', style: 'gap:4px;flex-wrap:wrap' }, l.ref ? el('button', { class: 'linkbtn', style: 'font-weight:700', text: '🎬 عرض الآن', title: 'يفتح الدرس شرائح داخل المنصة (بدون تنزيل)', onclick: () => import('./viewer.js').then(x => x.default(window.DARSI, l.ref, { voice: (ACC.access.viewer || {}).voice === 'teacher' ? 'teacher' : 'base' })).catch(e => fbk(m2, 'bad', 'تعذّر فتح العرض: ' + e.message)) }) : null, ...l.files.map(f => el('button', { class: 'linkbtn', text: MAT_TYPES[f.type] || f.type, title: f.name + ' — ' + mb(f.size), onclick: async () => { try { const u = await call('adminMat', { op: 'url', id: m.id, key: f.key }); window.open(u.url, '_blank'); } catch (e) { fbk(m2, 'bad', fnErr(e)); } } }))))));
        } catch (e) { det.innerHTML = ''; fbk(m2, 'bad', fnErr(e)); } } }),
      el('button', { class: 'btn ghost sm', style: 'color:#c62828', text: '🗑️ حذف المادة وملفاتها', onclick: async e => {
        if (!sure) { sure = true; e.target.textContent = '⚠️ اضغط مرة أخرى لحذف كل ملفات المادة نهائياً'; setTimeout(() => { sure = false; if (e.target.isConnected) e.target.textContent = '🗑️ حذف المادة وملفاتها'; }, 5000); return; }
        e.target.disabled = true; try { const r = await call('adminMat', { op: 'del', id: m.id, confirm: true }); fbk(m2, 'ok', '✓ حُذفت (' + r.removed + ' ملف).'); setTimeout(reload, 800); } catch (x) { fbk(m2, 'bad', fnErr(x)); e.target.disabled = false; } } })),
    det, m2);
  return w;
}
/* ---------- admin: solutions of textbook exercises (sol.js) — on/off, who sees answers / steps, hide a book ---------- */
function solBox() {
  const S = Object.assign({ on: true, ans: 'all', steps: 'reg', off: [] }, (ACC.access || {}).sol || {}); S.off = new Set(S.off || []);
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '✍️ حلول تمارين الكتب' }),
    el('span', { class: 'note', text: 'حلول تمارين الكتاب المدرسي بالخطوات (تظهر في صفحة المادة وداخل الدروس وفي صفحة الصف). اختر من يرى الناتج النهائي ومن يرى خطوات الحل، ويمكنك إخفاء أي كتاب.' }));
  const msg = el('div'), body = el('div', { class: 'stack' });
  const on = el('input', { type: 'checkbox' }); on.checked = S.on !== false; on.onchange = () => { S.on = on.checked; };
  const OPT = [['all', 'الجميع (حتى الزوار)'], ['reg', 'المسجلون (حساب مجاني)'], ['subs', 'المشتركون فقط']];
  const sel = (k) => { const x = el('select', {}, ...OPT.map(([v, t]) => el('option', { value: v, text: t }))); x.value = S[k]; x.onchange = () => { S[k] = x.value; }; return x; };
  const row = (t, c) => el('label', { style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap' }, el('span', { style: 'min-width:150px', text: t }), c);
  body.append(el('label', { class: 'sndrow' }, on, el('b', { text: 'تفعيل حلول التمارين في المنصة' })), row('الناتج النهائي يظهر لـ:', sel('ans')), row('خطوات الحل تظهر لـ:', sel('steps')));
  const bl = el('div', { class: 'stack' }); body.append(el('b', { text: 'الكتب المتاحة' }), bl);
  fetch('data/sol/index.json').then(r => r.json()).then(I => { bl.innerHTML = '';
    Object.entries(I.books || {}).forEach(([k, b]) => { const c = el('input', { type: 'checkbox' }); c.checked = !S.off.has(k); c.onchange = () => { c.checked ? S.off.delete(k) : S.off.add(k); };
      bl.append(el('label', { class: 'sndrow' }, c, el('span', {}, el('b', { text: b.t + ' — الصف ' + gradeName(b.g) + (b.draft ? ' (مسودة — للمراجعة)' : '') }), el('span', { class: 'note', text: ' (' + b.ex + ' تمريناً · ' + b.items + ' سؤالاً) ' }), el('a', { href: '#sol-' + k, text: 'افتح' })))); });
    if (!bl.childElementCount) bl.append(el('span', { class: 'note', text: 'لا توجد كتب بعد.' })); }).catch(() => fbk(msg, 'bad', 'تعذّر تحميل قائمة الحلول.'));
  box.append(body, el('button', { class: 'btn sun', text: '💾 حفظ إعدادات الحلول', onclick: async e => { e.target.disabled = true;
    try { await call('adminSol', { on: S.on !== false, ans: S.ans, steps: S.steps, off: [...S.off] }); await loadAccess(); fbk(msg, 'ok', '✓ حُفظت. تظهر للمستخدمين عند فتح المنصة أو تحديثها.'); } catch (x) { fbk(msg, 'bad', fnErr(x)); } e.target.disabled = false; } }), msg);
  return box;
}
/* ---------- admin: orders & payments (review, manual activation, refunds) ---------- */
function ordersBox() {
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '🧾 الطلبات والمدفوعات' }),
    el('span', { class: 'note', text: 'كل عمليات الدفع الأخيرة. إذا دفع المشترك ولم يتفعّل اشتراكه (تأكد من الدفع في لوحة ماي باي) اضغط «تفعيل». الطلبات المكررة التي استرددت مبلغها علّمها «مُسترد».' }));
  const body = el('div', { class: 'stack' }), msg = el('div'); let only = 'issues';
  const ST = { pending: ['⏳ بانتظار التأكيد', '#b45309'], paid: ['✅ مدفوع', '#15803d'], failed: ['✖ فشل', '#b91c1c'], refunded: ['↩ مُسترد', '#6b7280'], dismissed: ['— مُلغى', '#6b7280'] };
  const t = ms => ms ? new Date(ms).toLocaleString('ar-LY-u-nu-latn', { dateStyle: 'short', timeStyle: 'short' }) : '';
  const load = async () => { body.innerHTML = ''; body.append(el('span', { class: 'note', text: 'جارٍ التحميل…' }));
    let R; try { R = await call('adminOrders', { op: 'list' }); } catch (e) { body.innerHTML = ''; fbk(msg, 'bad', fnErr(e)); return; }
    body.innerHTML = '';
    const byU = {}; R.rows.forEach(r => { (byU[r.uid] = byU[r.uid] || []).push(r); });
    const dupe = r => r.status === 'pending' && (byU[r.uid] || []).some(x => x !== r && x.plan === r.plan && Math.abs(x.at - r.at) < 6 * 3600e3);
    body.append(el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, ...[['issues', 'تحتاج مراجعة'], ['all', 'الكل']].map(([k, n]) => el('button', { class: 'btn ghost sm' + (only === k ? ' on' : ''), text: n, onclick: () => { only = k; load(); } }))));
    const rows = R.rows.filter(r => only === 'all' || r.status === 'pending');
    if (!rows.length) body.append(el('span', { class: 'note', text: 'لا توجد طلبات تحتاج مراجعة 👍' }));
    rows.forEach(r => { const u = R.users[r.uid] || {}; const [sn, sc] = ST[r.status] || [r.status, '#555'];
      const act = async (op) => { let note = '';
        if (op === 'activate' && !confirm('تفعيل اشتراك «' + (r.planName || r.plan) + '» لـ ' + (u.name || 'المستخدم') + '؟\nتأكد أولاً أن المبلغ ' + r.amount + ' د.ل وصل فعلاً في ماي باي.')) return;
        if (op !== 'activate') { note = prompt(op === 'refunded' ? 'ملاحظة (مثلاً: استرداد دفعة مكررة)' : 'سبب الإلغاء', op === 'refunded' ? 'استرداد دفعة مكررة' : 'مكرر/لم يُدفع'); if (note === null) return; }
        try { await call('adminOrders', { op, id: r.id, note }); fbk(msg, 'ok', '✓ تم.'); load(); } catch (e) { fbk(msg, 'bad', fnErr(e)); } };
      body.append(el('div', { class: 'accrow', style: 'flex-direction:column;align-items:stretch;gap:4px' },
        el('div', { style: 'display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap' }, el('b', { text: (u.name || '—') + ' · ' + (r.planName || r.plan) + ' · ' + r.amount + ' د.ل' }), el('span', { style: 'color:' + sc + ';font-weight:800', text: sn + (r.manual ? ' (يدوي)' : '') })),
        el('span', { class: 'note', dir: 'auto', text: [u.phone, u.role, t(r.at), r.gw && 'البوابة: ' + r.gw, r.note].filter(Boolean).join(' · ') }),
        el('span', { class: 'note', dir: 'ltr', style: 'font-family:monospace', text: r.id }),
        dupe(r) ? el('span', { style: 'color:#b91c1c;font-weight:700', text: '⚠️ يبدو مكرراً: نفس الباقة ونفس المستخدم في نفس اليوم' }) : null,
        r.status === 'pending' || r.status === 'failed' ? el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' },
          el('button', { class: 'btn sun sm', text: '✅ تفعيل (دفع مؤكد)', onclick: () => act('activate') }),
          el('button', { class: 'btn ghost sm', text: '↩ مُسترد', onclick: () => act('refunded') }),
          el('button', { class: 'btn ghost sm', text: '— إلغاء', onclick: () => act('dismiss') })) : null)); });
    if (R.logs && R.logs.length) { const d = el('details', {}, el('summary', { text: '📡 آخر إشعارات بوابة الدفع (' + R.logs.length + ')' }));
      R.logs.forEach(l => d.append(el('div', { class: 'note', dir: 'ltr', style: 'font-family:monospace;font-size:12px;border-bottom:1px solid #eee;padding:4px 0', text: [t(l.at), l.result, 'sig=' + (l.sig ? 'ok' : 'BAD(' + l.sigHdr + ')'), l.event, l.status, l.custom, l.amount + ' ' + l.currency, 'keys=' + (l.keys || []).join(',')].join(' | ') })));
      body.append(d); } else body.append(el('span', { class: 'note', text: '📡 لم يصل أي إشعار من بوابة الدفع منذ تفعيل هذا السجل.' }));
  };
  box.append(body, msg); box._lazy = load; return box;
}
/* ---------- admin: flexible plans (price, duration, kids limit) ---------- */
function plansBox() {
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '💰 الباقات والأسعار والمدة' }),
    el('span', { class: 'note', text: 'أضف أي باقة: النوع، السعر، المدة (حتى 31 أغسطس، أو عدد أيام من يوم الاشتراك، أو حتى تاريخ محدد مثل نهاية الامتحانات)، وعدد الأبناء لباقات ولي الأمر. الباقة غير المفعّلة أو بسعر 0 لا تظهر للمشتركين.' }));
  const body = el('div', { class: 'stack' }), msg = el('div'); box.append(body, msg);
  const BASES = [['student_subject', 'طالب — مادة واحدة'], ['student_grade', 'طالب — الصف كاملاً'], ['parent_grade', 'ولي أمر — صف واحد'], ['parent_all', 'ولي أمر — كل الصفوف']];
  let L = null, Mx = null;
  const slug = () => 'p' + Date.now().toString(36).slice(-6);
  const drawMx = () => { if (!Mx) return;
    const mw = el('div', { class: 'stack', style: 'border:2px solid #2563eb;border-radius:16px;padding:12px;gap:8px' });
    mw.append(el('b', { text: '📊 جدول الأسعار: عدد الطلاب × المدة' }), el('span', { class: 'note', text: 'هذا ما يراه الزوار في صفحة الاشتراك عندما يكون مفعّلاً (وتُخفى الباقات القديمة). كل خانة تشمل كل الصفوف والمواد لعدد الطلاب. اترك الخانة 0 لإخفائها.' }),
      el('label', { class: 'sndrow' }, el('input', { type: 'checkbox', checked: Mx.on ? '' : null, onchange: e => { Mx.on = e.target.checked; } }), el('b', { text: 'تفعيل جدول الأسعار' })));
    const tb = el('div', { style: 'overflow-x:auto' }); const t = el('table', { class: 'mx-adm', style: 'border-collapse:collapse;min-width:520px;font-size:.85rem' });
    const th = el('tr', {}, el('th', { text: 'عدد الطلاب' }));
    Mx.cols.forEach((c, j) => { const nm = el('input', { value: c.name, style: 'width:80px', oninput: e => { c.name = e.target.value; } });
      const dt = el('select', { class: 'qsel', onchange: e => { c.dur = e.target.value === 'until' ? { t: 'until', until: c.dur.until || '2027-08-31' } : { t: 'days', days: c.dur.days || 30 }; drawAll(); } }, el('option', { value: 'days', text: 'أيام' }), el('option', { value: 'until', text: 'حتى تاريخ' })); dt.value = c.dur.t;
      const dv = c.dur.t === 'days' ? el('input', { type: 'number', min: '1', max: '400', value: String(c.dur.days), style: 'width:60px', oninput: e => { c.dur.days = Number(e.target.value); } }) : el('input', { type: 'date', value: c.dur.until, oninput: e => { c.dur.until = e.target.value; } });
      th.append(el('th', {}, el('div', { class: 'stack', style: 'gap:3px' }, nm, dt, dv, el('button', { class: 'linkbtn', text: '✕ حذف العمود', onclick: () => { Mx.cols.splice(j, 1); Mx.rows.forEach(r => r.splice(j, 1)); drawAll(); } })))); });
    t.append(th);
    Mx.rows.forEach((r, i) => { const tr = el('tr', {}, el('td', {}, el('b', { text: kidsLbl(i + 1) })));
      Mx.cols.forEach((c, j) => tr.append(el('td', {}, el('input', { type: 'number', min: '0', step: '0.5', value: String(r[j] == null ? 0 : r[j]), style: 'width:70px', oninput: e => { r[j] = Number(e.target.value); } }))));
      t.append(tr); });
    tb.append(t); mw.append(tb, el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' },
      el('button', { class: 'btn ghost sm', text: '➕ صف (طالب إضافي)', onclick: () => { Mx.rows.push(Mx.cols.map(() => 0)); drawAll(); } }),
      Mx.rows.length > 1 ? el('button', { class: 'btn ghost sm', text: '➖ حذف آخر صف', onclick: () => { Mx.rows.pop(); drawAll(); } }) : null,
      el('button', { class: 'btn ghost sm', text: '➕ عمود (مدة)', onclick: () => { Mx.cols.push({ id: 'c' + Date.now().toString(36).slice(-4), name: 'مدة جديدة', dur: { t: 'days', days: 14 } }); Mx.rows.forEach(r => r.push(0)); drawAll(); } })),
      el('button', { class: 'btn sun', text: '💾 حفظ جدول الأسعار', onclick: async e => { e.target.disabled = true;
        try { const r = await call('adminSetPlans', { list: L, matrix: Mx }); L = r.list; Mx = r.matrix; drawAll(); fbk(msg, 'ok', '✓ حُفظ جدول الأسعار. يظهر للزوار فوراً.'); } catch (x) { fbk(msg, 'bad', fnErr(x)); } e.target.disabled = false; } }));
    body.append(mw, el('b', { style: 'margin-top:8px', text: '🗂️ الباقات الأخرى' + (Mx.on ? ' (مخفية ما دام جدول الأسعار مفعّلاً)' : '') })); };
  const drawAll = () => draw();
  const draw = () => { body.innerHTML = ''; drawMx();
    L.forEach((p, i) => { p.dur = p.dur || { t: 'season' };
      const inp = (k, attrs) => el('input', { ...attrs, value: p[k] == null ? '' : String(p[k]), oninput: e => { p[k] = attrs.type === 'number' ? Number(e.target.value) : e.target.value; } });
      const base = el('select', { class: 'qsel', onchange: e => { p.base = e.target.value; if (p.base.startsWith('parent') && !p.kids) p.kids = 5; draw(); } }, ...BASES.map(([v, t]) => el('option', { value: v, text: t }))); base.value = p.base;
      const dt = el('select', { class: 'qsel', onchange: e => { p.dur = { t: e.target.value, days: p.dur.days || 30, until: p.dur.until || '' }; draw(); } },
        el('option', { value: 'season', text: 'حتى 31 أغسطس (نهاية العام الدراسي)' }), el('option', { value: 'days', text: 'عدد أيام من يوم الاشتراك' }), el('option', { value: 'until', text: 'حتى تاريخ محدد' })); dt.value = p.dur.t;
      const durIn = p.dur.t === 'days' ? el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, el('input', { type: 'number', min: '1', max: '400', value: String(p.dur.days || 30), style: 'width:90px', oninput: e => { p.dur.days = Number(e.target.value); } }), el('span', { class: 'note', text: 'يوماً' }),
          ...[[30, 'شهر'], [60, 'شهران'], [90, '3 أشهر']].map(([n, t]) => el('button', { class: 'btn ghost sm', text: t, onclick: () => { p.dur.days = n; draw(); } })))
        : p.dur.t === 'until' ? el('input', { type: 'date', value: p.dur.until || '', oninput: e => { p.dur.until = e.target.value; } }) : null;
      const isP = String(p.base).startsWith('parent');
      body.append(el('div', { class: 'tc-adm-row', style: 'border:1px solid var(--line);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:6px' + (p.on ? '' : ';opacity:.7') },
        el('div', { class: 'row', style: 'justify-content:space-between;align-items:center' },
          el('label', { class: 'sndrow', style: 'margin:0' }, el('input', { type: 'checkbox', checked: p.on ? '' : null, onchange: e => { p.on = e.target.checked; draw(); } }), el('b', { text: p.on ? 'مفعّلة' : 'غير مفعّلة' })),
          el('span', {}, el('button', { class: 'linkbtn', text: '⬆', onclick: () => { if (i) { [L[i - 1], L[i]] = [L[i], L[i - 1]]; draw(); } } }), el('button', { class: 'linkbtn', text: '⬇', onclick: () => { if (i < L.length - 1) { [L[i + 1], L[i]] = [L[i], L[i + 1]]; draw(); } } }),
            el('button', { class: 'linkbtn', text: '🗑️', onclick: e => { if (e.target.dataset.c !== '1') { e.target.dataset.c = '1'; e.target.textContent = 'تأكيد الحذف'; return; } L.splice(i, 1); draw(); } }))),
        inp('name', { placeholder: 'اسم الباقة كما يراه المشترك' }), inp('desc', { placeholder: 'وصف قصير (اختياري)' }),
        el('label', { class: 'prow' }, el('span', { text: 'النوع' }), base),
        el('label', { class: 'prow' }, el('span', { text: 'السعر (دينار)' }), inp('price', { type: 'number', min: '0', step: '0.5' })),
        el('label', { class: 'prow' }, el('span', { text: 'المدة' }), dt), durIn,
        isP ? el('label', { class: 'prow' }, el('span', { text: 'أقصى عدد للأبناء' }), inp('kids', { type: 'number', min: '1', max: '5' })) : null)); });
    body.append(el('button', { class: 'btn ghost', text: '➕ إضافة باقة', onclick: () => { L.push({ id: slug(), on: false, base: 'student_grade', name: '', desc: '', price: 0, dur: { t: 'days', days: 30 }, kids: 0 }); draw(); } }),
      el('button', { class: 'btn sun', text: '💾 حفظ الباقات', onclick: async e => { e.target.disabled = true;
        try { const r = await call('adminSetPlans', { list: L, matrix: Mx }); L = r.list; Mx = r.matrix; draw(); fbk(msg, 'ok', '✓ حُفظت الباقات. تظهر للمشتركين فوراً.'); } catch (x) { fbk(msg, 'bad', fnErr(x)); } e.target.disabled = false; } })); };
  body.append(el('span', { class: 'note', text: 'جارٍ التحميل…' }));
  call('adminGetPlans', {}).then(r => { L = r.list; Mx = r.matrix ? JSON.parse(JSON.stringify(r.matrix)) : null; draw(); }).catch(e => { body.innerHTML = ''; fbk(msg, 'bad', fnErr(e)); });
  return box;
}

/* ---------- admin: supervisors with specific permissions (owner only) ---------- */
const PERM_AR = { ax: '📈 تحليلات المنصة والتحويلات (بيانات حساسة)', stats: '📊 الإحصائيات والمشتركون', grant: '🎁 منح وإلغاء الاشتراكات المجانية', plans: '💰 الباقات والأسعار', access: '🔐 فتح وإغلاق الدروس والكتب', tts: '🔊 الأصوات',
  teach_req: '👩‍🏫 قبول طلبات المعلمين', teach_courses: '🎬 مراجعة ونشر دورات الفيديو', teach_wd: '💸 طلبات سحب أرصدة المعلمين', browse: '👁️ تصفّح كل الدروس للمراجعة', push: '🔔 إرسال الإشعارات', support: '🎫 الرد على تذاكر الدعم', materials: '📦 المواد التعليمية (رفع ملفات الدروس)', usage: '💳 الاستهلاك والتكاليف' };
function staffBox() {
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '🧑‍💼 المشرفون' }),
    el('span', { class: 'note', text: 'أضف مشرفاً من الأشخاص المسجّلين في المنصة، واختر صلاحياته بالضبط. يرى المشرف في لوحة الإدارة الأقسام المسموحة له فقط، ولا يستطيع إضافة مشرفين أو تغيير إعدادات المنصة الأساسية.' }));
  const list = el('div', { class: 'stack' }), msg = el('div'), q = el('input', { placeholder: 'رقم الهاتف 09xxxxxxxx أو البريد', 'aria-label': 'بحث' }), res = el('div', { class: 'stack' });
  const permPick = (sel) => { const w = el('div', { class: 'stack', style: 'gap:2px' }); Object.entries(PERM_AR).forEach(([k, t]) => w.append(el('label', { class: 'sndrow', style: 'margin:0' }, el('input', { type: 'checkbox', checked: sel.has(k) ? '' : null, onchange: e => { e.target.checked ? sel.add(k) : sel.delete(k); } }), el('span', { text: t })))); return w; };
  const drawList = staff => { list.innerHTML = '';
    if (!staff.length) list.append(el('span', { class: 'note', text: 'لا يوجد مشرفون بعد.' }));
    staff.forEach(x => { const sel = new Set(x.perms || []); const m = el('div');
      list.append(el('div', { style: 'border:1px solid var(--line);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:6px' },
        el('b', { text: (x.name || '—') }), el('span', { class: 'note', dir: 'ltr', text: x.phone || x.email || '' }), permPick(sel),
        el('div', { class: 'row', style: 'gap:6px' }, el('button', { class: 'btn sm', text: '💾 حفظ الصلاحيات', onclick: async () => { try { const r = await call('adminStaff', { op: 'set', uid: x.uid, perms: [...sel] }); drawList(r.staff); fbk(msg, 'ok', '✓ حُفظت. يعيد المشرف فتح المنصة لتظهر له.'); } catch (e) { fbk(m, 'bad', fnErr(e)); } } }),
          el('button', { class: 'btn ghost sm', text: '🗑️ إزالة', onclick: async e => { if (e.target.dataset.c !== '1') { e.target.dataset.c = '1'; e.target.textContent = 'تأكيد الإزالة'; return; } try { const r = await call('adminStaff', { op: 'remove', uid: x.uid }); drawList(r.staff); } catch (er) { fbk(m, 'bad', fnErr(er)); } } })), m)); }); };
  box.append(list, el('b', { text: '➕ إضافة مشرف' }), el('div', { class: 'code' }, q, el('button', { class: 'btn', text: 'بحث', onclick: async () => { res.innerHTML = ''; msg.innerHTML = '';
    try { const r = await call('adminFindUser', { q: q.value.trim() });
      if (!r.users.length) { fbk(msg, 'info', 'لا يوجد حساب بهذا الرقم/البريد. اطلب منه أن يسجّل في المنصة أولاً.'); return; }
      r.users.forEach(u => { const sel = new Set(['teach_req', 'teach_courses']);
        res.append(el('div', { style: 'border:1px solid var(--line);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:6px' }, el('b', { text: (u.name || '—') + ' — ' + (ROLE_AR[u.role] || u.role) }), el('span', { class: 'note', dir: 'ltr', text: u.phone || u.email || '' }),
          el('span', { class: 'note', text: 'اختر صلاحياته:' }), permPick(sel),
          el('button', { class: 'btn sun', text: 'اجعله مشرفاً', onclick: async () => { try { const x = await call('adminStaff', { op: 'set', uid: u.uid, perms: [...sel] }); drawList(x.staff); res.innerHTML = ''; fbk(msg, 'ok', '✓ أُضيف المشرف. يسجّل دخوله ثم يفتح «حسابي ← لوحة الإدارة».'); } catch (e) { fbk(msg, 'bad', fnErr(e)); } } }))); });
    } catch (e) { fbk(msg, 'bad', fnErr(e)); } } })), res, msg);
  box._lazy = () => call('adminStaff', { op: 'list' }).then(r => drawList(r.staff)).catch(e => fbk(msg, 'bad', fnErr(e)));
  return box;
}

/* ---------- admin: notifications (manual campaigns + automatic rules) ---------- */
function pushBox() {
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '🔔 الإشعارات' }),
    el('span', { class: 'note', text: 'تصل لمن وافق على الإشعارات في جهازه، حتى والمنصة مغلقة. اختر الفئة واكتب الرسالة، أو استخدم قالباً جاهزاً.' }));
  const info = el('div'), msg = el('div'); box.append(info);
  const sel = (opts, v) => { const x = el('select', { class: 'qsel' }, ...opts.map(([k, t]) => el('option', { value: k, text: t }))); x.value = v; return x; };
  const role = sel([['all', 'كل البالغين (أولياء أمور وطلاب ومعلمون)'], ['parent', 'أولياء الأمور'], ['student', 'الطلاب'], ['teacher', 'المعلمون'], ['kids', 'الطلاب وأجهزة الأبناء']], 'all');
  const sub = sel([['', 'المشتركون وغير المشتركين'], ['no', 'غير المشتركين فقط'], ['yes', 'المشتركون فقط']], '');
  const grade = sel([['', 'كل الصفوف'], ...GRADES.map(([g, n]) => [g, 'الصف ' + n])], '');
  const inact = sel([['0', 'بغض النظر عن آخر نشاط'], ['7', 'لم يفتحوا المنصة منذ 7 أيام'], ['14', 'منذ 14 يوماً'], ['30', 'منذ 30 يوماً'], ['60', 'منذ 60 يوماً']], '0');
  const phone = el('input', { placeholder: 'أو شخص واحد برقم هاتفه 09xxxxxxxx (اختياري)', dir: 'ltr', inputmode: 'numeric' });
  const title = el('input', { placeholder: 'العنوان (قصير وواضح)' }), body = el('textarea', { rows: '3', placeholder: 'نص الإشعار' });
  const link = sel([['#home', 'يفتح: الرئيسية'], ['#subscribe', 'يفتح: صفحة الاشتراك'], ['#books', 'يفتح: الكتب المدرسية'], ['#courses', 'يفتح: دورات المعلمين'], ['#who', 'يفتح: تقارير الأبناء'], ['#studio', 'يفتح: منصة المعلم'], ['#account', 'يفتح: حسابي']], '#home');
  const aud = () => ({ role: role.value, sub: sub.value, grade: grade.value, inactive: Number(inact.value), phone: phone.value.trim() });
  const TPL = [['📚 الكتب المدرسية', '📚 كتب المنهج الليبي PDF مجاناً', 'حمّل كتب صف ابنك مجاناً وبدون تسجيل من منصة المجتهد.', '#books', ''],
    ['🆕 دروس جديدة', '🆕 دروس جديدة في المجتهد', 'أضفنا دروساً جديدة. افتح المنصة وجرّبها مع ابنك الآن.', '#home', ''],
    ['📝 الامتحانات', '📝 استعدّوا للامتحانات', 'مراجعات وتمارين جاهزة لكل المواد. ابدأوا اليوم ولو بدرس واحد.', '#home', ''],
    ['🎁 عرض للاشتراك', '🎁 عرض خاص لفترة محدودة', 'اشترك الآن بسعر رمزي وافتح كل الدروس لأبنائك.', '#subscribe', 'no'],
    ['🎥 دورات المعلمين', '🎥 دورات فيديو من معلمين معتمدين', 'شروحات وحصص تقوية لكل المواد. الدرس الأول مجاني.', '#courses', ''],
    ['💙 للغائبين', '💙 اشتقنا لكم في المجتهد', 'خمس دقائق اليوم تصنع فرقاً. هيا نكمل من حيث توقفنا!', '#home', '']];
  const cnt = el('span', { class: 'note' });
  const sendB = el('button', { class: 'btn sun', text: '📤 إرسال' });
  sendB.onclick = async () => { msg.innerHTML = '';
    if (sendB.dataset.c !== '1') { try { const r = await call('adminPush', { op: 'count', aud: aud() }); if (!r.n) { fbk(msg, 'info', 'لا يوجد أحد في هذه الفئة فعّل الإشعارات بعد.'); return; }
      sendB.dataset.c = '1'; sendB.textContent = '✓ تأكيد الإرسال إلى ' + r.n + ' جهاز'; } catch (e) { fbk(msg, 'bad', fnErr(e)); } return; }
    sendB.disabled = true; fbk(msg, 'info', 'جارٍ الإرسال…');
    try { const r = await call('adminPush', { op: 'send', aud: aud(), title: title.value, body: body.value, link: link.value }); fbk(msg, 'ok', '✓ أُرسل إلى ' + r.ok + ' جهاز' + (r.fail ? ' (تعذّر ' + r.fail + ')' : '') + '.'); loadInfo(); }
    catch (e) { fbk(msg, 'bad', fnErr(e)); } sendB.disabled = false; sendB.dataset.c = ''; sendB.textContent = '📤 إرسال'; };
  [role, sub, grade, inact, phone].forEach(x => x.addEventListener('change', () => { sendB.dataset.c = ''; sendB.textContent = '📤 إرسال'; cnt.textContent = ''; }));
  box.append(el('b', { text: '✉️ إشعار جديد' }), el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, ...TPL.map(([n, t, b, l, sb]) => el('button', { class: 'btn ghost sm', text: n, onclick: () => { title.value = t; body.value = b; link.value = l; if (sb) sub.value = sb; } }))),
    el('span', { class: 'note', text: 'إلى من؟' }), role, sub, grade, inact, phone,
    el('div', { class: 'row', style: 'gap:6px;align-items:center' }, el('button', { class: 'btn ghost sm', text: '👥 كم شخصاً؟', onclick: async () => { cnt.textContent = '…'; try { const r = await call('adminPush', { op: 'count', aud: aud() }); cnt.textContent = r.n + ' جهاز'; } catch (e) { cnt.textContent = fnErr(e); } } }), cnt),
    title, body, link,
    el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, el('button', { class: 'btn ghost', text: '📲 جرّب على جهازي', onclick: async () => { try { await call('adminPush', { op: 'test', title: title.value, body: body.value, link: link.value }); fbk(msg, 'ok', '✓ أُرسل إلى أجهزتك.'); } catch (e) { fbk(msg, 'bad', fnErr(e)); } } }), sendB), msg);
  const autoBox = el('div', { class: 'stack' }), logBox = el('div', { class: 'stack' });
  box.append(el('b', { text: '⚙️ الإشعارات الآلية' }), el('span', { class: 'note', text: 'تُرسل تلقائياً كل يوم الساعة 6:30 مساءً (إشعار واحد كحد أقصى لكل شخص في اليوم)، والأحداث تُرسل فوراً.' }), autoBox,
    el('b', { text: '🗂️ آخر الإرسالات' }), logBox);
  const AUTO_AR = { nosub: ['👋 سجّل ولم يشترك', 'بعد 2 و7 و14 و30 يوماً من التسجيل (أولياء الأمور والطلاب).', true],
    inactive: ['💙 الغائبون', 'من لم يفتح المنصة 14 يوماً، ومرة كل 14 يوماً.', true],
    expiry: ['⏳ قرب انتهاء الاشتراك', 'قبل 3 أيام من انتهاء الاشتراك. {days} = عدد الأيام.', true],
    streak: ['🔥 سلسلة الطالب', 'للطالب أو جهاز الابن إذا لم يدرس اليوم وسلسلته يومان فأكثر. {n} = عدد الأيام.', true],
    lowday: ['📚 ابنك درس أقل من هدفه', 'لولي الأمر إذا درس ابنه اليوم أقل من نصف هدفه (مرتين أسبوعياً على الأكثر). النص يُكتب تلقائياً باسم الابن.', false],
    weekly: ['📊 تقرير أسبوعي', 'كل خميس لولي الأمر: دقائق دراسة كل ابن هذا الأسبوع.', false],
    events: ['⚡ أحداث فورية', 'تأكيد الدفع، قبول المعلم أو دورته، مشترك جديد في دورة، تحويل رصيد.', false],
    staff: ['🛠️ تنبيه الإدارة', 'لك وللمشرفين: طلب معلم جديد، دورة للمراجعة، طلب سحب.', false] };
  let CFG = null;
  const drawAuto = () => { autoBox.innerHTML = ''; Object.entries(AUTO_AR).forEach(([k, [n, d, ed]]) => { const c = CFG[k];
    const row = el('div', { style: 'border:1px solid var(--line);border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:4px' },
      el('label', { class: 'sndrow', style: 'margin:0' }, el('input', { type: 'checkbox', checked: c.on ? '' : null, disabled: ACC.owner ? null : '', onchange: e => { c.on = e.target.checked; } }), el('span', {}, el('b', { text: n }), el('small', { class: 'note', text: ' — ' + d }))));
    if (ed) row.append(el('input', { value: c.title, disabled: ACC.owner ? null : '', oninput: e => { c.title = e.target.value; } }), el('textarea', { rows: '2', text: c.body, disabled: ACC.owner ? null : '', oninput: e => { c.body = e.target.value; } }));
    autoBox.append(row); });
    if (ACC.owner) autoBox.append(el('button', { class: 'btn', text: '💾 حفظ الإشعارات الآلية', onclick: async () => { try { const r = await call('adminPush', { op: 'cfg', auto: CFG }); CFG = r.cfg; fbk(msg, 'ok', '✓ حُفظت.'); } catch (e) { fbk(msg, 'bad', fnErr(e)); } } })); };
  const loadInfo = () => call('adminPush', { op: 'info' }).then(r => { CFG = r.cfg; drawAuto();
    const b = r.byRole || {}; info.innerHTML = ''; info.append(el('div', { class: 'stats' }, ...[[r.devices, 'جهاز فعّل الإشعارات'], [b.parent || 0, 'أولياء أمور'], [b.student || 0, 'طلاب'], [b.kid || 0, 'أجهزة أبناء'], [b.teacher || 0, 'معلمون']].map(([n, t]) => el('div', { class: 'stat' }, el('b', { text: String(n) }), el('span', { text: t })))));
    logBox.innerHTML = ''; if (!r.log.length) logBox.append(el('span', { class: 'note', text: 'لا توجد إرسالات بعد.' }));
    r.log.forEach(x => logBox.append(el('div', { class: 'kidrow' }, el('span', {}, el('b', { text: x.auto ? '⚙️ ' + x.title : x.title }), el('span', { class: 'note', text: ' · ' + (x.at ? new Date(x.at).toLocaleString('ar-LY-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' }) : '') + (x.auto ? ' · ' + x.body : '') })), el('b', { text: (x.ok != null ? x.ok : x.n) + ' ✓' })))); })
    .catch(e => fbk(info, 'bad', fnErr(e)));
  loadInfo();
  return box;
}

function grantBox() {
    const gq = el('input', { placeholder: 'رقم الهاتف 09xxxxxxxx أو البريد', 'aria-label': 'بحث' }), gres = el('div', { class: 'stack' }), gm = el('div');
    const gbox = el('div', { class: 'panel accbox' }, el('b', { text: '🎁 منح اشتراك مجاني (أبناؤك، أقاربك…)' }),
      el('span', { class: 'note', text: 'ابحث عن الشخص بعد أن يسجّل في الموقع، ثم اختر صفاً معيّناً أو كل الصفوف. ولي الأمر تُفتح الدروس لكل أبنائه.' }),
      el('div', { class: 'code' }, gq, el('button', { class: 'btn', text: 'بحث', onclick: async () => { gres.innerHTML = ''; gm.innerHTML = '';
        try { const r = await call('adminFindUser', { q: gq.value.trim() });
          if (!r.users.length) { fbk(gm, 'info', 'لا يوجد حساب بهذا الرقم/البريد. اطلب منه أن يسجّل أولاً.'); return; }
          r.users.forEach(u => { const sel = new Set(['*']); const gp = el('div', { class: 'gpick' });
            const drawG = () => { gp.innerHTML = ''; [['*', 'كل الصفوف'], ...GRADES].forEach(([g, n]) => gp.append(el('button', { class: 'btn ghost sm' + (sel.has(g) ? ' on' : ''), text: (sel.has(g) ? '✓ ' : '') + n,
              onclick: () => { if (g === '*') { sel.clear(); sel.add('*'); } else { sel.delete('*'); sel.has(g) ? sel.delete(g) : sel.add(g); if (!sel.size) sel.add('*'); } drawG(); } }))); }; drawG();
            const note = el('input', { placeholder: 'ملاحظة (مثلاً: ابن أخي)', 'aria-label': 'ملاحظة' });
            const why = el('select', { class: 'qsel', 'aria-label': 'سبب المنحة' }, ...[['promo', '📣 ترويج ونشر المنصة'], ['family', '👪 أقارب وأصدقاء'], ['staff', '🧑‍💼 فريق العمل'], ['other', 'سبب آخر']].map(([v, t]) => el('option', { value: v, text: t })));
            const dur = el('select', { class: 'qsel', 'aria-label': 'مدة المنحة' }, ...[['', 'حتى نهاية العام الدراسي'], ['7', 'أسبوع'], ['30', 'شهر'], ['90', '3 أشهر'], ['180', '6 أشهر']].map(([v, t]) => el('option', { value: v, text: t })));
            gres.append(el('div', { class: 'panel accbox' },
              el('b', { text: (u.name || '—') + ' — ' + (ROLE_AR[u.role] || u.role) }),
              el('span', { class: 'note', dir: 'ltr', text: (u.phone || u.email || '') }),
              u.profiles.length ? el('span', { class: 'note', text: 'الملفات: ' + u.profiles.map(p => p.id === 'me' ? 'هو نفسه' : p.name + (p.grade ? ' (' + gradeName(p.grade) + ')' : '')).join('، ') }) : null,
              gp, el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, why, dur), note, el('button', { class: 'btn sun', text: '🎁 امنح الاشتراك', onclick: async ev => { const b = ev.currentTarget; b.disabled = true; fbk(gm, 'info', 'جارٍ المنح…');
                try { for (const g of sel) await call('adminGrant', { uid: u.uid, grade: g, note: note.value, why: why.value, days: dur.value ? +dur.value : 0 });
                  if (u.uid === ACC.user.uid) await loadSubs();
                  fbk(gm, 'ok', '✓ تم منح الاشتراك (' + [...sel].map(g => g === '*' ? 'كل الصفوف' : 'الصف ' + gradeName(g)).join('، ') + ') ' + (dur.value ? 'لمدة ' + dur.options[dur.selectedIndex].text : 'حتى 31 أغسطس') + '. على صاحب الحساب أن يعيد فتح الموقع.'); }
                catch (e) { fbk(gm, 'bad', fnErr(e)); } b.disabled = false; } }))); });
        } catch (e) { fbk(gm, 'bad', fnErr(e)); } } })), gres, gm);
    return gbox;
}
function browseBox() {
    return el('div', { class: 'panel accbox' }, el('b', { text: '👁️ تصفّح المنصة كمدير' }),
      el('span', { class: 'note', text: 'تُفتح لك كل الصفوف والمواد والدروس مجاناً (حتى المغلقة) لتراجعها وتجربها، دون أن تتغير المنصة لأي مستخدم آخر.' }),
      el('button', { class: 'btn sun', text: ACC.adminBrowse ? '✓ وضع المدير مفعّل — افتح الصفحة الرئيسية' : '👁️ ابدأ التصفح كمدير', onclick: () => { ACC.adminBrowse = true; store.set('admin_browse', true); setActive(null).then(() => go('home')); } }),
      ACC.adminBrowse ? el('button', { class: 'btn ghost', text: 'إنهاء وضع المدير', onclick: () => { ACC.adminBrowse = false; store.set('admin_browse', false); renderAdmin(); } }) : null);
}
/* ---------- admin: heroes board + activity (all grades, every day / week / month, click a student for his full card) ---------- */
function heroesBox() {
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '🏆 لوحة الأبطال ونشاط الطلاب' }),
    el('span', { class: 'note', text: 'كل الطلاب المسجّلين (مشتركين وتجريبيين) في كل الصفوف. الزائر الذي لم يسجّل الدخول لا يُحسب. اضغط على أي طالب لترى ملفه ونشاطه.' }));
  const top = el('div', { class: 'stack' }), ctrl = el('div', { class: 'stack' }), list = el('div', { class: 'stack' }), msg = el('div'); box.append(top, ctrl, list, msg);
  let period = 'today', grade = '';
  const P = [['today', 'اليوم'], ['yesterday', 'أمس'], ['week', 'آخر 7 أيام'], ['month', 'آخر 30 يوماً']];
  const dname = d => new Date(d + 'T12:00:00').toLocaleDateString('ar-LY-u-nu-latn', { weekday: 'short', day: 'numeric' });
  const bars = (pairs, unit) => { const mx = Math.max(1, ...pairs.map(x => x[1]));
    return el('div', { style: 'display:flex;align-items:flex-end;gap:3px;height:110px;padding:6px 0;direction:ltr' }, ...pairs.slice().reverse().map(([lab, v]) => el('div', { style: 'flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;min-width:0' },
      el('small', { style: 'font-size:.62rem;color:var(--muted)', text: v ? String(v) : '' }), el('div', { style: 'width:100%;border-radius:4px 4px 0 0;background:var(--sea);height:' + Math.max(2, Math.round(v / mx * 70)) + 'px', title: lab + ': ' + v + (unit || '') }),
      el('small', { style: 'font-size:.55rem;color:var(--muted);white-space:nowrap;overflow:hidden;max-width:100%', text: lab })))); };
  const stat = (n, t) => el('div', { class: 'stat' }, el('b', { text: String(n) }), el('span', { text: t }));
  const load = async () => { list.innerHTML = ''; fbk(msg, 'info', 'جارٍ التحميل…');
    try { const r = await call('adminActivity', { op: 'overview', period, grade }); msg.innerHTML = '';
      top.innerHTML = ''; const dd = r.days;
      top.append(el('div', { class: 'stats' }, stat(r.dau[dd[0]], 'نشِط اليوم'), stat(r.dau[dd[1]], 'نشِط أمس'), stat(r.everActive, 'نشِط خلال 30 يوماً'), stat(r.total, 'ملف طالب له نشاط مسجّل')),
        el('span', { class: 'note', text: 'عدد الطلاب النشِطين يومياً (آخر 14 يوماً):' }), bars(dd.slice(0, 14).map(x => [dname(x), r.dau[x]])),
        Object.keys(r.byGrade).length ? el('span', { class: 'note', text: 'اليوم حسب الصف: ' + Object.entries(r.byGrade).sort().map(([g, n]) => (g === '?' ? 'بدون صف' : 'الصف ' + g) + ': ' + n).join(' · ') }) : null);
      list.append(el('b', { text: (P.find(x => x[0] === period) || [])[1] + (grade ? ' — الصف ' + gradeName(grade) : ' — كل الصفوف') + ' (' + r.count + ' طالب)' }));
      if (!r.rows.length) list.append(el('span', { class: 'note', text: 'لا يوجد نشاط في هذه الفترة.' }));
      r.rows.forEach((x, i) => list.append(el('button', { class: 'kidrow', style: 'width:100%;text-align:start;cursor:pointer;font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px 10px;display:flex;gap:8px;align-items:center', onclick: () => student(x) },
        el('b', { style: 'min-width:28px;text-align:center', text: i < 3 ? ['🥇', '🥈', '🥉'][i] : String(i + 1) }), el('span', { style: 'font-size:1.4rem', text: x.av }),
        el('span', { style: 'flex:1;min-width:0' }, el('b', { text: x.name + (x.grade ? ' — الصف ' + gradeName(x.grade) : '') }), ' ', el('span', { class: 'tag ' + (x.sub ? 'sun' : ''), style: 'font-size:.68rem;padding:1px 7px', text: x.sub ? 'مشترك' : 'تجريبي' }),
          el('div', { class: 'note', style: 'font-size:.75rem', text: '⭐ ' + x.st + ' · ✔️ ' + x.r + (x.acc != null ? ' (' + x.acc + '%)' : '') + ' · ⏱️ ' + x.m + ' د · 📘 ' + x.lessons + ' درس · ' + x.level + (x.owner ? ' · وليّه: ' + x.owner : '') })),
        el('b', { style: 'color:var(--sea)', text: x.pts + ' ن' })))); }
    catch (e) { fbk(msg, 'bad', fnErr(e)); } };
  const drawCtrl = () => { ctrl.innerHTML = '';
    ctrl.append(el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, ...P.map(([k, t]) => el('button', { class: 'btn sm ' + (k === period ? '' : 'ghost'), text: t, onclick: () => { period = k; drawCtrl(); load(); } }))),
      el('div', { class: 'gpick' }, ...[['', 'كل الصفوف'], ...GRADES].map(([g, n]) => el('button', { class: 'btn ghost sm' + (grade === g ? ' on' : ''), text: n, onclick: () => { grade = g; drawCtrl(); load(); } })))); };
  const student = async x => { const w = el('div', { class: 'stack' }); list.innerHTML = ''; list.append(el('button', { class: 'btn ghost sm', style: 'align-self:flex-start', text: '→ رجوع للقائمة', onclick: load }), w); fbk(w, 'info', 'جارٍ التحميل…');
    try { const r = await call('adminActivity', { op: 'student', uid: x.uid, pid: x.pid }); w.innerHTML = ''; const st = r.stats; const now = Date.now();
      const dd = []; for (let i = 0; i < 14; i++) { const t = new Date(now - i * 864e5 + 2 * 3600e3).toISOString().slice(0, 10); dd.push(t); }
      const m14 = dd.reduce((a, d) => a + (st.mins[d] || 0), 0); let R = 0, W = 0; Object.values(st.log).forEach(L => { R += L.r || 0; W += L.w || 0; });
      const qz = st.qz || []; const qAvg = qz.length ? Math.round(qz.reduce((a, q) => a + (q.n ? q.sc / q.n : 0), 0) / qz.length * 100) : null;
      w.append(el('div', { style: 'display:flex;gap:10px;align-items:center' }, el('span', { style: 'font-size:2.6rem', text: r.av }),
          el('div', {}, el('b', { style: 'font-size:1.15rem', text: r.name }), el('div', { class: 'note', text: (r.grade ? 'الصف ' + gradeName(r.grade) + ' · ' : '') + (st.level || '') + ' · 🔥 ' + st.streak + ' أيام' }))),
        el('div', { class: 'note', text: (x.pid === 'me' ? 'الحساب: ' : 'ولي الأمر: ') + (r.owner.name || '—') + (r.owner.phone ? ' · ' + r.owner.phone : r.owner.email ? ' · ' + r.owner.email : '') + (r.owner.created ? ' · سجّل ' + fmtDate(r.owner.created) : '') }),
        el('div', { class: 'note', text: r.subs.length ? '✅ مشترك: ' + r.subs.map(s => s.name + ' حتى ' + fmtDate(s.end)).join('، ') : '🆓 غير مشترك (يستخدم الدروس المجانية)' }),
        el('div', { class: 'stats' }, stat(st.stars, 'نجمة'), stat(R + W ? Math.round(R * 100 / (R + W)) + '%' : '—', 'دقة الإجابات'), stat(Math.round(m14), 'دقيقة في 14 يوماً'), stat(qAvg != null ? qAvg + '%' : '—', 'متوسط الاختبارات')),
        el('span', { class: 'note', text: 'دقائق الدراسة يومياً (آخر 14 يوماً)' + (r.goal ? ' — الهدف ' + r.goal + ' د' : '') + ' · آخر نشاط: ' + (st.lastDay || '—') }), bars(dd.map(d => [dname(d), Math.round(st.mins[d] || 0)]), ' د'));
      const lr = Object.entries(st.lr || {}).sort((a, b) => (b[1].t || 0) - (a[1].t || 0));
      w.append(el('b', { text: '📘 الدروس (' + lr.length + ')' }));
      if (!lr.length) w.append(el('span', { class: 'note', text: 'لا توجد دروس مسجّلة.' }));
      lr.slice(0, 60).forEach(([id, L]) => { const f = D.findLesson && D.findLesson(id); const acc = L.r + L.w ? Math.round(L.r * 100 / (L.r + L.w)) : null;
        w.append(el('div', { class: 'kidrow', style: 'display:flex;justify-content:space-between;gap:8px' }, el('span', { style: 'min-width:0' }, el('b', { style: 'font-size:.88rem', text: f ? f.lesson.title : id }),
          el('div', { class: 'note', style: 'font-size:.72rem', text: (f ? f.subject.name + ' · ' : '') + (L.t ? fmtDate(L.t) : '') })),
          el('span', { class: 'note', style: 'white-space:nowrap;font-size:.75rem;color:' + (acc == null ? 'var(--muted)' : acc >= 80 ? '#15803d' : acc >= 50 ? '#b45309' : '#b91c1c'), text: '⭐' + (L.st || 0) + ' · ' + (acc != null ? acc + '%' : '—') + ' · ' + Math.round(L.m || 0) + 'د' }))); });
      if (qz.length) { w.append(el('b', { text: '📝 آخر الاختبارات' })); qz.slice(-10).reverse().forEach(q => { const f = D.findLesson && D.findLesson(q.l);
        w.append(el('div', { class: 'kidrow', style: 'display:flex;justify-content:space-between' }, el('span', { class: 'note', text: (f ? f.lesson.title : q.l) + ' · ' + fmtDate(q.t) }), el('b', { text: q.sc + '/' + q.n }))); }); }
    } catch (e) { fbk(w, 'bad', fnErr(e)); } };
  drawCtrl(); box._lazy = load;
  return box;
}

function arenaAdminBox() {
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '🏟️ ساحة المسابقات' }),
    el('span', { class: 'note', text: 'مسابقات رياضيات مباشرة مبرمجة تلقائياً (6 مستويات: المستوى 1 للصف الثاني … المستوى 6 للصف السابع فما فوق). الأسئلة تُولَّد عشوائياً لكل مسابقة ولا تتكرر داخلها، والترتيب بالدقة ثم السرعة.' }));
  const cfgW = el('div', { class: 'stack' }), listW = el('div', { class: 'stack' }), msg = el('div'); box.append(cfgW, msg, listW);
  const LVN = ['', 'م1·ص2', 'م2·ص3', 'م3·ص4', 'م4·ص5', 'م5·ص6', 'م6·ص7+'];
  const num = (v, lo, hi) => el('input', { type: 'number', min: lo, max: hi, value: v, style: 'width:90px' });
  const lab = (t, inp, hint) => el('label', { style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap' }, el('span', { style: 'min-width:150px', text: t }), inp, hint ? el('small', { class: 'note', text: hint }) : null);
  const tm = t => new Date(t).toLocaleString('ar-LY-u-nu-latn', { weekday: 'short', day: 'numeric', month: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Tripoli' });
  const ST = { open: 'الحجز مفتوح', live: 'جارية', done: 'انتهت', cancelled: 'أُلغيت (عدد قليل)' };
  const load = async () => { fbk(msg, 'info', 'جارٍ التحميل…');
    try { const r = await call('adminArena', { op: 'list' }); msg.innerHTML = ''; const c = r.cfg; cfgW.innerHTML = '';
      if (ACC.owner) {
        const on = el('input', { type: 'checkbox' }); on.checked = !!c.on;
        const who = el('select', {}, el('option', { value: 'all', text: 'كل المسجّلين (مجاني ومشترك)' }), el('option', { value: 'sub', text: 'المشتركين فقط' })); who.value = c.who === 'sub' ? 'sub' : 'all';
        const every = el('select', {}, ...[1, 2, 3, 4, 6, 8, 12, 24].map(h => el('option', { value: h, text: h === 1 ? 'كل ساعة' : h === 2 ? 'كل ساعتين' : h === 24 ? 'مرة واحدة يومياً' : 'كل ' + h + (h <= 10 ? ' ساعات' : ' ساعة') }))); every.value = c.every;
        const start = el('select', {}, ...Array.from({ length: 24 }, (_, h) => el('option', { value: h, text: (h % 12 || 12) + (h < 12 ? ' صباحاً' : ' مساءً') }))); start.value = c.start;
        const seats = num(c.seats, 2, 100), minP = num(c.minP, 2, 20), n = num(c.n, 5, 30), secs = num(c.secs, 5, 30), open = num(c.open, 10, 720);
        const lvs = [1, 2, 3, 4, 5, 6].map(v => { const x = el('input', { type: 'checkbox', value: v }); x.checked = (c.levels || []).includes(v); return x; });
        const slots = () => { const e = +every.value, st = +start.value; const H = []; for (let h = 0; h < 24; h++) if (((h - st) % e + e) % e === 0) H.push((h % 12 || 12) + (h < 12 ? 'ص' : 'م')); return H.join(' · '); };
        const sl = el('small', { class: 'note' }); const upd = () => sl.textContent = 'المواعيد اليومية (بتوقيت ليبيا): ' + slots(); every.onchange = upd; start.onchange = upd; upd();
        cfgW.append(el('label', { style: 'display:flex;gap:8px;align-items:center;font-weight:700;justify-content:flex-start' }, on, el('span', { style: 'flex:1', text: 'تفعيل الساحة (تظهر للمستخدمين)' })),
          lab('من يشارك', who), lab('تكرار المسابقة', every), lab('أول موعد في اليوم', start), sl,
          lab('أقصى عدد مقاعد', seats, 'لكل مستوى'), lab('أقل عدد للبدء', minP, 'وإلا تُلغى'), lab('عدد الأسئلة', n), lab('ثواني كل سؤال', secs), lab('فتح الحجز قبل البداية (دقيقة)', open),
          el('span', { text: 'المستويات المتاحة:' }), el('div', { class: 'row', style: 'gap:10px;flex-wrap:wrap' }, ...lvs.map((x, i) => el('label', { style: 'display:flex;gap:4px;align-items:center' }, x, el('span', { text: LVN[i + 1] })))),
          el('button', { class: 'btn sun', text: '💾 حفظ إعدادات المسابقات', onclick: async e => { const b = e.currentTarget; b.disabled = true;
            try { await call('adminArena', { op: 'cfg', on: on.checked, who: who.value, every: +every.value, start: +start.value, seats: +seats.value, minP: +minP.value, n: +n.value, secs: +secs.value, open: +open.value, levels: lvs.filter(x => x.checked).map(x => +x.value) });
              fbk(msg, 'ok', '✓ تم الحفظ. يظهر للمستخدمين خلال دقيقة.'); } catch (x) { fbk(msg, 'bad', fnErr(x)); } b.disabled = false; } }));
      } else cfgW.append(el('span', { class: 'note', text: 'الحالة: ' + (c.on ? '✅ مفعّلة' : '⛔ متوقفة') + ' · كل ' + c.every + ' ساعة · ' + c.seats + ' مقعد · ' + c.n + ' سؤال × ' + c.secs + ' ث' }));
      listW.innerHTML = ''; listW.append(el('b', { text: 'آخر 14 يوماً: ' + r.totals.comps + ' مسابقة · ' + r.totals.players + ' مشاركة' }));
      if (!r.list.length) listW.append(el('span', { class: 'note', text: 'لا توجد مسابقات بعد.' }));
      r.list.forEach(x => listW.append(el('div', { class: 'kidrow', style: 'display:flex;flex-direction:column;gap:4px' },
        el('div', { style: 'display:flex;justify-content:space-between;gap:8px' }, el('b', { text: tm(x.at) + ' — ' + LVN[x.lv] }), el('span', { class: 'note', text: '👥 ' + x.count + ' · ' + (ST[x.status] || x.status) })),
        ...x.winners.map(w => el('div', { class: 'note', style: 'font-size:.8rem', text: ['', '🥇', '🥈', '🥉'][w.rank] + ' ' + w.name + ' · ' + w.city + (w.school ? ' · ' + w.school : '') + ' · ' + w.score + ' ن' + (w.phone ? ' · ' + w.phone : '') })))));
    } catch (e) { fbk(msg, 'bad', fnErr(e)); } };
  box._lazy = load; return box;
}

/* ---------- admin safety: every section folded, sensitive buttons need a second press ---------- */
function fold(box, title) {
  const h = box.querySelector(':scope > b'); const t = title || (h ? h.textContent : 'قسم');
  if (h && !title) h.style.display = 'none';
  const d = el('details', { class: 'adm-fold' }, el('summary', {}, el('span', { text: t }), el('i', { text: '▾' })), box);
  d.addEventListener('toggle', () => { if (d.open && box._lazy) { const f = box._lazy; box._lazy = null; f(); } if (d.open && d.parentElement) d.parentElement.querySelectorAll(':scope > details.adm-fold[open]').forEach(x => { if (x !== d) x.open = false; }); });
  return d;
}
const RISKY = /حفظ|امنح|موافقة|رفض|إيقاف|نشر|تم التحويل|اجعله مشرفاً|إظهار|إخفاء|ربط قناة|إعادة ربط|تحويل/;
function adminSafety(s) {
  [...s.children].forEach(c => { if (c.classList && c.classList.contains('panel') && c.classList.contains('accbox')) { const ph = el('span'); s.replaceChild(ph, c); s.replaceChild(fold(c), ph); } });
  s.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button'); if (!b || !s.contains(b) || b.closest('summary')) return;
    const txt = b.textContent || ''; if (!RISKY.test(txt) || /تأكيد|اضغط مرة أخرى/.test(txt)) return;
    if (b.dataset.sure === '1') { b.dataset.sure = ''; clearTimeout(b._st); if (b._orig != null) { b.textContent = b._orig; b._orig = null; } b.classList.remove('adm-sure'); return; }
    e.preventDefault(); e.stopImmediatePropagation();
    b.dataset.sure = '1'; b._orig = txt; b.textContent = '⚠️ اضغط مرة أخرى للتأكيد: ' + txt.replace(/^[^\p{L}]+/u, '').slice(0, 30); b.classList.add('adm-sure');
    b._st = setTimeout(() => { if (b.isConnected && b.dataset.sure === '1') { b.dataset.sure = ''; b.textContent = b._orig; b._orig = null; b.classList.remove('adm-sure'); } }, 5000);
  }, true);
}
/* ---------- invites: claim on sign-up, share card in «حسابي», admin box ---------- */
async function claimRef() {
  const r = store.get('ref_in', null); if (!r || !r.c || Date.now() - r.at > 14 * 864e5) return;
  try { const x = await call('refClaim', { code: r.c }); store.set('ref_in', null);
    if (x.ok) { await loadSubs(); D.cheer && D.cheer('win'); store.set('ref_gift', x.days || 3); } } catch (e) { store.set('ref_in', null); }
}
function refBox() {
  const box = el('div', { class: 'panel accbox', style: 'border:2px solid #f59e0b' }, el('b', { text: '🎁 ادعُ عائلة واحصل على أيام مجانية' })); const m = el('div');
  const gift = store.get('ref_gift', 0); if (gift) { box.append(el('div', { class: 'feedback ok', text: '🎉 حصلت على ' + gift + ' أيام مجانية لأنك سجّلت من رابط صديق.' })); store.set('ref_gift', 0); }
  const body = el('div', { class: 'stack' }); box.append(body, m); body.append(el('span', { class: 'note', text: 'جارٍ التحميل…' }));
  call('refMine', {}).then(r => { body.innerHTML = ''; const C = r.cfg, S = r.stats; store.set('my_ref', r.code); if (!C.on) { box.remove(); return; }
    const link = 'https://mujtahid.ly/#i-' + r.code;
    const msgTxt = 'أبنائي يتعلمون المنهج الليبي بالصوت والصورة على منصة المجتهد 📚✨ سجّلوا من هذا الرابط واحصلوا على ' + C.invitee + ' أيام مجانية 🎁\n' + link;
    body.append(el('span', { class: 'note', text: 'شارك رابطك مع الأقارب والأصدقاء ومجموعات أولياء الأمور. كل عائلة تسجّل من رابطك ويبدأ أبناؤها الدراسة: ' + C.reg + ' يوم مجاني لك، وإذا اشتركت: ' + C.pay + ' أيام أخرى. وهم يحصلون على ' + C.invitee + ' أيام مجانية.' }),
      el('div', { class: 'code', dir: 'ltr', style: 'font-weight:800;word-break:break-all', text: link }),
      el('div', { class: 'row', style: 'gap:8px;flex-wrap:wrap' },
        el('a', { class: 'btn sun', href: 'https://wa.me/?text=' + encodeURIComponent(msgTxt), target: '_blank', rel: 'noopener', text: '💬 شارك على واتساب' }),
        el('button', { class: 'btn ghost', text: '📋 نسخ الرابط', onclick: async () => { try { await navigator.clipboard.writeText(msgTxt); fbk(m, 'ok', '✓ نُسخ.'); } catch (e) { fbk(m, 'info', link); } } }),
        navigator.share ? el('button', { class: 'btn ghost', text: '📤 مشاركة', onclick: () => navigator.share({ text: msgTxt }).catch(() => {}) }) : null),
      el('div', { class: 'stats' }, ...[[S.invited, 'عائلة سجّلت'], [S.active, 'بدأت الدراسة'], [S.paid, 'اشتركت'], [S.days, 'يوم مجاني حصلت عليه']].map(([n, t]) => el('div', { class: 'stat' }, el('b', { text: String(n) }), el('span', { text: t })))));
    { const tp = trialPick(); if (tp) body.append(tp); }
  }).catch(e => { body.innerHTML = ''; fbk(m, 'bad', fnErr(e)); });
  return box;
}
function refAdminBox() {
  const box = el('div', { class: 'panel accbox' }, el('b', { text: '🎁 الدعوات واختبار المستوى' }));
  const body = el('div', { class: 'stack' }), m = el('div'); box.append(body, m);
  box._lazy = () => { body.append(el('span', { class: 'note', text: 'جارٍ التحميل…' }));
    call('adminRefs', { op: 'list' }).then(r => { body.innerHTML = ''; const C = r.cfg;
      const num = (k, t) => { const i = el('input', { type: 'number', min: '0', value: String(C[k]), style: 'width:90px', oninput: e => { C[k] = Number(e.target.value); } }); return el('label', { class: 'prow' }, el('span', { text: t }), i); };
      const on = el('input', { type: 'checkbox', checked: C.on ? '' : null, onchange: e => { C.on = e.target.checked; } });
      const tb = r.tests || {}; const days = Object.keys(tb.byDay || {}).sort().reverse().slice(0, 7);
      body.append(el('div', { class: 'stats' }, ...[[r.total.invited, 'سجّلوا من دعوة'], [r.total.active, 'بدأوا الدراسة'], [r.total.paid, 'اشتركوا من دعوة'], [tb.n || 0, 'اختبار مستوى (30 يوماً)'], [tb.reg || 0, 'اختبار من مسجّلين']].map(([n, t]) => el('div', { class: 'stat' }, el('b', { text: String(n) }), el('span', { text: t })))),
        days.length ? el('span', { class: 'note', text: 'اختبارات المستوى: ' + days.map(d => d.slice(5) + ': ' + tb.byDay[d]).join(' · ') }) : null,
        el('span', { class: 'note', text: 'رابط اختبار المستوى للإعلانات: https://mujtahid.ly/#test' }),
        el('b', { text: '⚙️ الإعدادات' }), el('label', { class: 'sndrow' }, on, el('b', { text: 'تفعيل الدعوات' })),
        num('invitee', 'أيام مجانية للمدعو عند التسجيل'), num('reg', 'أيام للداعي عندما يبدأ صديقه الدراسة'), num('pay', 'أيام إضافية للداعي عندما يشترك صديقه'), num('cap', 'حد أيام التسجيلات للداعي'), num('trialN', 'عدد الدروس المفتوحة من كل كتاب في الأيام المجانية'),
        el('button', { class: 'btn', text: '💾 حفظ إعدادات الدعوات', onclick: async () => { try { await call('adminRefs', { op: 'cfg', ...C }); await loadAccess(); fbk(m, 'ok', '✓ حُفظت.'); } catch (e) { fbk(m, 'bad', fnErr(e)); } } }),
        el('b', { text: '🏅 أكثر الداعين' }));
      if (!r.top.length) body.append(el('span', { class: 'note', text: 'لا توجد دعوات بعد.' }));
      r.top.forEach(t => body.append(el('div', { class: 'kidrow', style: 'display:flex;justify-content:space-between;gap:6px' }, el('span', {}, el('b', { text: t.name || '—' }), el('span', { class: 'note', dir: 'ltr', text: ' ' + t.phone })),
        el('span', { class: 'note', text: t.invited + ' سجّل · ' + t.active + ' نشِط · ' + t.paid + ' اشترك · ' + t.days + ' يوم' }))));
    }).catch(e => { body.innerHTML = ''; fbk(m, 'bad', fnErr(e)); }); };
  return box;
}

function renderAdmin() {
  if (!ACC.user) { go('login'); return; }
  const s = page('لوحة الإدارة', ACC.owner ? 'المجتهد' : 'مشرف — حسب صلاحياتك', 'account');
  if (!ACC.isAdmin) { const m = el('div'); s.append(m); fbk(m, 'bad', 'هذه الصفحة للإدارة فقط.'); return; }
  s.classList.add('kx-adm'); s.append(el('div', { class: 'gx-hero', style: '--h1:#334a9e;--h2:#1b2660' }, el('img', { src: 'img/ui/n_acc.webp', alt: '' }), el('div', {}, el('b', { text: '🛠 لوحة الإدارة' }), el('span', { text: ACC.owner ? 'كل الأدوات بين يديك — افتح القسم الذي تحتاجه' : 'مشرف — الأقسام حسب صلاحياتك' }))));
  const can = ACC.can, teachAny = can('teach_req') || can('teach_courses') || can('teach_wd');
  if (teachAny && ACC.teachAdminAlert) s.append(ACC.teachAdminAlert());
  if (can('ax')) { const bd = el('span', { class: 'ax-bd', style: 'background:#e8384f;color:#fff;border-radius:99px;padding:0 8px;font-size:.8rem;margin-inline-start:6px', hidden: true });
    s.append(el('button', { class: 'btn sun', style: 'width:100%;font-size:1.05rem;padding:14px', onclick: () => go('admin-ax') }, '📈 تحليلات المنصة والتحويلات', bd));
    s.append(el('button', { class: 'btn', style: 'width:100%;font-size:1.05rem;padding:14px', onclick: () => { store.set('ax_tab', 'full'); go('admin-ax'); } }, '📑 التقرير الشامل للمنصة'));
    call('adminAx', { op: 'alerts', n: 10 }).then(r => { const n = (r.list || []).filter(x => !x.read).length; if (n) { bd.hidden = false; bd.textContent = n + ' تنبيه جديد'; } }).catch(() => {}); }
  const statsHost = el('div'), listHost = el('div');
  if (can('stats')) { s.append(statsHost); fbk(statsHost, 'info', 'جارٍ تحميل الإحصائيات…'); }
  if (can('usage')) s.append(usageBox());
  if (can('stats')) s.append(heroesBox());
  if (can('grant')) s.append(grantBox());
  if (can('browse')) s.append(browseBox());
  if (ACC.owner) s.append(staffBox());
  if (can('support')) { const hb = el('div', { id: 'adm-tk' }); s.append(hb); import('./help.js').then(m => hb.append(m.adminBox(helpCtx()))).catch(() => {});
    /* تنبيه أعلى اللوحة عند وجود تذاكر مفتوحة */
    const tb = el('button', { class: 'btn', style: 'width:100%;font-size:1.05rem;padding:14px;background:#e8384f;border-color:#e8384f;color:#fff', hidden: true, onclick: () => { const t = document.getElementById('adm-tk'); t && t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
    s.querySelector('.gx-hero').after(tb); ACC.tkPoll().then(() => { if (ACC.tkOpen) { tb.hidden = false; tb.textContent = '🎫 ' + ACC.tkOpen + (ACC.tkOpen === 1 ? ' تذكرة دعم جديدة تنتظر ردك' : ' تذاكر دعم تنتظر ردك') + ' ←'; } }); }
  if (can('plans')) s.append(ordersBox(), plansBox());
  if (can('plans') || can('stats')) s.append(refAdminBox());
  if (can('stats') || can('push')) s.append(arenaAdminBox());
  if (can('push')) s.append(pushBox());
  if (can('tts')) s.append(ttsBox());
  if (can('access')) s.append(accessBox(), booksBox(), solBox());
  if (can('materials')) s.append(matBox());
  if (teachAny) s.append(ACC.teachAdminBox());
  adminSafety(s);
  if (!can('stats')) return;
  s.append(fold(listHost, '📋 آخر الاشتراكات الفعّالة (مع زر الإلغاء)'));
  call('adminStats', {}).then(d => {
    statsHost.innerHTML = ''; const st = statsHost; const s0 = s;
    { const s = st;
    const card = (n, t) => el('div', { class: 'stat' }, el('b', { text: String(n) }), el('span', { text: t }));
    s.append(el('h3', { text: 'المستخدمون' }), el('div', { class: 'stats' },
      card(d.users, 'كل الحسابات'), card(d.roles.student || 0, 'طلاب'), card(d.roles.parent || 0, 'أولياء أمور'),
      card(d.roles.teacher || 0, 'معلمون'), card(d.kids, 'أبناء مسجّلون عند أولياء الأمور')));
    s.append(el('h3', { text: 'الاشتراكات الفعّالة' }), el('div', { class: 'stats' },
      card(d.activeSubs, 'كل الاشتراكات'), card(d.payingStudents, 'طلاب مشتركون'), card(d.payingParents, 'أولياء أمور مشتركون'),
      card(d.payingTeachers, 'معلمون مشتركون'), card(d.kidsCovered, 'أبناء مشمولون باشتراك عائلة'), card(d.byKind.gift || 0, 'اشتراكات مجانية (منح)'),
      card(d.paidOrders, 'عمليات دفع ناجحة'), card(d.revenue + ' د.ل', 'إجمالي المدفوعات')));
    }
    { const s = listHost;
    // list
    const tb = el('div', { class: 'stack' });
    d.list.forEach(x => { const sc = x.scope || {}; const what = (x.planName || (KINDS[x.kind] || ['', x.kind])[1]) + (sc.grades && sc.grades[0] !== '*' ? ' — الصف ' + gradeName(sc.grades[0]) : sc.grades ? ' — كل الصفوف' : '') + (sc.subjects && sc.subjects[0] && sc.subjects[0] !== '*' ? ' — ' + sc.subjects[0] : '');
      tb.append(el('div', { class: 'kidrow' }, el('span', {}, el('b', { text: (x.name || '—') + ' (' + (ROLE_AR[x.role] || '') + ')' }), el('span', { class: 'note', text: ' — ' + what + (x.amount ? ' — ' + x.amount + ' د.ل' : '') + ' — حتى ' + fmtDate(x.end) + (x.note ? ' — ' + x.note : '') })),
        el('span', { class: 'note', dir: 'ltr', text: (x.phone || '').replace('+218', '0') }),
        !ACC.can('grant') ? null : el('button', { class: 'btn ghost sm', text: 'إلغاء', onclick: async e => { const b = e.currentTarget; if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = 'تأكيد الإلغاء'; return; }
          try { await call('adminRevoke', { id: x.id }); b.closest('.kidrow').remove(); } catch (er) { b.textContent = fnErr(er); } } }))); });
    s.append(el('h3', { text: 'آخر الاشتراكات الفعّالة (' + d.list.length + ')' }), tb);
    }
  }).catch(e => fbk(statsHost, 'bad', fnErr(e)));
}

loadAccess().then(() => { if (D.App.catalog) D.route(); });
let ACC_VIS = Date.now(); /* عند الرجوع للتطبيق: نعيد قراءة الإعدادات والاشتراك مرة كل 5 دقائق على الأكثر */
document.addEventListener('visibilitychange', async () => { if (document.visibilityState === 'visible') { if (Date.now() - ACC_VIS < 5 * 60000) return; ACC_VIS = Date.now(); const o = JSON.stringify(ACC.access || {}); await loadAccess(); if (JSON.stringify(ACC.access) !== o && D.App.catalog && !/^#(admin|account)/.test(location.hash)) D.route(); } if (document.visibilityState === 'visible' && ACC.kid) { try { const d = await getDoc(pref(ACC.kid.pid)); if (d.exists()) { const old = JSON.stringify(ACC.profiles[0] && ACC.profiles[0].ctrl || null); ACC.profiles = [{ id: d.id, ...d.data() }]; if (JSON.stringify(d.data().ctrl || null) !== old && D.App.catalog) D.route(); } } catch (e) {} }
  if (document.visibilityState === 'visible' && ACC.user && ACC.profile) { const n = ACC.subs.length; await loadSubs(); if (ACC.subs.length !== n && D.App.catalog && !/^#(admin|account)/.test(location.hash)) D.route(); } });

/* ---------- دليل ولي الأمر: خطوات قصيرة قابلة للتخطي، ويمكن فتحه لاحقاً من «حسابي» ---------- */
const GUIDE = [
  ['📚', 'ما هي منصة المجتهد؟', 'دروس المنهج الليبي بالصوت والصورة، من الصف الأول حتى الأول الثانوي، مطابقة لكتب الوزارة، مع تمارين وتصحيح فوري.'],
  ['🌟', 'كيف يستفيد أبناؤك؟', 'يدرس الابن الدرس خطوة بخطوة، ويحل التمارين ويجمع النجوم، ويراجع أخطاءه، ويتنافس مع زملائه في لوحة الأبطال.'],
  ['➕', 'أضف أبناءك', 'من صفحة «أبنائي» اكتب اسم ابنك أو ابنتك واضغط «أضف». يمكنك إضافة حتى 6 أبناء في حساب واحد.'],
  ['🎒', 'حدّد صف كل ابن', 'عند الإضافة اختر صفه الدراسي. يرى كل ابن مواد صفه فقط تلقائياً، فلا يتشتت.'],
  ['📖', 'اختيار المواد والدروس', 'اضغط «ابدأ الدراسة» تحت اسم الابن لتظهر مواد صفه، ثم يختار المادة ويبدأ من «ابدأ أول درس». المواد المجانية: التربية الإسلامية والتربية الوطنية.'],
  ['📊', 'تابع مستوى أبنائك', 'زر 📊 تحت اسم الابن يعرض تقريره: دقائق الدراسة، والنجوم، والإجابات الصحيحة والخاطئة، ونقاط القوة والضعف.'],
  ['🎛️', 'التحكم الأبوي', 'زر 🎛️ لاختيار المواد والدروس التي تظهر له والأصوات، وزر 📅 لجدول الدراسة والاستراحة، وزر 📱 لربط هاتف ابنك برمز أو QR دون كلمة مرور.'],
];
function renderGuide(i = 0) {
  if (!ACC.user || !isAdult()) { go('home'); return; }
  i = Math.max(0, Math.min(GUIDE.length - 1, +i || 0)); AXe('tour_step', { i: i + 1 });
  const [ic, t, d] = GUIDE[i]; const last = i === GUIDE.length - 1;
  const finish = (skip) => { store.set('guide_done', 1); AXe(skip ? 'tour_skip' : 'tour_done', { i: i + 1 }); go(kidsOf().length ? 'who' : 'kids'); };
  const s = page('دليل ولي الأمر', 'خطوة ' + (i + 1) + ' من ' + GUIDE.length, null);
  s.append(el('div', { class: 'panel', style: 'text-align:center;padding:26px 18px;display:flex;flex-direction:column;gap:12px;align-items:center' },
    el('div', { style: 'font-size:3.4rem;line-height:1', text: ic }), el('h2', { style: 'margin:0', text: t }), el('p', { style: 'margin:0;font-size:1.05rem;line-height:1.9', text: d }),
    el('div', { style: 'display:flex;gap:6px;justify-content:center' }, ...GUIDE.map((_, k) => el('span', { style: 'width:' + (k === i ? 22 : 8) + 'px;height:8px;border-radius:9px;background:' + (k <= i ? '#1f72e0' : 'var(--line)') })))),
    el('div', { class: 'row', style: 'gap:8px;margin-top:12px' },
      i ? el('button', { class: 'btn ghost', text: '→ السابق', onclick: () => renderGuide(i - 1) }) : null,
      el('button', { class: 'btn sun', style: 'flex:1', text: last ? (kidsOf().length ? 'تم، لنبدأ ←' : '➕ أضف ابنك الأول ←') : 'التالي ←', onclick: () => last ? finish(false) : renderGuide(i + 1) })),
    last ? null : el('button', { class: 'st-link', style: 'margin-top:8px;color:var(--muted)', text: 'تخطَّ الدليل (يمكنك فتحه لاحقاً من «حسابي»)', onclick: () => finish(true) }));
}
function renderAxAdmin() { if (!ACC.user) { go('login'); return; } const s = page('تحليلات المنصة', 'جارٍ التحميل…', 'admin');
  import('./axadmin.js').then(m => m.default({ call, fnErr, ACC, page, fbk, D, el, go, store })).catch(() => fbk(s, 'bad', 'تعذّر التحميل. تحقق من الاتصال.')); }
const devCtx = () => ({ call, fnErr, ACC, page, fbk, D, el, go, store, setActive, auth, gradeName, loadQR });
function renderDevicesPage() { if (!ACC.user || !isAdult()) { go('login'); return; } page('📱 أجهزتي المرتبطة', 'جارٍ التحميل…', 'who'); import('./devices.js').then(m => m.renderDevices(devCtx())).catch(() => fbk(D.root, 'bad', 'تعذّر التحميل.')); }
const helpCtx = () => ({ call, fnErr, ACC, page, fbk, D, el, go, store, GRADES, gradeName, loadSubs, onSeen: () => helpBadge(0) });
function renderHelpPage() { const o = ACC.helpOpt; ACC.helpOpt = null; page('💬 المساعدة', 'جارٍ التحميل…', 'home'); import('./help.js').then(m => m.renderHelp(helpCtx(), o)).catch(() => fbk(D.root, 'bad', 'تعذّر التحميل. تحقق من الاتصال.')); }
/* زر «مساعدة» العائم: يظهر في الصفحات العامة (ليس داخل الدرس أو الاختبار أو وضع الطفل) */
const HELP_CTX = h => /^(subscribe)$/.test(h) ? 'pay' : /^paid-/.test(h) ? 'paid' : /^(login|login-phone|login-email|onboard)$/.test(h) ? 'login' : /^(kids|kid-|who|guide)/.test(h) ? 'kids' : /^devices/.test(h) ? 'devices' : h === 'account' ? 'account' : /^(studio|tch-|courses|crs-|cpaid-)/.test(h) ? 'teach' : /^g\d|^gs/.test(h) ? 'lessons' : 'home';
let HB = null;
function helpBadge(n) { if (HB) HB.querySelector('i').textContent = n ? String(n) : ''; if (HB) HB.classList.toggle('has', !!n); }
function helpFab() { const h = (location.hash || '').slice(1);
  if (!HB) { HB = el('button', { class: 'hp-fab', 'aria-label': 'المساعدة', onclick: () => { store.set('help_ctx', HELP_CTX((location.hash || '').slice(1))); AXe('help_fab', { ctx: store.get('help_ctx', '') }); go('help'); } }, el('span', { text: '💬' }), el('b', { text: 'مساعدة' }), el('i')); document.body.append(HB);
    setTimeout(() => import('./help.js').then(m => m.unread(helpCtx())).then(helpBadge).catch(() => {}), 4000); }
  HB.hidden = !!ACC.kid || /^(l-|help|admin|test|tst|arena|ob-|devices-lock|kids-mode|exam)/.test(h) || document.body.classList.contains('wl-on'); }
window.addEventListener('hashchange', () => setTimeout(helpFab, 50));
const ROUTES = { matshop: () => { page('📦 مكتبة المعلم', 'جارٍ التحميل…', 'home'); import('./shop.js').then(m => m.default({ page, el, call, fbk, fnErr, go, ACC })).catch(() => fbk(D.root, 'bad', 'تعذّر التحميل. تحقق من الاتصال.')); }, help: renderHelpPage, devices: renderDevicesPage, guide: () => renderGuide(0), 'admin-ax': renderAxAdmin, admin: renderAdmin, subscribe: renderSubscribe, login: renderLogin, 'login-phone': () => authForm('phone'), 'login-email': () => authForm('email'), onboard: renderOnboard, kids: renderKids, who: renderWho, account: renderAccount };
initTeach({ call, fnErr, ACC, page, fbk, D, el, go, store });
ACC.route = h => { if (ACC.guardRoute && ACC.guardRoute(h)) return true; if (ACC.teachRoute && ACC.teachRoute(h)) return true; const pm = /^paid-([A-Za-z0-9]{10,40})(-x)?$/.exec(h); const lm = /^link(?:-(\d{6}))?$/.exec(h); if (lm) { if (!ACC.ready) { page('…', 'جارٍ التحميل', 'home'); return true; } renderLink(lm[1]); return true; }
  const tk = /^tt-([A-Za-z0-9]{1,30})$/.exec(h); if (tk) { if (!ACC.ready) { page('…', 'جارٍ التحميل', 'home'); return true; } renderTT(tk[1]); return true; }
  const ck = /^ctrl-([A-Za-z0-9]{1,30})$/.exec(h); if (ck) { if (!ACC.ready) { page('…', 'جارٍ التحميل', 'home'); return true; } renderCtrl(ck[1]); return true; }
  const dw = /^devices-(fam|shared|own|lock-[A-Za-z0-9_-]{6,40})$/.exec(h); if (dw) { if (!ACC.ready) { page('…', 'جارٍ التحميل', 'home'); return true; } if (!ACC.user || !isAdult()) { go('login'); return true; } import('./devices.js').then(m => m.renderSetup(devCtx(), h)).catch(e => fbk(page('⚠️', '', 'who'), 'bad', 'تعذّر التحميل: ' + (e.message || e))); return true; }
  const lk = /^linkkid-([A-Za-z0-9]{1,30})$/.exec(h); if (lk) { if (!ACC.ready) { page('…', 'جارٍ التحميل', 'home'); return true; } renderLinkKid(lk[1]); return true; }
  const km = /^kid-([A-Za-z0-9]{1,30})$/.exec(h); const f = pm ? () => renderPaid(pm[1], !!pm[2]) : km ? () => renderKid(km[1]) : ROUTES[h]; if (!f) return false; if (!ACC.ready) { page('…', 'جارٍ التحميل', 'home'); return true; } if (ACC.loadError && ACC.user) { showLoadError(); return true; } f(); return true; };

/* ---------- auth state ---------- */
const withTimeout = (pr, ms = 8000) => Promise.race([pr, new Promise((_, rej) => setTimeout(() => rej({ code: 'timeout' }), ms))]);
onAuthStateChanged(auth, async user => {
  ACC.user = user; ACC.profile = null; ACC.profiles = []; ACC.loadError = null;
  try {
    ACC.kid = null; ACC.co = null;
    if (user && user.isAnonymous) {
      const tr = await withTimeout(user.getIdTokenResult()).catch(() => null);
      const c = (tr && tr.claims) || {};
      if (c.kidOf) {
        ACC.kid = { parent: c.kidOf, pid: c.kidPid };
        try { const d = await withTimeout(getDoc(pref(c.kidPid)));
          if (!d.exists()) throw { code: 'unlinked' };
          ACC.profiles = [{ id: d.id, ...d.data() }]; ACC.profile = { role: 'kid', name: d.data().name };
          await withTimeout(loadSubs()); ACC.pid = c.kidPid; store.set('acc_pid', c.kidPid);
          withTimeout(pullProgress(c.kidPid)).catch(() => {}); pullStats(c.kidPid);
        } catch (e) { if (e.code === 'permission-denied' || e.code === 'unlinked') { ACC.kid = null; ACC.unlinked = true; await signOut(auth); return; } console.error('kid', e); ACC.loadError = e; }
      } else if (!ACC.linking) { await signOut(auth); return; }
    }
    else if (user) {
      try { const tr = await withTimeout(user.getIdTokenResult()).catch(() => null); if (tr && tr.claims && tr.claims.coOf) ACC.co = { owner: tr.claims.coOf };
        const snap = await withTimeout(getDoc(uref())); ACC.profile = snap.exists() && snap.data().role ? snap.data() : null; /* وثيقة بلا نوع حساب = حساب لم يكتمل */ if (ACC.profile) { await withTimeout(loadProfiles()); await withTimeout(loadSubs()); } }
      catch (e) { console.error('profile', e); ACC.loadError = e; }
      { const ak = 'adm2_' + user.uid; let A = store.get(ak, null);
        const applyA = A => { ACC.isAdmin = !!A; ACC.owner = !!(A && A.owner); ACC.perms = (A && A.perms) || []; ACC.adminBrowse = ACC.can('browse') && !!store.get('admin_browse', false); if (!ACC.adminBrowse) store.set('admin_browse', false); };
        const fetchA = async () => { try { const r = await call('adminCheck', {}); return { owner: !!r.owner, perms: r.perms || [] }; } catch (e) { return /permission|unauthenticated/.test(e.code || '') ? false : null; } };
        if (A === null) { A = await fetchA(); if (A !== null) store.set(ak, A); }
        applyA(A);
        fetchA().then(B => { if (B !== null && JSON.stringify(B) !== JSON.stringify(A)) { store.set(ak, B); applyA(B); } ACC.tkPoll(); }); }
      if (ACC.profiles.length && !ACC.profiles.some(p => p.id === ACC.pid)) await setActive(ACC.profiles.length === 1 ? ACC.profiles[0].id : null);
      else if (ACC.pid && !ACC.loadError) withTimeout(pullProgress(ACC.pid)).catch(() => {});
    } else { ACC.pid = null; store.set('acc_pid', null); }
  } catch (e) { console.error('auth', e); ACC.loadError = e; }
  ACC.ready = true; pushRefresh(); helpFab();
  // حارس الأجهزة: جهاز ابن (خاص/مشترك/بجدول) أو هاتف الأسرة في «وضع الأبناء»
  try { if (ACC.kid || (user && !user.isAnonymous && localStorage.getItem('mj_fam_mode') === '1')) import('./devices.js').then(m => m.boot(devCtx())).catch(() => {}); } catch (e) {}
  const h = location.hash.replace(/^#/, '');
  if (window.AX) { AX.uid = user ? user.uid : null; if (user && !user.isAnonymous) { if (!ACC.profile && !ACC.loadError) AXe('reg_auth', { m: (user.providerData[0] || {}).providerId === 'google.com' ? 'google' : phoneOf(user) ? 'phone' : 'email' }, user.uid); else if (ACC.profile && /^login/.test(h)) AXe('login_done', { role: ACC.profile.role }, user.uid); } if (user) AX.flush(); }
  if (ACC.linking) return;
  if (ACC.kid && (h === 'login' || h === 'who' || h === 'kids' || h === 'onboard')) { go('home'); return; }
  if (!user && ACC.unlinked) { ACC.unlinked = false; go('link'); return; }
  if (user && ACC.loadError) { if (ROUTES[h] || !h || h === 'home') { showLoadError(); return; } }
  else if (user && store.get('pend_pay', null) && /^(login|onboard)/.test(h)) { go('subscribe'); return; }
  else if (user && !ACC.profile) { go('onboard'); return; }
  else if (user && h === 'login') { go(isAdult() ? (ACC.profiles.length ? 'who' : 'kids') : 'home'); return; }
  else if (user && isAdult() && !ACC.pid && (!h || h === 'home')) { go(ACC.profiles.length ? 'who' : 'kids'); return; }
  if (D.App.catalog) D.route();
});
function showLoadError() {
  const e = ACC.loadError || {};
  const s = page('تعذّر تحميل حسابك', 'الدروس تعمل بشكل عادي', 'home');
  s.append(el('div', { class: 'feedback bad', text: 'لم نتمكن من الاتصال بقاعدة البيانات. تحقق من الإنترنت ثم أعد المحاولة.' }),
    el('p', { class: 'note', dir: 'ltr', style: 'text-align:right', text: 'code: ' + (e.code || e.message || e) }),
    el('div', { class: 'row', style: 'gap:8px' }, el('button', { class: 'btn', text: '↺ أعد المحاولة', onclick: () => location.reload() }),
      el('button', { class: 'btn ghost', text: 'الدروس', onclick: () => { ACC.loadError = null; location.hash = 'home'; D.route(); } }),
      el('button', { class: 'btn ghost', text: 'تسجيل الخروج', onclick: async () => { await signOut(auth); } })));
}

