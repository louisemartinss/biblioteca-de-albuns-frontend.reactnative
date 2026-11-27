import React,{useEffect,useState} from 'react';
import {FlatList,Image,Linking,StyleSheet,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {ActivityIndicator,Button,Card,Searchbar,Text} from 'react-native-paper';
import {searchSongs} from './itunes.mjs';
export default function SearchScreen({route}) {
 const initialTerm=route.params?.initialTerm??'';
 const [text,setText]=useState(initialTerm);const [request,setRequest]=useState(initialTerm?{term:initialTerm}:null);
 const [songs,setSongs]=useState([]);const [loading,setLoading]=useState(false);const [error,setError]=useState('');
 useEffect(()=>{if(initialTerm){setText(initialTerm);setRequest({term:initialTerm});}},[initialTerm]);
 useEffect(()=>{
  if(!request)return;const ctrl=new AbortController();let active=true;
  const timer=setTimeout(()=>ctrl.abort(),15000);
  setLoading(true);setError('');setSongs([]);
  searchSongs(request.term,{signal:ctrl.signal}).then(items=>{if(active)setSongs(items);})
    .catch(()=>{if(active)setError('Não consegui buscar as músicas. Verifique sua conexão.');})
    .finally(()=>{clearTimeout(timer);if(active)setLoading(false);});
  return()=>{active=false;clearTimeout(timer);ctrl.abort();};
 },[request]);
 function search(){if(text.trim()&&!loading)setRequest({term:text.trim()});}
 return <SafeAreaView edges={['bottom','left','right']} style={{flex:1}}><FlatList
  data={songs} keyExtractor={(item,i)=>String(item.trackId??i)} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled"
  ListHeaderComponent={<>
   <Text variant="headlineMedium" style={styles.title}>Qual música você procura?</Text>
   <Text>Busque pelo título ou pelo artista na API do iTunes.</Text>
   <Searchbar placeholder="Música ou artista" value={text} onChangeText={setText} onSubmitEditing={search} onIconPress={search} style={styles.search}/>
   <Button mode="contained" disabled={loading||!text.trim()} loading={loading} onPress={search}>Pesquisar</Button>
   {request&&<Text variant="titleMedium" style={styles.results}>Resultados para “{request.term}”</Text>}
   {!!error&&<View><Text>{error}</Text><Button onPress={()=>setRequest({term:request.term})}>Tentar novamente</Button></View>}
  </>}
  ListEmptyComponent={loading?<ActivityIndicator style={styles.results}/>:<Text style={styles.results}>{error?'':request?'Nenhuma música encontrada.':'Digite uma música ou artista.'}</Text>}
  renderItem={({item})=><Card mode="outlined" style={styles.card}><Card.Content style={styles.song}>
   {!!item.artworkUrl100&&<Image source={{uri:item.artworkUrl100}} style={styles.cover}/>}
   <View style={{flex:1}}><Text variant="titleMedium">{item.trackName}</Text><Text>{item.artistName}</Text><Text>{item.collectionName}</Text></View>
  </Card.Content><Card.Actions><Button icon="open-in-new" onPress={()=>item.trackViewUrl?.startsWith('https://')&&Linking.openURL(item.trackViewUrl).catch(()=>setError('Não consegui abrir o link.'))}>Abrir música</Button></Card.Actions></Card>}
 /></SafeAreaView>;
}
const styles=StyleSheet.create({content:{width:'100%',maxWidth:860,alignSelf:'center',padding:20,paddingBottom:40},title:{fontWeight:'700',marginVertical:12},search:{marginTop:24,marginBottom:12},results:{marginVertical:20},card:{marginBottom:12},song:{flexDirection:'row',gap:14,alignItems:'center',paddingTop:16},cover:{width:64,height:64,borderRadius:8}});
