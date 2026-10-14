import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
dotenv.config({ path: '.env.local', quiet: true });
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
const {data}=await db.from('users').select('id,password_hash');
for(const row of data){const raw=Buffer.from(row.password_hash,'base64').toString('utf8'); const key='FocusED_Platform_2026_SecureKey_XOR_Cipher!';const xor=Array.from(raw).map((c,i)=>String.fromCharCode(c.charCodeAt(0)^key.charCodeAt(i%key.length))).join('');console.log(JSON.stringify({id:row.id,base64:/^[A-Za-z0-9+/]+={0,2}$/.test(row.password_hash),rawLength:raw.length,rawControls:/[\u0000-\u001f\ufffd]/.test(raw),xorLength:xor.length,xorControls:/[\u0000-\u001f\ufffd]/.test(xor),rawLegacyPrefix:/^(focused|focusED|FocusED|hash|salt)/.test(raw),directPasswordPattern:/^(?=.*[A-Z])(?=.*\d).{8,128}$/.test(row.password_hash)}));}
