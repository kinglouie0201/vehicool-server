import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fetch from 'node-fetch';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT||3000;
const KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.MODEL||'gpt-4o-mini';

app.post('/ask', async (req,res)=>{
 try{
  const {make,model,year,question} = req.body||{};
  if(!question) return res.status(400).json({error:'Missing question'});
  const user = `Vehicle: ${year||''} ${make||''} ${model||''}\nQ: ${question}`;
  const r= await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',
    headers:{'Content-Type':'application/json','Authorization':`Bearer ${process.env.OPENAI_API_KEY}`,
    body: JSON.stringify({model:MODEL,messages:[{role:'system',content:'You are Vehicool'},{role:'user',content:user}]})});
  const d= await r.json();
  res.json({ok:true,answer:d?.choices?.[0]?.message?.content||''});
 }catch(e){res.status(500).json({error:String(e)})}
});
app.listen(PORT,()=>console.log('vehicool-server running on port',PORT));
