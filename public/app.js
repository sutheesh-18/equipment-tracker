const $ = (s) => document.querySelector(s);
const STATUSES = { available: 'Available', in_use: 'In use', maintenance: 'Maintenance', retired: 'Retired' };
const form = $('#item');
let editingId = null;
let socket;

const options = (selected) => Object.entries(STATUSES)
  .map(([v, label]) => new Option(label, v, false, v === selected));
form.elements.status.append(...options('available'));

async function api(url, method = 'GET', body) {
  $('#error').textContent = '';
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) {
    if (res.status === 401 && url !== '/api/login') showLogin();
    $('#error').textContent = data.error;
    throw new Error(data.error);
  }
  return data;
}

function showLogin() {
  socket?.close();
  socket = null;
  $('#app').hidden = true;
  $('#login').hidden = false;
}

function el(tag, ...children) {
  const node = document.createElement(tag);
  node.append(...children); // text is never parsed as HTML
  return node;
}

function button(label, onclick) {
  const b = el('button', label);
  b.className = 'plain';
  b.onclick = onclick;
  return b;
}

function row(item) {
  const status = el('select', ...options(item.status));
  status.dataset.status = item.status;
  status.ariaLabel = `Status of ${item.name}`;
  status.onchange = () => api(`/api/equipment/${item.id}`, 'PUT', { ...item, status: status.value });
  const edit = button('Edit', () => {
    editingId = item.id;
    for (const k of ['name', 'type', 'status']) form.elements[k].value = item[k];
    $('#save').textContent = 'Save changes';
    $('#cancel').hidden = false;
    form.elements.name.focus();
  });
  const del = button('Delete', () =>
    confirm(`Delete ${item.name}?`) && api(`/api/equipment/${item.id}`, 'DELETE'));
  return el('tr', el('td', item.name), el('td', item.type), el('td', status), el('td', edit, ' ', del));
}

async function load() {
  const items = await api('/api/equipment');
  $('#rows').replaceChildren(...items.map(row));
  $('#empty').hidden = items.length > 0;
}

function connect() {
  const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
  socket = ws;
  ws.onopen = () => { $('#live').textContent = 'Live'; load(); };
  ws.onmessage = load;
  ws.onclose = () => {
    if (socket !== ws) return; // logged out
    $('#live').textContent = 'Reconnecting…';
    setTimeout(() => socket === ws && start(), 2000);
  };
}

async function start() {
  try {
    await load();
    $('#login').hidden = true;
    $('#app').hidden = false;
    connect();
  } catch (err) {
    if (err instanceof TypeError) setTimeout(start, 2000); // server unreachable
    else showLogin();
  }
}

function resetForm() {
  editingId = null;
  form.reset();
  $('#save').textContent = 'Add item';
  $('#cancel').hidden = true;
}
$('#cancel').onclick = resetForm;

form.onsubmit = async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(form));
  await api(editingId ? `/api/equipment/${editingId}` : '/api/equipment', editingId ? 'PUT' : 'POST', body);
  resetForm();
};

$('#login').onsubmit = async (e) => {
  e.preventDefault();
  await api('/api/login', 'POST', Object.fromEntries(new FormData(e.target)));
  e.target.reset();
  start();
};

$('#logout').onclick = async () => {
  await api('/api/logout', 'POST');
  showLogin();
};

start().then(() => ($('#error').textContent = ''));
