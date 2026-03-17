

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


export async function getTransactions() {
  const response = await fetch(`${API_BASE}/transactions`, {
    method: 'GET',
    headers: authHeaders(),
  });
  return handleResponse(response);
}

export async function createTransaction(data) {
  const response = await fetch(`${API_BASE}/transactions`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function getTransaction(id) {
  const response = await fetch(`${API_BASE}/transactions/${id}`, {
    method: 'GET',
    headers: authHeaders(),
  });
  return handleResponse(response);
}

export async function updateTransaction(id, data) {
  const response = await fetch(`${API_BASE}/transactions/${id}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function deleteTransaction(id) {
  const response = await fetch(`${API_BASE}/transactions/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  return handleResponse(response);
}