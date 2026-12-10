'use strict';
const http=require('node:http'), {scryptSync,timingSafeEqual,randomBytes}=require('node:crypto');
const db=require('../../shared/db'), {send,body,app,auth,listen}=require('../../shared/http'), {signToken}=require('../../shared/security'), v=require('../../shared/validation');
const passwordHash=p=>{const salt=randomBytes(16);return `scrypt$${salt.toString('hex')}$${scryptSync(p,salt,64).toString('hex')}`;};
const okPassword=(p,h)=>{try{const [algo,saltHex,keyHex]=h.split('$');if(algo!=='scrypt')return false;const expected=Buffer.from(keyHex,'hex');const actual=scryptSync(p,Buffer.from(saltHex,'hex'),expected.length);return timingSafeEqual(actual,expected);}catch{return false;}};
const handler=app(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(req.method==='GET'&&url.pathname==='/health'){send(res,200,{status:'ok',service:'users'});return;}
  if(req.method==='POST'&&url.pathname==='/auth/login'){
    const b=await body(req); if(!v.email(b.email)||typeof b.password!=='string'||b.password.length>256){send(res,400,{error:'Correo o contraseña inválidos'});return;}
    const {rows}=await db.query('SELECT id,email,full_name,role,password_hash,active FROM users WHERE email=$1',[b.email.toLowerCase()]);
    const u=rows[0]; if(!u||!u.active||!okPassword(b.password,u.password_hash)){send(res,401,{error:'Credenciales inválidas'});return;}
    send(res,200,{token:signToken({sub:u.id,role:u.role,email:u.email}),user:{id:u.id,email:u.email,name:u.full_name,role:u.role}});return;
  }
  if(req.method==='POST'&&url.pathname==='/users'){
    const b=await body(req); if(!v.email(b.email)||!v.name(b.name)||typeof b.password!=='string'||b.password.length<12||b.password.length>256){send(res,400,{error:'email válido, nombre y contraseña de 12 a 256 caracteres requeridos'});return;}
    try{const {rows}=await db.query('INSERT INTO users(email,full_name,password_hash) VALUES($1,$2,$3) RETURNING id,email,full_name,role',[b.email.toLowerCase(),b.name.trim(),passwordHash(b.password)]);send(res,201,{id:rows[0].id,email:rows[0].email,name:rows[0].full_name,role:rows[0].role});}
    catch(e){if(e.code==='23505'){send(res,409,{error:'El correo ya está registrado'});return;}throw e;}return;
  }
  if(req.method==='GET'&&url.pathname==='/users/me'){const u=auth(req);const {rows}=await db.query('SELECT id,email,full_name,role,created_at FROM users WHERE id=$1',[u.sub]);send(res,200,{user:rows[0]});return;}
  if(req.method==='GET'&&url.pathname==='/users'){auth(req,['admin']);const {rows}=await db.query('SELECT id,email,full_name,role,active,created_at FROM users ORDER BY created_at');send(res,200,{users:rows});return;}
  send(res,404,{error:'Ruta no encontrada'});
});
listen(http.createServer(handler),Number(process.env.PORT||3001));
