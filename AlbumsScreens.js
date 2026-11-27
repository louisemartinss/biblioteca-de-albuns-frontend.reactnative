import React,{useState} from 'react';
import {Alert,Image,Platform,ScrollView,StyleSheet,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {ActivityIndicator,Button,Card,Chip,Divider,IconButton,Text,TextInput} from 'react-native-paper';
import {useAlbums} from './AlbumsContext';
import {covers} from './covers';

function Page({children}) {return <SafeAreaView edges={['bottom','left','right']} style={{flex:1}}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>{children}</ScrollView></SafeAreaView>}
function Status() {
 const {loading,error,reload}=useAlbums();
 if(loading)return <ActivityIndicator style={{marginTop:16}} accessibilityLabel="Carregando álbuns do servidor"/>;
 if(error)return <Card mode="outlined" style={styles.status}><Card.Content><Text>{error}</Text></Card.Content><Card.Actions><Button onPress={reload}>Tentar novamente</Button></Card.Actions></Card>;
 return null;
}
function Cover({album,style}) {
 const local=covers[album.id];
 const [failed,setFailed]=useState(false);
 if(album.capaUrl&&!failed)return <Image source={{uri:album.capaUrl}} onError={()=>setFailed(true)} style={style} accessibilityLabel={`Capa de ${album.titulo}`}/>;
 if(local)return <Image source={local} style={style} accessibilityLabel={`Capa ilustrativa de ${album.titulo}`}/>;
 return <View style={[style,styles.placeholder]}><Text variant="titleLarge" style={{textAlign:'center'}}>{album.titulo}</Text></View>;
}
function AlbumCard({album,navigation}) {
 const {saving,toggleFavorite}=useAlbums();
 return <Card mode="outlined" style={styles.card}>
   <Cover album={album} style={styles.cover}/>
   <Card.Content style={styles.cardContent}><Text variant="titleMedium">{album.titulo}</Text><Text>{album.artista}</Text></Card.Content>
   <Card.Actions style={{flexWrap:'wrap'}}>
    <IconButton icon={album.favorito?'heart':'heart-outline'} disabled={saving} accessibilityLabel={album.favorito?'Remover favorito':'Favoritar'} onPress={()=>toggleFavorite(album).catch(()=>{})}/>
    <Button onPress={()=>navigation.navigate('Album',{albumId:album.id})}>Detalhes</Button>
   </Card.Actions>
 </Card>;
}
export function CollectionScreen({navigation}) {
 const {albums,loading}=useAlbums();
 return <Page>
  <Text variant="labelLarge" style={styles.brand}>MINHA COLEÇÃO MUSICAL</Text>
  <Text variant="displaySmall" style={styles.title}>Biblioteca</Text>
  <Text variant="bodyLarge">Uma coleção de álbuns que marcaram diferentes épocas. Agora com dados salvos no servidor.</Text>
  <View style={styles.buttons}>
   <Button mode="contained" icon="plus" onPress={()=>navigation.navigate('Formulario')}>Adicionar álbum</Button>
   <Button mode="outlined" icon="magnify" onPress={()=>navigation.navigate('Busca')}>Buscar músicas</Button>
   <Button mode="outlined" icon="heart-outline" onPress={()=>navigation.navigate('Favoritos')}>Meus favoritos</Button>
  </View>
  <Status/>
  <Text variant="headlineSmall" style={styles.section}>Minha coleção ({albums.length})</Text>
  {!loading&&albums.length===0&&<Text>Ainda não há álbuns cadastrados. Adicione o primeiro.</Text>}
  <View style={styles.grid}>{albums.map(a=><AlbumCard key={a.id} album={a} navigation={navigation}/>)}</View>
 </Page>;
}
export function FavoritesScreen({navigation}) {
 const {albums}=useAlbums(); const saved=albums.filter(a=>a.favorito);
 return <Page><Text variant="headlineMedium" style={styles.title}>Para ouvir de novo</Text>
  <Text variant="bodyLarge">Os favoritos ficam salvos no backend e aparecem ao reabrir o app.</Text><Status/>
  <Text style={styles.section}>{saved.length} {saved.length===1?'álbum salvo':'álbuns salvos'}</Text>
  <View style={styles.grid}>{saved.map(a=><AlbumCard key={a.id} album={a} navigation={navigation}/>)}</View>
  {!saved.length&&<Button onPress={()=>navigation.navigate('Colecao')}>Explorar coleção</Button>}
 </Page>;
}
export function AlbumScreen({route,navigation}) {
 const {albums,loading,saving,remove,toggleFavorite}=useAlbums();
 const album=albums.find(a=>a.id===route.params?.albumId);
 if(!album)return <Page><Status/>{!loading&&<Text>Álbum não encontrado.</Text>}<Button onPress={()=>navigation.navigate('Colecao')}>Voltar</Button></Page>;
 function askDelete(){
  const run = async()=>{try{await remove(album.id);navigation.navigate('Colecao');}catch{}};
  if(Platform.OS==='web') {if(window.confirm(`Excluir “${album.titulo}” permanentemente?`))run();return;}
  Alert.alert('Excluir álbum',`Excluir “${album.titulo}” permanentemente?`,[
    {text:'Cancelar',style:'cancel'}, {text:'Excluir',style:'destructive',onPress:run}
  ]);
 }
 return <Page>
  <Cover album={album} style={styles.detailCover}/>
  <Text variant="headlineLarge" style={styles.title}>{album.titulo}</Text>
  <Text variant="titleLarge">{album.artista}</Text>
  <View style={styles.chips}><Chip icon="calendar-outline">{album.ano}</Chip><Chip icon="music-note-outline">{album.genero}</Chip></View>
  <Text variant="titleLarge" style={styles.rating}>{'★'.repeat(album.estrelas)}{'☆'.repeat(5-album.estrelas)}</Text>
  <Divider style={{marginVertical:18}}/>
  <Text>Os dados deste álbum podem ser editados e permanecem armazenados no backend.</Text>
  <View style={styles.actions}>
   <Button mode="contained" icon={album.favorito?'heart':'heart-outline'} disabled={saving} onPress={()=>toggleFavorite(album).catch(()=>{})}>{album.favorito?'Remover dos favoritos':'Favoritar álbum'}</Button>
   <Button mode="outlined" icon="pencil" onPress={()=>navigation.navigate('Formulario',{albumId:album.id})}>Editar álbum</Button>
   <Button mode="outlined" icon="magnify" onPress={()=>navigation.navigate('Busca',{initialTerm:`${album.artista} ${album.titulo}`})}>Buscar músicas do álbum</Button>
   <Button textColor="#a42321" icon="delete" disabled={saving} onPress={askDelete}>Excluir álbum</Button>
  </View>
 </Page>;
}
export function FormScreen({route,navigation}) {
 const {albums,create,update,saving}=useAlbums();
 const albumId=route.params?.albumId;
 const original=albums.find(a=>a.id===albumId);
 const [titulo,setTitulo]=useState(original?.titulo??'');
 const [artista,setArtista]=useState(original?.artista??'');
 const [ano,setAno]=useState(original?.ano??'');
 const [genero,setGenero]=useState(original?.genero??'');
 const [estrelas,setEstrelas]=useState(String(original?.estrelas??5));
 const [capaUrl,setCapaUrl]=useState(original?.capaUrl??'');
 const [error,setError]=useState('');
 async function save(){
  if(!titulo.trim()||!artista.trim()||!ano.trim()||!genero.trim()){setError('Preencha título, artista, ano e gênero.');return;}
  if(!/^[1-5]$/.test(estrelas.trim())){setError('Informe uma nota de 1 a 5.');return;}
  setError('');
  const input={titulo,artista,ano,genero,estrelas:Number(estrelas),capaUrl,favorito:original?.favorito??false};
  try {const item=albumId?await update(albumId,input):await create(input);navigation.replace('Album',{albumId:item.id});}
  catch(e){setError(e.message);}
 }
 if(albumId&&!original)return <Page><Text>Álbum não encontrado.</Text><Button onPress={()=>navigation.navigate('Colecao')}>Voltar</Button></Page>;
 return <Page>
  <Text variant="headlineMedium" style={styles.title}>{albumId?'Editar álbum':'Cadastrar álbum'}</Text>
  <Text variant="bodyLarge">Preencha os dados para salvar no servidor.</Text>
  <View style={styles.form}>
   <TextInput label="Título *" value={titulo} onChangeText={setTitulo} maxLength={120} mode="outlined"/>
   <TextInput label="Artista *" value={artista} onChangeText={setArtista} maxLength={120} mode="outlined"/>
   <TextInput label="Ano *" value={ano} onChangeText={setAno} maxLength={20} mode="outlined"/>
   <TextInput label="Gênero *" value={genero} onChangeText={setGenero} maxLength={100} mode="outlined"/>
   <TextInput label="Nota de 1 a 5 *" value={estrelas} onChangeText={setEstrelas} keyboardType="numeric" maxLength={1} mode="outlined"/>
   <TextInput label="URL HTTPS da capa (opcional)" value={capaUrl} onChangeText={setCapaUrl} autoCapitalize="none" mode="outlined"/>
   {!!error&&<Text style={{color:'#a42321'}}>{error}</Text>}
   <Button mode="contained" onPress={save} loading={saving} disabled={saving}>{albumId?'Salvar alterações':'Cadastrar álbum'}</Button>
   <Button onPress={()=>navigation.goBack()}>Cancelar</Button>
  </View>
 </Page>;
}
const styles=StyleSheet.create({
 content:{width:'100%',maxWidth:860,alignSelf:'center',padding:20,paddingBottom:48},
 brand:{letterSpacing:2,marginTop:8,color:'#78291c'},title:{fontWeight:'700',marginTop:10,marginBottom:12},
 section:{marginTop:24,marginBottom:14},buttons:{flexDirection:'row',flexWrap:'wrap',gap:12,marginTop:24},
 grid:{flexDirection:'row',flexWrap:'wrap',gap:16},card:{flexBasis:220,flexGrow:1,maxWidth:390,overflow:'hidden'},
 cover:{width:'100%',aspectRatio:1,resizeMode:'cover'},placeholder:{backgroundColor:'#ead4c9',alignItems:'center',justifyContent:'center',padding:24},
 cardContent:{paddingTop:14,gap:6},detailCover:{width:'100%',maxWidth:400,aspectRatio:1,borderRadius:16,alignSelf:'center',marginBottom:12,overflow:'hidden'},
 chips:{flexDirection:'row',flexWrap:'wrap',gap:10,marginTop:20},rating:{color:'#78291c',marginTop:20},
 actions:{gap:12,marginTop:24},form:{gap:15,marginTop:24},status:{marginTop:20}
});
