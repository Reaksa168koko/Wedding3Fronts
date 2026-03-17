
// const API_BASE = "http://127.0.0.1:8000/api"
const API_BASE = 'https://your-app-name.onrender.com/api';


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


export async function getGuests() {
  const response = await fetch(`${API_BASE}/guests`, {
    method: 'GET',
    headers: authHeaders(),
  });
  return handleResponse(response);
}


export async function createGuest(data) {
  const response = await fetch(`${API_BASE}/guests`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function getGuest(id) {
  const response = await fetch(`${API_BASE}/guests/${id}`, {
    method: 'GET',
    headers: authHeaders(),
  });
  return handleResponse(response);
}

export async function updateGuest(id, data) {
  const response = await fetch(`${API_BASE}/guests/${id}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function deleteGuest(id) {
  const response = await fetch(`${API_BASE}/guests/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  return handleResponse(response);
}