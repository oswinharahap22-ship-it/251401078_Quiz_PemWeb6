import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './db.js';
dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;
const priorities = ['low', 'medium', 'high'];
const statuses = ['todo', 'in_progress', 'done'];
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try { await pool.query('SELECT 1'); res.json({status:'ok', database:'connected'}); }
  catch { res.status(500).json({status:'error', message:'Database connection failed'}); }
});
app.get('/api/todos', async (_req,res) => {
  try { const r = await pool.query('SELECT * FROM todos ORDER BY created_at DESC, id DESC'); res.json(r.rows); }
  catch (e) { console.error(e); res.status(500).json({message:'Gagal mengambil daftar tugas.'}); }
});
app.get('/api/todos/:id', async (req,res) => {
  try {
    const r = await pool.query('SELECT * FROM todos WHERE id=$1',[req.params.id]);
    if (!r.rows.length) return res.status(404).json({message:'Tugas tidak ditemukan.'});
    res.json(r.rows[0]);
  } catch (e) { console.error(e); res.status(500).json({message:'Gagal mengambil detail tugas.'}); }
});
app.post('/api/todos', async (req,res) => {
  const {title, description='', priority='medium', deadline=null, status='todo'} = req.body;
  if (!title?.trim()) return res.status(400).json({message:'Judul tugas wajib diisi.'});
  if (!priorities.includes(priority) || !statuses.includes(status)) return res.status(400).json({message:'Prioritas atau status tidak valid.'});
  try {
    const r = await pool.query('INSERT INTO todos(title,description,priority,deadline,status) VALUES($1,$2,$3,$4,$5) RETURNING *',[title.trim(),description,priority,deadline||null,status]);
    res.status(201).json(r.rows[0]);
  } catch (e) { console.error(e); res.status(500).json({message:'Gagal menambahkan tugas.'}); }
});
app.put('/api/todos/:id', async (req,res) => {
  const {title, description='', priority='medium', deadline=null, status='todo'} = req.body;
  if (!title?.trim()) return res.status(400).json({message:'Judul tugas wajib diisi.'});
  if (!priorities.includes(priority) || !statuses.includes(status)) return res.status(400).json({message:'Prioritas atau status tidak valid.'});
  try {
    const r = await pool.query('UPDATE todos SET title=$1,description=$2,priority=$3,deadline=$4,status=$5 WHERE id=$6 RETURNING *',[title.trim(),description,priority,deadline||null,status,req.params.id]);
    if (!r.rows.length) return res.status(404).json({message:'Tugas tidak ditemukan.'});
    res.json(r.rows[0]);
  } catch (e) { console.error(e); res.status(500).json({message:'Gagal memperbarui tugas.'}); }
});
app.delete('/api/todos/:id', async (req,res) => {
  try {
    const r = await pool.query('DELETE FROM todos WHERE id=$1 RETURNING id',[req.params.id]);
    if (!r.rows.length) return res.status(404).json({message:'Tugas tidak ditemukan.'});
    res.json({message:'Tugas berhasil dihapus.', id:r.rows[0].id});
  } catch (e) { console.error(e); res.status(500).json({message:'Gagal menghapus tugas.'}); }
});
app.listen(PORT, async () => {
  try { await pool.query('SELECT 1'); console.log(`Backend berjalan di http://localhost:${PORT} — PostgreSQL terhubung.`); }
  catch (e) { console.error('Backend aktif, tetapi koneksi database gagal:',e.message); }
});
