import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:3001/api' });

export const actividadesAPI = {
  crear: (data) => API.post('/actividades', data),
  listar: () => API.get('/actividades'),
};

export const distribuidoresAPI = {
  asignar: (data) => API.post('/distribuidores', data),
  listar: (actividad_id) => API.get(`/distribuidores/${actividad_id}`),
};

export const ticketsAPI = {
  crear: (data) => API.post('/tickets', data),
  listarPorDistribuidor: (id) => API.get(`/tickets/distribuidor/${id}`),
};

export const confirmacionAPI = {
  scan: (codigo_qr) => API.get(`/confirmacion/scan/${codigo_qr}`),
  buscarPorClave: (clave) => API.get(`/confirmacion/clave/${clave}`),
  validar: (data) => API.post('/confirmacion/validar', data),
};

export const despachoAPI = {
  pendientes: (actividad_id) => API.get(`/despacho/pendientes/${actividad_id}`),
  entregar: (data) => API.post('/despacho/entregar', data),
};