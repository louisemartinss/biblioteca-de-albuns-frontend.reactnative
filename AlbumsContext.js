import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import { Snackbar } from 'react-native-paper';
import { albumsApi } from './api';
const Context = createContext(null);
export function AlbumsProvider({children}) {
  const [albums,setAlbums]=useState([]);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const [message,setMessage]=useState('');
  const reload=useCallback(async()=>{
    setLoading(true);setError('');
    try {setAlbums(await albumsApi.list());}
    catch(e){setError(e.message);}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{reload();},[reload]);
  async function mutate(fn,success) {
    setSaving(true);
    try { const result=await fn();await reload();setMessage(success);return result; }
    catch(e){setMessage(e.message);throw e;}
    finally{setSaving(false);}
  }
  const create = item => mutate(()=>albumsApi.create(item),'Álbum cadastrado.');
  const update = (id,item)=>mutate(()=>albumsApi.update(id,item),'Álbum atualizado.');
  const remove = id => mutate(()=>albumsApi.remove(id),'Álbum excluído.');
  const toggleFavorite = item => mutate(()=>albumsApi.favorite(item.id,!item.favorito),item.favorito?'Removido dos favoritos.':'Salvo nos favoritos.');
  return <Context.Provider value={{albums,loading,saving,error,reload,create,update,remove,toggleFavorite}}>
    {children}
    <Snackbar visible={Boolean(message)} onDismiss={()=>setMessage('')} duration={3500} action={{label:'Fechar',onPress:()=>setMessage('')}}>{message}</Snackbar>
  </Context.Provider>;
}
export function useAlbums(){return useContext(Context);}
