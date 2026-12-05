import { EMPTY,shiftDate,today,type Database } from './model';
export function createExamples(reference=today()):Database{
 const d=(n:number)=>shiftDate(reference,n);const db:Database={...EMPTY,projects:[],tasks:[],costs:[],diaries:[],measurements:[],materials:[],members:[],attendances:[],documents:[]};
 const projects=[
 {id:'residencial',name:'Residencial Villa Serena',client:'Mariana e Rafael Costa',address:'Rua das Acácias, 128 · Campinas, SP',type:'Residencial' as const,area:280,start:d(-120),end:d(64),contract:850000,manager:'Eng. Lucas Almeida',image:'residencial',example:true},
 {id:'comercial',name:'Centro Comercial Horizonte',client:'Horizonte Empreendimentos',address:'Av. Norte Sul, 850 · Campinas, SP',type:'Comercial' as const,area:640,start:d(-160),end:d(42),contract:1250000,manager:'Eng. Ana Martins',image:'comercial',example:true},
 {id:'reforma',name:'Reforma Apartamento 402',client:'Fernanda Oliveira',address:'Rua Maria Monteiro, 402 · Campinas, SP',type:'Reforma' as const,area:95,start:d(-60),end:d(8),contract:180000,manager:'Eng. Lucas Almeida',image:'reforma',example:true}];
 db.projects=projects;
 projects.forEach((p,i)=>{
 const progress=i===0?[100,100,75,35,0]:i===1?[100,100,95,65,25]:[100,100,80,45,10];
 const stages=['Fundação e estrutura','Alvenaria','Instalações elétricas','Revestimentos','Acabamentos'];
 const budgets=i===0?[160000,190000,140000,180000,150000]:i===1?[250000,260000,220000,260000,220000]:[35000,25000,35000,40000,30000];
 stages.forEach((stage,j)=>{db.tasks.push({id:`${p.id}-t${j}`,projectId:p.id,name:j===2?'Instalação dos circuitos elétricos':stage,stage,start:d(-150+j*40),end:d(j<2?-90+j*30:i===2&&j===2?-3:15+(j-2)*20),responsible:p.manager,progress:progress[j]??0,budget:budgets[j]??0,example:true});});
 const values=i===0?[140000,162000,90000,98000]:i===1?[230000,240000,210000,450000]:[32000,24000,21000,40000];
 values.forEach((amount,j)=>db.costs.push({id:`${p.id}-c${j}`,projectId:p.id,taskId:`${p.id}-t${j}`,description:['Concreto e aço estrutural','Equipe de alvenaria','Materiais elétricos','Revestimentos e execução'][j]??'Materiais',amount,date:d(-90+j*28),category:j%2===0?'Material':'Mão de obra',example:true}));
 const names=i===0?['Carlos Santos','João Ribeiro','Pedro Lima']:i===1?['Marcos Silva','André Souza','Bruno Ferreira']:['José Oliveira','Paulo Costa','Thiago Dias'];
 names.forEach((name,j)=>{const id=`${p.id}-m${j}`;db.members.push({id,projectId:p.id,name,role:['Encarregado','Pedreiro','Eletricista'][j]??'Pedreiro',kind:j===2?'Terceiro':'Funcionário',rate:[280,220,260][j]??220,phone:`(19) 99999-${String(1000+i*10+j)}`,example:true});db.attendances.push({id:`${id}-a`,projectId:p.id,memberId:id,date:reference,hours:8,present:true,example:true});});
 const supplies=[['Cimento CP II','sacos',i===1?8:45,20,50,38,'Construmax'],['Bloco cerâmico','un.',1200,500,2000,3.4,'Cerâmica Paulista'],['Cabo 2,5 mm²','m',i===2?25:180,50,300,4.8,'Elétrica Central'],['Argamassa AC II','sacos',32,15,60,29,'Construmax']] as const;
 supplies.forEach((s,j)=>db.materials.push({id:`${p.id}-s${j}`,projectId:p.id,name:s[0],unit:s[1],stock:s[2],minimum:s[3],requested:s[4],ordered:s[4],delivered:s[4],unitCost:s[5],supplier:s[6],phone:'(19) 3333-4455',deliveryDate:d(j===0?1:-4),status:j===0?'Pedido':'Entregue',example:true}));
 [0,-1].forEach((offset,j)=>db.diaries.push({id:`${p.id}-d${j}`,projectId:p.id,date:d(offset),morning:'Ensolarado',afternoon:'Parcialmente nublado',crew:names.map((_,k)=>`${p.id}-m${k}`),services:i===0?'Execução de instalações elétricas no pavimento superior. Conferência dos pontos de iluminação e assentamento de revestimentos.':i===1?'Montagem das esquadrias da fachada e execução de revestimentos no térreo. Recebimento e conferência de materiais.':'Regularização das paredes e passagem de cabos. Preparação dos ambientes para pintura.',occurrences:i===2?'Entrega de cabos reagendada. Equipe realocada para preparação da pintura.':'Sem ocorrências. Serviços realizados conforme o planejamento.',photos:[],signature:p.manager,example:true}));
 db.measurements.push({id:`${p.id}-med`,projectId:p.id,start:d(-30),end:d(-1),amount:i===0?180000:i===1?290000:45000,description:'Medição mensal dos serviços executados',example:true});
 ['Projeto executivo','ART de execução','Alvará de construção'].forEach((name,j)=>db.documents.push({id:`${p.id}-doc${j}`,projectId:p.id,name,type:j===0?'Projeto':j===1?'ART':'Alvará',expires:d(i===1&&j===2?12:180+j*30),url:'',fileName:'',example:true}));
 });return db;
}
