import { z } from 'zod';
const id = z.string().min(1).max(120);
const text = z.string().max(10000);
const name = z.string().trim().min(1,'Informe um nome.').max(200);
export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/,'Informe uma data válida.').refine(v => !Number.isNaN(Date.parse(v)) && new Date(`${v}T12:00:00Z`).toISOString().slice(0,10) === v,'Data inválida.');
const money = z.number().finite().nonnegative();
const base = { id, example:z.boolean().default(false) };
const linked = { ...base, projectId:id };
const file = z.string().max(8000000).refine(v => !v || /^data:(image\/(png|jpeg|webp)|application\/pdf);base64,[a-zA-Z0-9+/=]+$/.test(v),'Arquivo não permitido.');
export const projectSchema=z.object({...base,name,client:name,address:text,type:z.enum(['Residencial','Comercial','Reforma']),area:money,start:dateSchema,end:dateSchema,contract:money,manager:name,image:z.string().max(8000000)}).refine(v=>v.end>=v.start,'O término deve ser igual ou posterior ao início.');
export const taskSchema=z.object({...linked,name,stage:name,start:dateSchema,end:dateSchema,responsible:name,progress:z.number().min(0).max(100),budget:money}).refine(v=>v.end>=v.start,'O término deve ser igual ou posterior ao início.');
export const costSchema=z.object({...linked,taskId:z.string(),description:name,amount:money,date:dateSchema,category:z.enum(['Material','Mão de obra','Equipamento','Outros'])});
export const diarySchema=z.object({...linked,date:dateSchema,morning:name,afternoon:name,crew:z.array(id),services:name,occurrences:text,photos:z.array(z.object({url:file,caption:text})).max(10),signature:name});
export const measurementSchema=z.object({...linked,start:dateSchema,end:dateSchema,amount:money,description:name}).refine(v=>v.end>=v.start,'Período inválido.');
export const materialSchema=z.object({...linked,name,unit:name,stock:money,minimum:money,requested:money,ordered:money,delivered:money,unitCost:money,supplier:name,phone:text,deliveryDate:dateSchema,status:z.enum(['Solicitado','Pedido','Entregue'])}).refine(v=>v.delivered<=v.ordered,'A entrega não pode ultrapassar a quantidade pedida.');
export const memberSchema=z.object({...linked,name,role:name,kind:z.enum(['Funcionário','Terceiro']),rate:money,phone:text});
export const attendanceSchema=z.object({...linked,memberId:id,date:dateSchema,hours:z.number().min(0).max(24),present:z.boolean()});
export const documentSchema=z.object({...linked,name,type:z.enum(['Projeto','Alvará','ART','Contrato','Outro']),expires:dateSchema,url:file,fileName:text});
export const schemas={projects:projectSchema,tasks:taskSchema,costs:costSchema,diaries:diarySchema,measurements:measurementSchema,materials:materialSchema,members:memberSchema,attendances:attendanceSchema,documents:documentSchema};
export const databaseSchema=z.object({version:z.literal(1),lastBackup:z.string(),projects:z.array(projectSchema).max(1000),tasks:z.array(taskSchema).max(20000),costs:z.array(costSchema).max(20000),diaries:z.array(diarySchema).max(10000),measurements:z.array(measurementSchema).max(10000),materials:z.array(materialSchema).max(20000),members:z.array(memberSchema).max(10000),attendances:z.array(attendanceSchema).max(50000),documents:z.array(documentSchema).max(10000)}).superRefine((db,ctx)=>{
 const projectIds=new Set(db.projects.map(p=>p.id));
 for(const key of Object.keys(schemas) as Collection[]){
  const rows=db[key]; const ids=new Set<string>();
  rows.forEach((row,index)=>{if(ids.has(row.id))ctx.addIssue({code:'custom',message:'Identificador duplicado.',path:[key,index]});ids.add(row.id);if('projectId' in row&&!projectIds.has(row.projectId))ctx.addIssue({code:'custom',message:'Obra não encontrada.',path:[key,index]});});
 }
 const tasks=new Map(db.tasks.map(t=>[t.id,t]));const members=new Map(db.members.map(m=>[m.id,m]));
 db.costs.forEach((c,i)=>{if(c.taskId&&tasks.get(c.taskId)?.projectId!==c.projectId)ctx.addIssue({code:'custom',message:'Etapa inválida para a obra.',path:['costs',i]});});
 db.attendances.forEach((a,i)=>{if(members.get(a.memberId)?.projectId!==a.projectId)ctx.addIssue({code:'custom',message:'Profissional inválido para a obra.',path:['attendances',i]});});
 db.diaries.forEach((d,i)=>{if(d.crew.some(m=>members.get(m)?.projectId!==d.projectId))ctx.addIssue({code:'custom',message:'Equipe inválida para a obra.',path:['diaries',i]});});
});
export type Database=z.infer<typeof databaseSchema>;
export type Project=z.infer<typeof projectSchema>;
export type Task=z.infer<typeof taskSchema>;
export type Diary=z.infer<typeof diarySchema>;
export type Collection=keyof typeof schemas;
export type Row=Database[Collection][number];
export const EMPTY:Database={version:1,lastBackup:'',projects:[],tasks:[],costs:[],diaries:[],measurements:[],materials:[],members:[],attendances:[],documents:[]};
export const STORAGE_KEY='obrafacil-workspace-v1';
export const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
export function daysBetween(a:string,b:string){return Math.round((Date.parse(`${b}T12:00:00Z`)-Date.parse(`${a}T12:00:00Z`))/86400000);}
export function shiftDate(date:string,days:number){const d=new Date(`${date}T12:00:00Z`);d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
export const currency=(value:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value);
export const formatDate=(date:string)=>date?date.split('-').reverse().join('/'):'Não informado';
export const compactCurrency=(n:number)=>n>=1000000?`R$ ${(n/1000000).toLocaleString('pt-BR',{maximumFractionDigits:2})} mi`:currency(n);
export type Status='No prazo'|'Atenção'|'Atrasado';
export function metrics(db:Database,p:Project,reference=today()){
 const tasks=db.tasks.filter(t=>t.projectId===p.id);
 const budget=tasks.reduce((s,t)=>s+t.budget,0);
 const spent=db.costs.filter(c=>c.projectId===p.id).reduce((s,c)=>s+c.amount,0);
 const duration=tasks.reduce((s,t)=>s+Math.max(1,daysBetween(t.start,t.end)+1),0);
 const physical=duration?tasks.reduce((s,t)=>s+t.progress*Math.max(1,daysBetween(t.start,t.end)+1),0)/duration:0;
 const financial=p.contract?spent/p.contract*100:0;
 const budgetUsage=budget?spent/budget*100:0;
 const overdue=tasks.filter(t=>t.progress<100&&t.end<reference);
 const shortages=db.materials.filter(m=>m.projectId===p.id&&m.stock<m.minimum);
 const late=(p.end<reference&&physical<100)||overdue.length>0||spent>p.contract;
 const status:Status=late?'Atrasado':budgetUsage>=90||shortages.length>0?'Atenção':'No prazo';
 return {budget,spent,physical,financial,budgetUsage,overdue,shortages,status,remaining:daysBetween(reference,p.end),measured:db.measurements.filter(m=>m.projectId===p.id).reduce((s,m)=>s+m.amount,0)};
}
export function alerts(db:Database,reference=today()){
 return db.projects.flatMap(p=>{const m=metrics(db,p,reference);return [
 ...m.overdue.map(t=>({id:t.id,projectId:p.id,title:t.name,detail:`${p.name} · ${Math.abs(daysBetween(t.end,reference))} dias de atraso`,kind:'danger' as const,module:'cronograma' as const})),
 ...(m.budgetUsage>=90?[{id:`budget-${p.id}`,projectId:p.id,title:'Orçamento próximo do limite',detail:`${p.name} · ${Math.round(m.budgetUsage)}% utilizado`,kind:'warning' as const,module:'orcamento' as const}]:[]),
 ...m.shortages.map(s=>({id:s.id,projectId:p.id,title:`Estoque baixo: ${s.name}`,detail:`${p.name} · ${s.stock} de ${s.minimum} ${s.unit}`,kind:'warning' as const,module:'materiais' as const})),
 ...db.documents.filter(d=>d.projectId===p.id&&daysBetween(reference,d.expires)<=30).map(d=>({id:d.id,projectId:p.id,title:d.expires<reference?'Documento vencido':'Documento a vencer',detail:`${d.name} · ${formatDate(d.expires)}`,kind:d.expires<reference?'danger' as const:'warning' as const,module:'documentos' as const})),
 ];});
}
export function deleteRow(db:Database,key:Collection,rowId:string):Database{
 const next={...db,[key]:db[key].filter(r=>r.id!==rowId)};
 if(key==='projects'){for(const k of Object.keys(schemas) as Collection[])if(k!=='projects')next[k]=next[k].filter(r=>'projectId' in r&&r.projectId!==rowId) as never;}
 if(key==='tasks')next.costs=next.costs.map(c=>c.taskId===rowId?{...c,taskId:''}:c);
 if(key==='members'){next.attendances=next.attendances.filter(a=>a.memberId!==rowId);next.diaries=next.diaries.map(d=>({...d,crew:d.crew.filter(i=>i!==rowId)}));}
 return next;
}
export function clearExamples(db:Database):Database{
 let next={...db}; for(const key of Object.keys(schemas) as Collection[])next[key]=db[key].filter(r=>!r.example) as never;
 const projectIds=new Set(next.projects.map(p=>p.id));for(const key of Object.keys(schemas) as Collection[])if(key!=='projects')next[key]=next[key].filter(r=>'projectId' in r&&projectIds.has(r.projectId)) as never;
 const taskIds=new Set(next.tasks.map(t=>t.id));const memberIds=new Set(next.members.map(m=>m.id));next.costs=next.costs.map(c=>({...c,taskId:taskIds.has(c.taskId)?c.taskId:''}));next.attendances=next.attendances.filter(a=>memberIds.has(a.memberId));next.diaries=next.diaries.map(d=>({...d,crew:d.crew.filter(id=>memberIds.has(id))}));return next;
}
export function backupDue(last:string,reference=today()){return !last||daysBetween(last.slice(0,10),reference)>=7;}
export function csv(rows:Record<string,string|number>[]):string{
 if(!rows.length)return '\uFEFF';const keys=Object.keys(rows[0]??{});const quote=(v:string|number)=>`"${String(v).replace(/^[=+@\-]/,"'").replaceAll('"','""')}"`;return '\uFEFF'+[keys.map(quote).join(';'),...rows.map(row=>keys.map(k=>quote(row[k]??'')).join(';'))].join('\r\n');
}
