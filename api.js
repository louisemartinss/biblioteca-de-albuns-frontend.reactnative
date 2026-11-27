// A API deve ser acessivel ao dispositivo. localhost no celular NÃO é o seu PC.
const BASE = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');

async function request(path, options={}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(`${BASE}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      signal: controller.signal,
    });
    const data = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) throw new Error(data?.erro || `Erro HTTP ${response.status}`);
    return data;
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Tempo esgotado. Confira a conexão com a API.');
    if (err.message === 'Network request failed' || err.message === 'Failed to fetch') {
      throw new Error('Não foi possível conectar à API. Verifique o IP em .env e se o backend está ligado.');
    }
    throw err;
  } finally { clearTimeout(timer); }
}
export const albumsApi = {
  list: () => request('/api/albums'),
  get: id => request(`/api/albums/${encodeURIComponent(id)}`),
  create: input => request('/api/albums', {method:'POST',body:JSON.stringify(input)}),
  update: (id,input) => request(`/api/albums/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify(input)}),
  remove: id => request(`/api/albums/${encodeURIComponent(id)}`,{method:'DELETE'}),
  favorite: (id,favorito) => request(`/api/albums/${encodeURIComponent(id)}/favorite`,{method:'PATCH',body:JSON.stringify({favorito})}),
};
