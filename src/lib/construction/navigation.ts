export const MODULES=[
 {key:'painel',path:'/',label:'Painel geral',short:'Painel'},
 {key:'obras',path:'/obras',label:'Obras',short:'Obras'},
 {key:'cronograma',path:'/cronograma',label:'Cronograma',short:'Prazos'},
 {key:'diario',path:'/diario',label:'Diário de obra',short:'Diário'},
 {key:'orcamento',path:'/orcamento',label:'Orçamento e medições',short:'Orçamento'},
 {key:'materiais',path:'/materiais',label:'Compras e materiais',short:'Materiais'},
 {key:'equipe',path:'/equipe',label:'Equipe',short:'Equipe'},
 {key:'documentos',path:'/documentos',label:'Documentos',short:'Documentos'},
 {key:'relatorios',path:'/relatorios',label:'Relatórios',short:'Relatórios'},
 {key:'configuracoes',path:'/configuracoes',label:'Configurações',short:'Configurações'},
] as const;
export type Module=(typeof MODULES)[number]['key'];
export const pageHead=(title:string,description:string)=>({meta:[{title:`${title} | ObraFácil`},{name:'description',content:description},{property:'og:title',content:`${title} | ObraFácil`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]});
