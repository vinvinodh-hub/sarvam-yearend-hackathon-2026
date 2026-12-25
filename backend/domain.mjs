import {DatabaseSync} from 'node:sqlite';
import {randomUUID,createHash,scryptSync,timingSafeEqual} from 'node:crypto';
export class DomainError extends Error {constructor(status,message){super(message);this.status=status}}
const fail=(s,m)=>{throw new DomainError(s,m)};
const id=()=>randomUUID(), now=()=>new Date().toISOString();
const hash=x=>createHash('sha256').update(x).digest('hex');
const norm=x=>String(x??'').normalize('NFKC').trim().toLowerCase();
export function qty(v){if(!/^\d{1,5}(\.\d{1,3})?$/.test(String(v))||Number(v)<=0)fail(422,'Quantity must be positive (up to 3 decimal places).');return Math.round(Number(v)*1000)}
const unitQty=(v,p)=>{const q=qty(v);if(p.unit==='piece'&&q%1000!==0)fail(422,'Pieces must be whole numbers.');return q};
const amount=(q,price)=>Number((BigInt(q)*BigInt(price)+500n)/1000n);
const unpack=x=>JSON.parse(x);
const seed=[
['LED-9W-A','9W LED bulb','Lighting','piece',120,8,10,40,'9w led bulb|led bulb 9w|9 watts bulb|9 வாட்ஸ் பல்பு|9 வாட்ஸ் LED பல்பு'],
['WIRE-1.5-A','1.5 sq.mm copper wire','Wires','metre',18,100,20,150,'1.5 wire|1.5 sq.mm copper wire|1.5 ஸ்கொயர் வயர்|1.5 sq.mm wire'],
['SW-6A','6A modular switch','Switches','piece',55,6,10,40,'switch|6a switch|சுவிட்ச்'],
['WIRE-2.5-A','2.5 sq.mm copper wire','Wires','metre',29,75,20,120,'2.5 wire|2.5 sq.mm wire'],
['LED-12W','12W LED bulb','Lighting','piece',160,25,8,40,'12w bulb|12 வாட்ஸ் பல்பு'],
['LED-18W','18W LED tube light','Lighting','piece',320,18,5,25,'tube light'],
['SOCK-6A','6A socket','Switches','piece',85,17,10,40,'socket'],
['SOCK-16A','16A power socket','Switches','piece',145,8,8,25,'power socket'],
['MCB-6A','6A single pole MCB','Protection','piece',190,14,5,20,'mcb 6a'],
['MCB-16A','16A single pole MCB','Protection','piece',210,11,5,20,'mcb 16a'],
['MCB-32A','32A double pole MCB','Protection','piece',540,9,4,15,'mcb 32a'],
['FAN-48','48 inch ceiling fan','Fans','piece',1850,7,3,12,'ceiling fan'],
['FAN-REG','Fan regulator','Fans','piece',290,9,5,20,'regulator'],
['PLUG-6A','6A three pin plug','Accessories','piece',65,30,10,50,'plug'],
['PLUG-16A','16A three pin plug','Accessories','piece',120,12,6,30,'16a plug'],
['TAPE-BLK','Black insulation tape','Accessories','piece',25,22,10,60,'tape'],
['HOLDER-B22','B22 bulb holder','Lighting','piece',40,19,10,40,'holder'],
['PEND-HOLDER','Pendant holder','Lighting','piece',65,15,5,25,'pendant holder'],
['CONDUIT-20','20mm PVC conduit','Wires','metre',24,65,20,100,'conduit'],
['FLEX-20','20mm flexible conduit','Wires','metre',32,50,15,80,'flex conduit'],
['BOX-1M','1 module surface box','Switches','piece',35,40,10,50,'box 1m'],
['BOX-4M','4 module surface box','Switches','piece',95,20,8,35,'box 4m'],
['PLATE-4M','4 module face plate','Switches','piece',75,20,8,35,'plate'],
['BELL','Electric door bell','Accessories','piece',240,9,4,15,'bell'],
['BELL-PUSH','Bell push switch','Switches','piece',65,15,5,25,'bell push'],
['FUSE-5A','5A fuse','Protection','piece',15,35,10,50,'fuse'],
['WIRE-4-A','4 sq.mm copper wire','Wires','metre',49,50,15,80,'4 wire'],
['WIRE-0.75','0.75 sq.mm flexible wire','Wires','metre',12,90,20,120,'flex wire'],
['EXT-4','4 socket extension board','Accessories','piece',390,12,4,20,'extension board'],
['LED-PANEL','12W round LED panel','Lighting','piece',390,8,4,15,'panel light'],
['TESTER','Line tester','Accessories','piece',45,25,6,35,'tester'],
['RCCB-40','40A RCCB','Protection','piece',1750,4,2,8,'rccb']
];
export class Store {
 constructor(filename=':memory:'){
 this.db=new DatabaseSync(filename);this.db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
 this.db.exec(`
 CREATE TABLE IF NOT EXISTS products(sku TEXT PRIMARY KEY,name TEXT NOT NULL,category TEXT NOT NULL,unit TEXT CHECK(unit IN ('piece','metre')),price INTEGER NOT NULL CHECK(price>=0),stock INTEGER NOT NULL CHECK(stock>=0),threshold INTEGER NOT NULL,target INTEGER NOT NULL,supplier TEXT NOT NULL,aliases TEXT NOT NULL,cost INTEGER NOT NULL CHECK(cost>=0));
 CREATE TABLE IF NOT EXISTS moves(id TEXT PRIMARY KEY,sku TEXT REFERENCES products(sku),delta INTEGER NOT NULL,type TEXT NOT NULL,reference TEXT NOT NULL,actor TEXT NOT NULL,reason TEXT,created TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS drafts(id TEXT PRIMARY KEY,type TEXT NOT NULL,actor TEXT NOT NULL,payload TEXT NOT NULL,created TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'pending');
 CREATE TABLE IF NOT EXISTS sales(id TEXT PRIMARY KEY,receipt TEXT UNIQUE NOT NULL,actor TEXT NOT NULL,payment TEXT NOT NULL,total INTEGER NOT NULL,lines TEXT NOT NULL,created TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,number TEXT UNIQUE NOT NULL,supplier TEXT NOT NULL,status TEXT NOT NULL,actor TEXT NOT NULL,created TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS order_lines(po TEXT REFERENCES orders(id),sku TEXT REFERENCES products(sku),ordered INTEGER NOT NULL CHECK(ordered>0),received INTEGER NOT NULL DEFAULT 0 CHECK(received>=0 AND received<=ordered),cost INTEGER NOT NULL,PRIMARY KEY(po,sku));
 CREATE TABLE IF NOT EXISTS invoices(id TEXT PRIMARY KEY,hash TEXT UNIQUE NOT NULL,filename TEXT NOT NULL,status TEXT NOT NULL,job TEXT,result TEXT,created TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS receipts(id TEXT PRIMARY KEY,po TEXT REFERENCES orders(id),invoice TEXT UNIQUE REFERENCES invoices(id),identity TEXT UNIQUE,lines TEXT NOT NULL,actor TEXT NOT NULL,created TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS idem(operation TEXT,key TEXT,request TEXT NOT NULL,response TEXT NOT NULL,PRIMARY KEY(operation,key));
 CREATE TABLE IF NOT EXISTS users(username TEXT PRIMARY KEY,role TEXT NOT NULL,salt TEXT NOT NULL,secret TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,username TEXT REFERENCES users(username),expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS audit(id TEXT PRIMARY KEY,actor TEXT NOT NULL,action TEXT NOT NULL,reference TEXT NOT NULL,created TEXT NOT NULL);
 `);
 if(!this.get('SELECT sku FROM products LIMIT 1'))this.tx(()=>{for(const [sku,name,cat,unit,price,stock,threshold,target,aliases] of seed){const supplier=['Lighting','Fans'].includes(cat)?'Bright Electricals':['Wires'].includes(cat)?'Metro Cable Traders':'Sri Sakthi Supplies';this.run('INSERT INTO products VALUES(?,?,?,?,?,?,?,?,?,?,?)',sku,name,cat,unit,price*100,stock*1000,threshold*1000,target*1000,supplier,aliases,Math.round(price*75));this.move(sku,stock*1000,'opening','seed','system','Synthetic opening stock')}});
 }
 get(sql,...p){return this.db.prepare(sql).get(...p)}
 all(sql,...p){return this.db.prepare(sql).all(...p)}
 run(sql,...p){return this.db.prepare(sql).run(...p)}
 tx(fn){this.db.exec('BEGIN IMMEDIATE');try{const r=fn();this.db.exec('COMMIT');return r}catch(e){this.db.exec('ROLLBACK');throw e}}
 close(){this.db.close()}
 user(username,role,password){if(!password)return;const salt=id(),secret=scryptSync(password,salt,64).toString('hex');const existing=this.get('SELECT * FROM users WHERE username=?',username);if(!existing||!timingSafeEqual(Buffer.from(existing.secret,'hex'),scryptSync(password,existing.salt,64))){this.run('INSERT INTO users VALUES(?,?,?,?) ON CONFLICT(username) DO UPDATE SET role=excluded.role,salt=excluded.salt,secret=excluded.secret',username,role,salt,secret);this.run('DELETE FROM sessions WHERE username=?',username)}}
 login(username,password){const u=this.get('SELECT * FROM users WHERE username=?',username);if(!u||typeof password!=='string'||!timingSafeEqual(Buffer.from(u.secret,'hex'),scryptSync(password,u.salt,64)))fail(401,'Invalid credentials.');const token=id()+id();this.run('INSERT INTO sessions VALUES(?,?,?)',hash(token),u.username,Date.now()+8*3600000);return {token,username:u.username,role:u.role}}
 session(token){return this.get('SELECT u.username,u.role FROM sessions s JOIN users u ON u.username=s.username WHERE token=? AND expires>?',hash(token||''),Date.now())}
 logout(token){this.run('DELETE FROM sessions WHERE token=?',hash(token))}
 createProduct(actor,input){
 const sku=String(input.sku??'').trim().toUpperCase(),name=String(input.name??'').trim(),category=String(input.category??'').trim(),supplier=String(input.supplier??'').trim(),unit=input.unit,aliases=String(input.aliases??'').trim();
 if(!/^[A-Z0-9-]{2,32}$/.test(sku)||!name||name.length>100||!category||category.length>40||!supplier||supplier.length>80||aliases.length>500||!['piece','metre'].includes(unit))fail(422,'Invalid catalogue fields.');
 const number=(v)=>{if(!/^\d{1,5}(\.\d{1,2})?$/.test(String(v)))fail(422,'Invalid price or cost.');return Math.round(Number(v)*100)};
 const price=number(input.price),cost=number(input.cost),qv=v=>Number(v)===0?0:unitQty(v,{unit}),stock=qv(input.stock),threshold=qv(input.threshold),target=qv(input.target);
 if(target<threshold)fail(422,'Target stock must be at least the reorder threshold.');
 return this.tx(()=>{if(this.get('SELECT sku FROM products WHERE sku=?',sku))fail(409,'SKU already exists.');this.run('INSERT INTO products VALUES(?,?,?,?,?,?,?,?,?,?,?)',sku,name,category,unit,price,stock,threshold,target,supplier,aliases,cost);this.move(sku,stock,'opening','catalogue',actor,'Opening stock');this.audit(actor,'catalogue.create',sku);return this.product(sku)})
 }
 product(sku){const p=this.get('SELECT * FROM products WHERE sku=?',String(sku));if(!p)fail(422,'Unknown product SKU.');return p}
 products(query=''){const q=norm(query);return this.all('SELECT * FROM products ORDER BY name').filter(p=>!q||norm([p.name,p.sku,p.category,p.aliases].join('|')).includes(q))}
 resolve(query){const q=norm(query);if(!q)return [];let matches=this.all('SELECT * FROM products').filter(p=>[p.sku,p.name,...p.aliases.split('|')].map(norm).includes(q));return matches.length?matches:this.products(q)}
 move(sku,delta,type,ref,actor,reason=''){this.run('INSERT INTO moves VALUES(?,?,?,?,?,?,?,?)',id(),sku,delta,type,ref,actor,reason,now())}
 audit(actor,action,ref){this.run('INSERT INTO audit VALUES(?,?,?,?,?)',id(),actor,action,ref,now())}
 stock(sku,delta,type,ref,actor,reason=''){const result=this.run('UPDATE products SET stock=stock+? WHERE sku=? AND stock+?>=0',delta,sku,delta);if(!result.changes)fail(409,'Insufficient stock for '+sku);this.move(sku,delta,type,ref,actor,reason)}
 prepare(type,actor,payload){const draft={id:id(),version:1,type,...payload};this.run('INSERT INTO drafts(id,type,actor,payload,created) VALUES(?,?,?,?,?)',draft.id,type,actor,JSON.stringify(payload),now());return draft}
 lines(items,mode){if(!Array.isArray(items)||!items.length||items.length>50)fail(422,'Select 1–50 items.');const map=new Map();for(const x of items){const p=this.product(x.sku),q=unitQty(x.quantity,p);if(x.unit&&x.unit!==p.unit)fail(422,'Unit mismatch for '+p.sku);const prev=map.get(p.sku);const price=mode==='sale'?p.price:p.cost;if(prev)prev.quantity+=q;else map.set(p.sku,{sku:p.sku,name:p.name,unit:p.unit,quantity:q,price});}return [...map.values()].map(x=>({...x,total:amount(x.quantity,x.price)}))}
 saleDraft(actor,items,payment){if(!['cash','upi'].includes(payment))fail(422,'Select cash or UPI.');const lines=this.lines(items,'sale');for(const l of lines)if(this.product(l.sku).stock<l.quantity)fail(409,'Insufficient stock for '+l.name);return this.prepare('sale',actor,{lines,payment,total:lines.reduce((s,l)=>s+l.total,0)})}
 confirm(type,actor,draftId,version,key,fn){if(version!==1||typeof key!=='string'||key.length<8||key.length>128)fail(422,'Draft version and idempotency key required.');const operation=type+':'+actor,request=hash(JSON.stringify([draftId,version]));return this.tx(()=>{const prev=this.get('SELECT * FROM idem WHERE operation=? AND key=?',operation,key);if(prev){if(prev.request!==request)fail(409,'Idempotency key was reused.');return unpack(prev.response)}const d=this.get('SELECT * FROM drafts WHERE id=? AND actor=? AND type=?',draftId,actor,type);if(!d)fail(404,'Draft not found.');if(d.status!=='pending'||Date.now()-Date.parse(d.created)>30*60000)fail(409,'Draft expired or already confirmed.');const result=fn(unpack(d.payload));this.run("UPDATE drafts SET status='confirmed' WHERE id=?",draftId);this.run('INSERT INTO idem VALUES(?,?,?,?)',operation,key,request,JSON.stringify(result));return result})}
 saleConfirm(actor,draftId,version,key){return this.confirm('sale',actor,draftId,version,key,d=>{const saleId=id(),receipt='SP-'+saleId.slice(0,8).toUpperCase(),created=now();for(const l of d.lines){if(this.product(l.sku).price!==l.price)fail(409,'Price changed. Review cart again.');this.stock(l.sku,-l.quantity,'sale',saleId,actor)}this.run('INSERT INTO sales VALUES(?,?,?,?,?,?,?)',saleId,receipt,actor,d.payment,d.total,JSON.stringify(d.lines),created);this.audit(actor,'sale.confirm',saleId);return {id:saleId,receipt,created,...d}})}
 sale(id){const s=this.get('SELECT * FROM sales WHERE id=?',id);if(!s)fail(404,'Receipt not found.');return {...s,lines:unpack(s.lines)}}
 listSales(){return this.all('SELECT id,receipt,payment,total,created FROM sales ORDER BY created DESC LIMIT 100')}
 adjustDraft(actor,sku,quantity,reason){const p=this.product(sku);if(typeof reason!=='string'||reason.trim().length<3||reason.length>200)fail(422,'A reason is required.');const q=quantity===0||quantity==='0'?0:unitQty(quantity,p);return this.prepare('adjustment',actor,{sku,quantity:q,previous:p.stock,reason:reason.trim()})}
 adjustConfirm(actor,d,v,k){return this.confirm('adjustment',actor,d,v,k,p=>{if(this.product(p.sku).stock!==p.previous)fail(409,'Stock changed. Recount first.');const ref=id();this.stock(p.sku,p.quantity-p.previous,'adjustment',ref,actor,p.reason);this.audit(actor,'inventory.adjust',ref);return {id:ref,sku:p.sku,stock:p.quantity}})}
 reorder(){return this.products().filter(p=>p.stock<p.threshold).map(p=>{const {outstanding}=this.get("SELECT COALESCE(SUM(l.ordered-l.received),0) outstanding FROM order_lines l JOIN orders o ON o.id=l.po WHERE l.sku=? AND o.status IN ('draft','approved','ordered','partially_received')",p.sku);return {...p,outstanding,suggested:Math.max(0,p.target-p.stock-outstanding)}})}
 orders(){return this.all('SELECT * FROM orders ORDER BY created DESC').map(o=>({...o,lines:this.all('SELECT l.*,p.name,p.unit FROM order_lines l JOIN products p ON p.sku=l.sku WHERE po=?',o.id)}))}
 orderCreate(actor,supplier,items){const lines=this.lines(items,'po');for(const l of lines)if(this.product(l.sku).supplier!==supplier)fail(422,'Product is not assigned to that supplier.');return this.tx(()=>{const po=id(),number='PO-'+po.slice(0,8).toUpperCase();this.run('INSERT INTO orders VALUES(?,?,?,?,?,?)',po,number,supplier,'draft',actor,now());for(const l of lines)this.run('INSERT INTO order_lines(po,sku,ordered,cost) VALUES(?,?,?,?)',po,l.sku,l.quantity,l.price);this.audit(actor,'po.draft',po);return {id:po,number,status:'draft'}})}
 transition(actor,po,from,to){return this.tx(()=>{const o=this.get('SELECT * FROM orders WHERE id=?',po);if(!o)fail(404,'Order not found.');if(o.status===to)return o;if(o.status!==from)fail(409,'Invalid order transition.');this.run('UPDATE orders SET status=? WHERE id=?',to,po);this.audit(actor,'po.'+to,po);return {...o,status:to}})}
 receiveDraft(actor,po,items,invoice=null,invoiceNumber=''){const o=this.get('SELECT * FROM orders WHERE id=?',po);if(!o||!['ordered','partially_received'].includes(o.status))fail(409,'Select an outstanding ordered PO.');const lines=this.lines(items,'receipt');for(const l of lines){const r=this.get('SELECT * FROM order_lines WHERE po=? AND sku=?',po,l.sku);if(!r||r.ordered-r.received<l.quantity)fail(409,'Quantity exceeds outstanding PO amount.');l.price=r.cost;l.total=amount(l.quantity,l.price)}const number=norm(invoiceNumber).replace(/\s+/g,'');if(invoice&&!this.get('SELECT id FROM invoices WHERE id=?',invoice))fail(422,'Unknown invoice.');if(invoice&&!number)fail(422,'Review and enter invoice number.');return this.prepare('receipt',actor,{po,lines,invoice,identity:number?norm(o.supplier)+':'+number:null})}
 receiveConfirm(actor,d,v,k){return this.confirm('receipt',actor,d,v,k,p=>{const o=this.get('SELECT * FROM orders WHERE id=?',p.po);if(!o||!['ordered','partially_received'].includes(o.status))fail(409,'PO is no longer outstanding.');if((p.invoice&&this.get('SELECT id FROM receipts WHERE invoice=?',p.invoice))||(p.identity&&this.get('SELECT id FROM receipts WHERE identity=?',p.identity)))fail(409,'Invoice previously received. Review split delivery manually.');const ref=id();for(const l of p.lines){const r=this.run('UPDATE order_lines SET received=received+? WHERE po=? AND sku=? AND received+?<=ordered',l.quantity,p.po,l.sku,l.quantity);if(!r.changes)fail(409,'Quantity exceeds outstanding PO amount.');this.stock(l.sku,l.quantity,'receipt',ref,actor)}this.run('INSERT INTO receipts VALUES(?,?,?,?,?,?,?)',ref,p.po,p.invoice,p.identity,JSON.stringify(p.lines),actor,now());const open=this.get('SELECT COUNT(*) n FROM order_lines WHERE po=? AND received<ordered',p.po).n;this.run('UPDATE orders SET status=? WHERE id=?',open?'partially_received':'received',p.po);this.audit(actor,'receipt.confirm',ref);return {id:ref,status:open?'partially_received':'received',...p}})}
 daily(){const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const sales=this.all('SELECT * FROM sales').filter(s=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(s.created))===date);return {date,total:sales.reduce((a,s)=>a+s.total,0),count:sales.length,low:this.get('SELECT COUNT(*) n FROM products WHERE stock<threshold').n,open:this.get("SELECT COUNT(*) n FROM orders WHERE status IN ('approved','ordered','partially_received')").n,payment:{cash:sales.filter(s=>s.payment==='cash').reduce((a,s)=>a+s.total,0),upi:sales.filter(s=>s.payment==='upi').reduce((a,s)=>a+s.total,0)}}}
}
