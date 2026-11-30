import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore, doc, getDocFromServer, onSnapshot, runTransaction } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

const app = initializeApp({
  apiKey: 'AIzaSyC2pzq8Qd879zhWepHH9vCjozf_IOPYajk',
  authDomain: 'stream-shelf-marktdodds.firebaseapp.com',
  projectId: 'stream-shelf-marktdodds',
  appId: '1:352652222623:web:c814f8bdae6df4effdc2aa'
});
const auth = getAuth(app);
const db = getFirestore(app);
const status = document.querySelector('#sync-status');
const loginStatus = document.querySelector('#login-status');
const loginButton = document.querySelector('#login-button');
const signIn = document.querySelector('#sync-sign-in');
const signOutButton = document.querySelector('#sync-sign-out');
let user = null, unsubscribe = null, flushing = false, ready = false;
const queueKey = uid => `shelf-sync-queue:${uid}`;
const readQueue = uid => { try { return JSON.parse(localStorage.getItem(queueKey(uid)) || '[]'); } catch { return []; } };
const writeQueue = (uid, queue) => localStorage.setItem(queueKey(uid), JSON.stringify(queue));
const itemId = item => `${item.type}_${item.id}`;
const readHistory = () => { try { return JSON.parse(localStorage.getItem('shelf-history') || '[]'); } catch { return []; } };

function setStatus(message) { status.textContent = message; loginStatus.textContent = message; }
function localRefresh() {
  const page = location.hash.slice(1) || 'home';
  if (page === 'home' || page === 'history') window.dispatchEvent(new Event('shelf-sync'));
}
function applyChanges(data, changes) {
  const next = { ...data, items: { ...data.items } };
  for (const change of changes) {
    if (change.kind === 'key') {
      if (change.updatedAt >= (next.keyUpdatedAt || 0)) {
        next.tmdbKey = change.value;
        next.keyUpdatedAt = change.updatedAt;
      }
    } else {
      const previous = next.items[change.id];
      if (!previous || change.updatedAt >= previous.updatedAt) {
        next.items[change.id] = { updatedAt: change.updatedAt, item: change.item || null };
      }
    }
  }
  return next;
}
function reflect(data, uid) {
  const merged = applyChanges(data, readQueue(uid));
  const list = Object.values(merged.items || {}).filter(entry => entry.item).map(entry => entry.item)
    .sort((a, b) => (b.watchedAt || 0) - (a.watchedAt || 0)).slice(0, 50);
  localStorage.setItem('shelf-history', JSON.stringify(list));
  if (typeof merged.tmdbKey === 'string') localStorage.setItem('tmdb-key', merged.tmdbKey);
  localRefresh();
}
async function flush() {
  if (!user || !ready || flushing) return;
  const uid = user.uid, changes = readQueue(uid);
  if (!changes.length) { setStatus('Signed in. Changes are synced.'); return; }
  flushing = true;
  let succeeded = false;
  setStatus('Syncing changes…');
  try {
    const ref = doc(db, 'users', uid);
    await runTransaction(db, async transaction => {
      const snapshot = await transaction.get(ref);
      transaction.set(ref, applyChanges(snapshot.data() || {}, changes));
    });
    const remaining = readQueue(uid);
    writeQueue(uid, remaining.slice(changes.length));
    setStatus(remaining.length > changes.length ? 'Syncing changes…' : 'Signed in. Changes are synced.');
    succeeded = true;
  } catch (error) {
    console.error('Firebase sync failed:', error);
    setStatus('Sync failed. Changes remain on this device and will retry when online.');
  } finally {
    flushing = false;
  }
  if (succeeded && user?.uid === uid && readQueue(uid).length) flush();
}
function enqueue(change) {
  if (!user) return;
  const queue = readQueue(user.uid);
  queue.push({ ...change, updatedAt: Date.now() });
  writeQueue(user.uid, queue);
  flush();
}
window.shelfCloud = {
  saveKey: value => enqueue({ kind: 'key', value }),
  saveHistory: item => enqueue({ kind: 'item', id: itemId(item), item }),
  removeHistory: item => enqueue({ kind: 'item', id: itemId(item), item: null })
};

async function connect(account) {
  if (unsubscribe) unsubscribe();
  user = account; ready = false;
  signIn.hidden = !!account;
  signOutButton.hidden = !account;
  if (!account) {
    document.body.classList.add('locked');
    document.querySelector('#app').replaceChildren();
    if (document.querySelector('#settings').open) document.querySelector('#settings').close();
    loginButton.disabled = false;
    setStatus('Sign in with your Google account.');
    return;
  }
  if (account.email !== 'marktdodds@gmail.com' || !account.emailVerified) {
    await signOut(auth);
    setStatus('Only the configured Google account can use sync.');
    return;
  }
  document.body.classList.remove('locked');
  window.dispatchEvent(new Event('shelf-authenticated'));
  setStatus('Connecting to your cloud library…');
  const uid = account.uid, ref = doc(db, 'users', uid);
  try {
    const snapshot = await getDocFromServer(ref);
    if (user?.uid !== uid) return;
    const data = snapshot.data() || {};
    const migrationKey = `shelf-migrated:${uid}`;
    if (!localStorage.getItem(migrationKey)) {
      const changes = readQueue(uid);
      for (const item of readHistory()) {
        const id = itemId(item), old = data.items?.[id];
        if (!old || (item.watchedAt || 0) > old.updatedAt) changes.push({ kind: 'item', id, item, updatedAt: item.watchedAt || Date.now() });
      }
      const existingKey = localStorage.getItem('tmdb-key');
      if (existingKey && data.tmdbKey === undefined) changes.push({ kind: 'key', value: existingKey, updatedAt: Date.now() });
      writeQueue(uid, changes);
      localStorage.setItem(migrationKey, '1');
    }
    reflect(data, uid);
    ready = true;
    unsubscribe = onSnapshot(ref, snapshot => {
      if (user?.uid !== uid) return;
      reflect(snapshot.data() || {}, uid);
      if (!readQueue(uid).length) setStatus('Signed in. Changes are synced.');
    }, error => { console.error('Firebase listener failed:', error); setStatus('Cloud sync failed. Check your connection and Firestore rules.'); });
    flush();
  } catch (error) {
    console.error('Firebase connection failed:', error);
    setStatus('Cloud connection failed. Local data is unchanged; reopen the app to retry.');
  }
}
const startSignIn = () => signInWithPopup(auth, new GoogleAuthProvider()).catch(error => { console.error('Google sign-in failed:', error); setStatus(`Sign-in failed: ${error.message}`); });
signIn.onclick = startSignIn;
loginButton.onclick = startSignIn;
signOutButton.onclick = () => signOut(auth).catch(error => { console.error('Sign-out failed:', error); setStatus('Could not sign out.'); });
window.addEventListener('online', () => { if (user && !ready) connect(user); else flush(); });
onAuthStateChanged(auth, connect, error => { console.error('Authentication failed:', error); loginButton.disabled = false; setStatus('Cloud authentication failed.'); });
