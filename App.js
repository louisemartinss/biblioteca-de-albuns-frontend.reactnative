import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Appbar, PaperProvider } from 'react-native-paper';
import { AlbumsProvider } from './AlbumsContext';
import { CollectionScreen, AlbumScreen, FavoritesScreen, FormScreen } from './AlbumsScreens';
import SearchScreen from './SearchScreen';
import { theme } from './theme';
const Stack=createNativeStackNavigator();
const navTheme={...DefaultTheme,colors:{...DefaultTheme.colors,primary:theme.colors.primary,background:theme.colors.background,card:theme.colors.surface,text:theme.colors.onSurface,border:theme.colors.outlineVariant}};
function Header({navigation,route,options,back}) {
 return <Appbar.Header style={{backgroundColor:theme.colors.surface}}>
  {back && <Appbar.BackAction accessibilityLabel="Voltar" onPress={navigation.goBack}/>}
  {!back && route.name!=='Colecao' && <Appbar.Action icon="home-outline" onPress={()=>navigation.navigate('Colecao')}/>}
  <Appbar.Content title={options.title??route.name} titleStyle={{fontWeight:'700'}}/>
  {route.name!=='Busca' && <Appbar.Action icon="magnify" accessibilityLabel="Buscar músicas" onPress={()=>navigation.navigate('Busca')}/>}
  {route.name!=='Favoritos' && <Appbar.Action icon="heart-outline" accessibilityLabel="Favoritos" onPress={()=>navigation.navigate('Favoritos')}/>}
 </Appbar.Header>;
}
export default function App(){return <SafeAreaProvider><PaperProvider theme={theme}><AlbumsProvider>
 <NavigationContainer theme={navTheme}>
  <Stack.Navigator screenOptions={{header:p=><Header {...p}/>,contentStyle:{backgroundColor:theme.colors.background}}}>
   <Stack.Screen name="Colecao" component={CollectionScreen} options={{title:'Minha biblioteca'}}/>
   <Stack.Screen name="Album" component={AlbumScreen} options={{title:'Detalhes do álbum'}}/>
   <Stack.Screen name="Formulario" component={FormScreen} options={{title:'Cadastrar / editar'}}/>
   <Stack.Screen name="Busca" component={SearchScreen} options={{title:'Buscar músicas'}}/>
   <Stack.Screen name="Favoritos" component={FavoritesScreen} options={{title:'Meus favoritos'}}/>
  </Stack.Navigator>
 </NavigationContainer></AlbumsProvider></PaperProvider></SafeAreaProvider>}
