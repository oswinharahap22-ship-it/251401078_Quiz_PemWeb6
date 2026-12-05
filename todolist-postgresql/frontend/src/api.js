import axios from 'axios';
const api=axios.create({baseURL:'http://localhost:5000/api'});
export const getTodos=async()=>(await api.get('/todos')).data;
export const createTodo=async data=>(await api.post('/todos',data)).data;
export const updateTodo=async(id,data)=>(await api.put(`/todos/${id}`,data)).data;
export const deleteTodo=async id=>(await api.delete(`/todos/${id}`)).data;
