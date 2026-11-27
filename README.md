# Biblioteca de Álbuns | Frontend React Native (Expo)

Aplicativo para a **Atividade Individual 06 - App Fullstack**, baseado no projeto [Biblioteca de Álbuns React Native](https://github.com/louisemartinss/biblioteca-de-albums-react-native). Mantém a proposta visual com paleta vinho/creme, cartões, detalhes, busca no iTunes e favoritos; agora o catálogo de álbuns é editável e salvo na API.

## Requisitos

- Node.js 20 ou superior; npm; Expo Go compatível com o SDK usado.
- Backend desta entrega executando na porta 4000.

## Como executar

Na pasta do **backend**, rode `npm install` e `npm start`.

Na pasta deste **frontend**:

```bash
npm install
```

Copie `.env.example` para `.env` e ajuste `EXPO_PUBLIC_API_URL`:

- **Celular com Expo Go:** `http://SEU_IP_DO_PC:4000` (exemplo `http://192.168.1.10:4000`). Descubra o IP com `ipconfig` no Windows. Celular e PC devem estar no mesmo Wi-Fi.
- **Navegador no mesmo PC:** `http://localhost:4000`.
- **Emulador Android:** `http://10.0.2.2:4000` (se a API roda na máquina host).
- **API publicada:** use a URL HTTPS do backend.

```bash
npm start
```

Escaneie o QR code com o Expo Go. Para a web, execute `npm run web`. Se alterar `.env`, reinicie o Expo. Em caso de falha de conexão, confira o endereço `/api/health` no navegador do próprio celular, porta 4000 liberada no firewall e rede local.

## CRUD completo

| Ação | Tela | API |
|---|---|---|
| Cadastrar | **Adicionar álbum** na coleção | POST `/api/albums` |
| Listar | Coleção | GET `/api/albums` |
| Detalhar | Detalhes | GET dos álbuns carregados |
| Editar | **Editar álbum** nos detalhes | PUT `/api/albums/:id` |
| Excluir | **Excluir álbum** nos detalhes, com confirmação | DELETE `/api/albums/:id` |
| Favoritar | Coração na coleção ou detalhes | PATCH `/api/albums/:id/favorite` |

Campos cadastrados: título, artista, ano, gênero, nota de 1 a 5, capa remota HTTPS opcional. Os seis álbuns iniciais são exemplos criados pelo backend na primeira inicialização. Os seis álbuns iniciais utilizam as capas remotas do repositório de referência; se uma capa não carregar, é exibida uma **ilustração local própria**. Álbuns novos também podem usar uma URL de imagem HTTPS.

## Telas

- Coleção: lista de álbuns obtida da API, cadastro e navegação.
- Detalhes: dados do álbum, edição, exclusão, favoritar e buscar músicas.
- Favoritos: lista de favoritos vindos do servidor.
- Formulário: cadastro ou edição com validação.
- Busca: consulta pública à API do iTunes, independente da API de álbuns.

## Arquitetura

- `App.js`: navegação e tema.
- `AlbumsScreens.js`: coleção, detalhes, favoritos e formulário.
- `AlbumsContext.js`: estado compartilhado, carregamento e operações.
- `api.js`: requisições HTTP à API própria com timeout e mensagens de erro.
- `SearchScreen.js` e `itunes.mjs`: busca pública de músicas.
- `covers.js` e `assets/`: imagens ilustrativas para o catálogo inicial.

## Teste manual para avaliação

1. Inicie a API e o app. Verifique os 6 álbuns iniciais.
2. Adicione um novo álbum e confira se aparece na coleção.
3. Abra os detalhes, edite o nome e confira a alteração.
4. Favorite o álbum e confira em **Meus favoritos**.
5. Feche e reabra o aplicativo: o álbum e o favorito devem permanecer no backend.
6. Exclua o álbum, confirme e verifique que não volta após reiniciar.
7. Pesquise uma música pelo iTunes para demonstrar a funcionalidade anterior.

## Observação sobre a entrega

A atividade solicita **dois repositórios separados no GitHub**: um para esta pasta e outro para a pasta `backend`. Não coloque `.env`, credenciais ou `node_modules` em nenhum deles. O projeto original da Louise é usado somente como referência, sem alterá-lo.
