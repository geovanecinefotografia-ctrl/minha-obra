import { createContext,useContext,useEffect,useRef,useState,type ReactNode } from 'react';
import { toast } from 'sonner';
import { databaseSchema,EMPTY,STORAGE_KEY,type Database } from './model';
import { createExamples } from './seed';
interface Value { db:Database;ready:boolean;storageError:boolean;mutate:(fn:(db:Database)=>Database,message?:string)=>boolean;undo:()=>void;canUndo:boolean; }
const Context=createContext<Value|null>(null);
export function ConstructionProvider({children}:{children:ReactNode}){
 const [db,setDb]=useState<Database>(EMPTY);const [ready,setReady]=useState(false);const [storageError,setStorageError]=useState(false);const ref=useRef(db);const previous=useRef<Database|null>(null);const [canUndo,setCanUndo]=useState(false);
 useEffect(()=>{
  try{const raw=localStorage.getItem(STORAGE_KEY);const data=raw?databaseSchema.parse(JSON.parse(raw)):createExamples();if(!raw)localStorage.setItem(STORAGE_KEY,JSON.stringify(data));ref.current=data;setDb(data);}catch{setStorageError(true);toast.error('Não foi possível carregar os dados locais. Restaure um backup ou libere espaço no navegador.');}finally{setReady(true);}
  const sync=(event:StorageEvent)=>{if(event.key!==STORAGE_KEY||!event.newValue)return;try{const data=databaseSchema.parse(JSON.parse(event.newValue));ref.current=data;setDb(data);previous.current=null;setCanUndo(false);}catch{toast.error('Os dados da outra janela são inválidos.');}};
  window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);
 },[]);
 function mutate(fn:(db:Database)=>Database,message='Informações salvas.'){
  try{const next=databaseSchema.parse(fn(ref.current));localStorage.setItem(STORAGE_KEY,JSON.stringify(next));previous.current=ref.current;ref.current=next;setDb(next);setCanUndo(true);setStorageError(false);if(message)toast.success(message);return true;}catch(err){toast.error(err instanceof Error&&err.name==='ZodError'?'Confira os campos e as informações vinculadas.':'Não foi possível salvar. Libere espaço e faça um backup.');return false;}
 }
 function undo(){const data=previous.current;if(!data)return;try{localStorage.setItem(STORAGE_KEY,JSON.stringify(data));ref.current=data;setDb(data);previous.current=null;setCanUndo(false);toast.success('Última alteração desfeita.');}catch{toast.error('Não foi possível desfazer.');}}
 return <Context.Provider value={{db,ready,storageError,mutate,undo,canUndo}}>{children}</Context.Provider>;
}
export function useConstruction(){const ctx=useContext(Context);if(!ctx)throw new Error('ConstructionProvider ausente');return ctx;}
export function download(content:Blob|string,name:string,type='application/json'){
 const blob=typeof content==='string'?new Blob([content],{type}):content;const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
