// Firestore access for the browser: reads, live queries and the team's content edits
// (each committed together with an audit entry).
import {
  collection, doc, getDoc, getDocs, getCountFromServer, onSnapshot, query, where, orderBy, limit, writeBatch, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase.js';
import { session } from '../core/session.js';
import { track } from '../core/dom.js';

export { serverTimestamp };
const col = (name) => collection(db, ...name.split('/'));
export const ref = (name, id) => (id ? doc(db, ...name.split('/'), id) : doc(col(name)));
export const newId = (name) => doc(col(name)).id;
const shape = (snap) => ({ id: snap.id, ...snap.data() });

function build(name, { where: filters = [], orderBy: order, limit: max } = {}) {
  const parts = filters.filter(Boolean).map(([f, op, v]) => where(f, op, v));
  if (order) parts.push(orderBy(order[0], order[1] || 'asc'));
  if (max) parts.push(limit(max));
  return query(col(name), ...parts);
}

export async function get(name, id) {
  if (!id) return null;
  const snap = await getDoc(ref(name, id));
  return snap.exists() ? shape(snap) : null;
}

export async function list(name, options) {
  const snap = await getDocs(build(name, options));
  return snap.docs.map(shape);
}

export async function count(name, filters = []) {
  const snap = await getCountFromServer(build(name, { where: filters }));
  return snap.data().count;
}

/** Live query. Returns the unsubscribe function. */
export function watch(name, options, callback, onError) {
  return onSnapshot(build(name, options), (snap) => callback(snap.docs.map(shape)), (e) => { console.error(`watch(${name})`, e); onError?.(e); });
}

const audit = (action, name, id, summary) => ({
  action, collection: name.split('/')[0], docId: id, summary: String(summary || `${action} ${name}/${id}`).slice(0, 500),
  actorUid: session.uid, actorName: session.name, actorRole: session.role, at: serverTimestamp(), source: 'client',
});

/** Create or replace (merge) a document with an audit entry. Returns the id. */
export async function save(name, id, data, summary) {
  const batch = writeBatch(db);
  const r = ref(name, id);
  batch.set(r, { ...data, updatedAt: serverTimestamp(), updatedBy: session.name }, { merge: true });
  batch.set(ref('audit_logs'), audit(id ? 'update' : 'create', name, r.id, summary));
  await track(batch.commit());
  return r.id;
}

export async function remove(name, id, summary) {
  const batch = writeBatch(db);
  batch.delete(ref(name, id));
  batch.set(ref('audit_logs'), audit('delete', name, id, summary));
  await track(batch.commit());
}
