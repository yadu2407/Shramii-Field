const express = require('express'); const cors = require('cors'); const crypto = require('crypto'); const { roster } = require('./seed');
const app = express(); app.use(cors()); app.use(express.json({ limit: '1mb' }));
const sessions = new Map(); const seenPhrases = new Set();
function token(prefix) { return `${prefix}_${crypto.randomBytes(16).toString('hex')}`; }
app.post('/auth/otp', (req,res) => res.json({ ok: true }));
app.post('/auth/verify', (req,res) => { if (req.body.otp !== '123456') return res.status(422).json({ message: 'Invalid OTP' }); const accessToken=token('access'), refreshToken=token('refresh'); sessions.set(refreshToken, accessToken); res.json({ accessToken, refreshToken }); });
app.post('/auth/refresh', (req,res) => { const old=req.body.refreshToken; if (!sessions.has(old)) return res.status(401).json({ message:'Refresh expired' }); const accessToken=token('access'); sessions.set(old, accessToken); res.json({ accessToken, refreshToken: old }); });
function auth(req,res,next) { const t=(req.headers.authorization||'').replace('Bearer ',''); if (!t || ![...sessions.values()].includes(t)) return res.status(401).json({ message:'Unauthorized' }); next(); }
app.get('/roster', auth, (_,res) => setTimeout(() => res.json(roster), 120));
app.post('/punches', auth, (req,res) => { const key=req.body.idempotencyKey; if (seenPhrases.has(key)) return res.json({ serverTimestamp:new Date().toISOString() }); seenPhrases.add(key); res.json({ serverTimestamp:new Date().toISOString() }); });
app.post('/incidents', auth, (_,res) => res.json({ ok:true })); app.post('/incident-photos', auth, (_,res) => res.json({ ok:true })); app.post('/checkpoints', auth, (_,res) => res.json({ ok:true }));
app.listen(3000, '0.0.0.0', () => console.log('Shramii mock server on :3000'));
