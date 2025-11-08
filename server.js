
import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import fetch from 'node-fetch';
dotenv.config();
const app = express();
app.use(cors()); app.use(express.json());
const DB = path.resolve('database.json');
async function readDB(){ try{ const raw = await fs.readFile(DB,'utf8'); return JSON.parse(raw);}catch(e){ const init={users:[],payments:[],withdrawals:[],messages:[],products:[]}; await fs.writeFile(DB,JSON.stringify(init,null,2)); return init;} }
async function writeDB(db){ await fs.writeFile(DB,JSON.stringify(db,null,2)); }
// static
app.use('/', express.static(path.join(process.cwd(),'public')));
app.use('/assets', express.static(path.join(process.cwd(),'assets')));
app.use('/lang', express.static(path.join(process.cwd(),'lang')));
// products
app.get('/api/products', async (req,res)=>{ const db = await readDB(); if(!db.products || db.products.length===0){ db.products = [{id:1,slug:'ps-pack',title:'Pack PlayStation',price:12000,currency:'XOF'},{id:2,slug:'steam-pack',title:'Pack Steam',price:6000,currency:'XOF'}]; await writeDB(db);} res.json(db.products); });
// auth
app.post('/api/register', async (req,res)=>{ const {name,email,phone,password} = req.body; if(!password || (!email && !phone)) return res.status(400).json({error:'Données manquantes'}); const db = await readDB(); if(email && db.users.find(u=>u.email===email)) return res.status(400).json({error:'Email déjà utilisé'}); const salt = bcrypt.genSaltSync(10); const hash = bcrypt.hashSync(password, salt); const user = {id:Date.now(),name,email,phone,passwordHash:hash,balance:0,created:new Date().toISOString()}; db.users.push(user); await writeDB(db); const out = {...user}; delete out.passwordHash; res.json({ok:true,user:out}); });
app.post('/api/login', async (req,res)=>{ const {email,password} = req.body; if(!email||!password) return res.status(400).json({error:'Données manquantes'}); const db = await readDB(); const user = db.users.find(u=> (u.email===email||u.phone===email)); if(!user) return res.status(400).json({error:'Utilisateur non trouvé'}); const match = bcrypt.compareSync(password, user.passwordHash || ''); if(!match) return res.status(400).json({error:'Mot de passe incorrect'}); const out = {...user}; delete out.passwordHash; res.json({ok:true,user:out}); });
// pay & flutterwave endpoints
app.post('/api/pay', async (req,res)=>{ try{ const {name,phone,amount,currency,method,productId} = req.body; const db = await readDB(); const rec = {id:Date.now(),name,phone,amount:Number(amount||0),currency:currency||'XOF',method:method||'card',productId:productId||null,date:new Date().toISOString()}; db.payments.push(rec); const u = db.users.find(x=> x.phone===phone || x.email===req.body.email); if(u) u.balance = (u.balance||0) + Number(amount||0); await writeDB(db); res.json({ok:true,rec}); }catch(e){ console.error(e); res.status(500).json({error:'err'});} });
app.post('/api/flw/create', async (req,res)=>{
  if(!process.env.FLW_SECRET_KEY) return res.status(400).json({error:'FLW keys not set in .env'});
  const {amount,currency,name,phone,email} = req.body;
  const payload = {tx_ref: 'GPA-' + Date.now(), amount, currency: currency || 'XOF', redirect_url: process.env.FLW_REDIRECT || 'http://localhost:3000/', customer:{name,phone,email: email || 'no-reply@gamepay.local'}, payment_options: 'card,mobilemoney', meta: {platform: 'GPA'} };
  try{
    const resp = await fetch('https://api.flutterwave.com/v3/payments', {method:'POST', body: JSON.stringify(payload), headers:{'Content-Type':'application/json','Authorization':'Bearer '+process.env.FLW_SECRET_KEY}});
    const json = await resp.json();
    return res.json({ok:true,data:json});
  }catch(e){ console.error('flw create', e); return res.status(500).json({error:'flw'}); }
});
app.get('/api/history', async (req,res)=>{ const phone = req.query.phone; const db = await readDB(); const list = db.payments.filter(p=> p.phone===phone); res.json(list); });
app.post('/api/contact', async (req,res)=>{ const {name,email,message} = req.body; if(!name||!email||!message) return res.status(400).json({error:'Données manquantes'}); const db = await readDB(); const m = {id:Date.now(),name,email,message,date:new Date().toISOString()}; db.messages.push(m); await writeDB(db); res.json({ok:true}); });
function isAdmin(req){ const pw = process.env.ADMIN_PASSWORD || 'Totin2006'; if(req.query.admin_password===pw) return true; const auth = req.headers.authorization || ''; if(auth.startsWith('Bearer ') && auth.split(' ')[1]===pw) return true; return false; }
app.get('/admin/payments', async (req,res)=>{ if(!isAdmin(req)) return res.status(401).json({error:'unauthorized'}); const db=await readDB(); res.json(db.payments||[]); });
app.get('/admin/messages', async (req,res)=>{ if(!isAdmin(req)) return res.status(401).json({error:'unauthorized'}); const db=await readDB(); res.json(db.messages||[]); });
const PORT = process.env.PORT || 3000; app.listen(PORT, ()=> console.log(`🌍 Server running on http://localhost:${PORT}`));
