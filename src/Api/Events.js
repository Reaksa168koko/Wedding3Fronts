// const API_BASE = "http://127.0.0.1:8000/api"
const API_BASE = 'https://your-app-name.onrender.com/api';


// ─────────────────────────────────────────────
// HELPER
// ─────────────────────────────────────────────
async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) throw data;
  return data;
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
  };
}

export async function getUser() {
  const response = await fetch(`${API_BASE}/user`, {
    method: 'GET',
    headers: authHeaders(),
  });
  return handleResponse(response);
}
export async function getEvents() {
  const response = await fetch(`${API_BASE}/events`, {
    method: 'GET',
    headers: authHeaders(),
  });
  return handleResponse(response);
}

export async function createEvent(data) {
  const response = await fetch(`${API_BASE}/events`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function getEvent(id) {
  const response = await fetch(`${API_BASE}/events/${id}`, {
    method: 'GET',
    headers: authHeaders(),
  });
  return handleResponse(response);
}

export async function updateEvent(id, data) {
  const response = await fetch(`${API_BASE}/events/${id}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function deleteEvent(id) {
  const response = await fetch(`${API_BASE}/events/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  return handleResponse(response);
}

