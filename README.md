# BRUTO

> Escaneie. Cataloga. Pronto.

App mobile de inventário por código de barras. Aponta a câmera para qualquer produto, recebe nome, marca e preços em tempo real, e guarda tudo num catálogo local. Visual escuro, tipografia pesada, sem frescura.

---

## Por que "BRUTO"?

Porque não tem banco de dados remoto, não tem nuvem, não tem animação de onboarding com confete. É direto: câmera → API → lista. Bruto.

---

## Pré-requisitos

| Ferramenta | Versão mínima |
|---|---|
| Node.js | 18+ |
| npm | 9+ |
| Expo Go (dispositivo) | SDK 54 |
| Token da API Cosmos | [cosmos.bluesoft.com.br](https://cosmos.bluesoft.com.br) |

> **iOS/Android físico recomendado.** O scanner de câmera não funciona no simulador.

---

## Instalação e primeiro boot

```bash
# 1. clone e instala dependências
git clone <url-do-repo>
cd leitor-de-barras
npm install

# 2. cria o arquivo de variáveis de ambiente
echo "EXPO_PUBLIC_COSMOS_TOKEN=seu_token_aqui" > .env

# 3. sobe o servidor de desenvolvimento
npm start
```

Abre o Expo Go no celular, escaneia o QR code que aparece no terminal, pronto.

---

## Credenciais padrão

```
usuário: admin
senha:   1234
```

Na primeira inicialização o app sobe esse usuário administrador automaticamente. Você pode criar outros pela aba Admin.

---

## Variável de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `EXPO_PUBLIC_COSMOS_TOKEN` | **sim** | Token de autenticação da API Cosmos Bluesoft |

Sem o token, toda tentativa de escanear um produto retorna erro 401.

---

## Estrutura de pastas

```
leitor-de-barras/
├── app/
│   ├── _layout.tsx          ← root layout: providers de auth e catálogo
│   ├── login.tsx            ← tela de login
│   └── (tabs)/
│       ├── _layout.tsx      ← guard de auth + header customizado
│       ├── index.tsx        ← catálogo (tela principal)
│       ├── scanner.tsx      ← câmera + scan
│       └── admin.tsx        ← gestão de usuários (admin only)
├── components/
│   ├── BrutoHeader.tsx      ← header com navegação e botão sair
│   ├── BrutoLogo.tsx        ← wordmark BRUTO + código de barras decorativo (SVG)
│   ├── Button.tsx           ← botão reutilizável (primary / secondary)
│   ├── LedgerRow.tsx        ← linha do catálogo com swipe-to-delete
│   ├── PulsingText.tsx      ← texto pulsante durante loading
│   └── ScanPanel.tsx        ← bottom sheet animado com dados do produto
├── constants/
│   └── theme.ts             ← paleta de cores e fontes
├── context/
│   ├── auth.tsx             ← Context de autenticação + CRUD de usuários
│   └── catalog.tsx          ← Context do catálogo de produtos
└── services/
    └── cosmos.ts            ← cliente da API Cosmos (busca por GTIN)
```

---

## As telas

### Login

Fundo preto total. O wordmark **BRUTO** em 72px Bebas Neue ocupa o centro da tela, com um código de barras decorativo embaixo feito em SVG puro — sem imagem, gerado programaticamente a partir de um array de espessuras.

Dois campos (usuário / senha) e um botão. O campo de senha tem `onSubmitEditing` então dá pra logar batendo Enter.

---

### Início — Catálogo

Lista todos os produtos escaneados até agora em formato de ledger contábil:

```
┃ ACHOCOLATADO TODDY ORIGINAL 200ML    R$ 4,89
  7891000100905
```

A barra verde na esquerda (`#D4FF00`) é a identidade visual das linhas. O GTIN embaixo do nome é monoespaçado para ficar alinhado como um código mesmo.

**Interações:**
- **Swipe para a esquerda** → revela botão DELETAR vermelho, soltar remove do catálogo
- **Tap na linha** → abre modal de edição (nome e preço médio)
- **Campo de busca** no topo filtra por nome ou GTIN em tempo real

**Estado vazio:** um código de barras fantasma renderizado em SVG atrás do texto "VAZIO." com opacidade 8% — só pra não deixar a tela pelada.

---

### Scanner

Câmera em fullscreen. Quatro cantos em `#D4FF00` marcam a área de leitura (desenhados com Views absolutas, sem assets de imagem). O wordmark BRUTO flutua no canto superior esquerdo com opacidade 80%.

**Fluxo de scan:**
1. Câmera detecta código (`ean13`, `ean8`, `upc_a`, `upc_e`, `code128`, `code39`, `qr`)
2. Overlay escuro aparece com texto pulsante "buscando..."
3. Request para a Cosmos API com o GTIN lido
4. **ScanPanel** sobe do rodapé com spring animation

**ScanPanel** mostra:
- Nome do produto em Bebas Neue 32px
- Linha divisória
- Tabela de dados: GTIN · MARCA · PREÇO MÉDIO · MÍNIMO · MÁXIMO
- Botão "Adicionar ao catálogo" (ou "JÁ NO CATÁLOGO" se duplicado)
- Botão "Fechar"

Haptic feedback no momento em que o painel aparece (`ImpactFeedbackStyle.Medium`).

---

### Admin *(visível só para admins)*

Gerencia os usuários do app. Não aparece na navegação para contas com role `user`.

Lista de usuários com indicador visual de role:
- Barra lateral **cinza** = usuário comum
- Barra lateral **verde** = administrador

**Swipe para a esquerda** deleta o usuário (com haptic `Heavy`). Não é possível deletar a si mesmo — o app bloqueia com alert.

Botão **+** (FAB quadrado no canto inferior direito) abre modal para criar novo usuário:
- Campo usuário
- Campo senha
- Toggle USER / ADMIN

---

## Navegação

O app usa **Expo Router** com tabs, mas a tab bar padrão está **escondida** (`tabBarStyle: { display: 'none' }`). No lugar, existe um header customizado (`BrutoHeader`) que renderiza os links de navegação como texto — sem ícones, sem bordas arredondadas, só os labels em Bebas Neue com um quadradinho `4×4` embaixo do ativo.

A aba Admin só aparece no header se `isAdmin === true`.

---

## Autenticação

Sem JWT, sem OAuth, sem backend. É um Context React com `useState` e `AsyncStorage`.

```
login("admin", "1234")
  → busca no array de usuários em memória
  → se encontrar, seta currentUser
  → useEffect no login.tsx detecta isLoggedIn e redireciona para "/"
```

Na primeira carga, o `useEffect` do `AuthProvider` lê o AsyncStorage. Se não tiver nada salvo, usa o seed padrão (`admin / 1234`). Se tiver dados mas nenhum admin, reinjeta o seed pra garantir que sempre exista pelo menos um administrador.

**Persistência:** toda lista de usuários é salva no AsyncStorage a cada mutação.

**Sessão:** apenas em memória. Ao fechar o app e reabrir, volta para a tela de login.

---

## Catálogo

Mesmo padrão do auth: Context + AsyncStorage. Operações:

| Função | Comportamento |
|---|---|
| `addProduct(product)` | Ignora silenciosamente se GTIN já existe |
| `removeProduct(gtin)` | Remove por GTIN |
| `updateProduct(gtin, patch)` | Patch parcial: só `description` e `avg_price` |
| `hasProduct(gtin)` | Retorna boolean — usado pelo ScanPanel para mostrar "JÁ NO CATÁLOGO" |

---

## API Cosmos

[Cosmos by Bluesoft](https://cosmos.bluesoft.com.br) é uma base colaborativa de produtos brasileiros identificados por GTIN (EAN-13, EAN-8, UPC).

```
GET https://api.cosmos.bluesoft.com.br/gtins/{gtin}
X-Cosmos-Token: <seu_token>
```

Resposta relevante:

```json
{
  "description": "ACHOCOLATADO TODDY ORIGINAL 200ML",
  "gtin": 7891000100905,
  "thumbnail": "https://...",
  "avg_price": 4.89,
  "min_price": 3.50,
  "max_price": 6.20,
  "brand": { "name": "PEPSICO", "picture": "https://..." }
}
```

Erros são exibidos como `Alert.alert('ERRO', ...)` na tela de scanner.

---

## Design System

### Paleta

| Token | Hex | Uso |
|---|---|---|
| `background` | `#000000` | Fundo de todas as telas |
| `surface` | `#111111` | Cards, modais, painel |
| `accent` | `#D4FF00` | Destaque, bordas ativas, preços |
| `text` | `#FFFFFF` | Texto principal |
| `textMuted` | `#555555` | Labels secundários, GTINs |
| `border` | `#333333` | Bordas inativas |
| `danger` | `#FF2020` | Botão deletar, botão sair |

### Tipografia

| Token | Fonte | Uso |
|---|---|---|
| `fontDisplay` | Bebas Neue 400 | Títulos, labels de seção, números grandes |
| `fontBody` | Space Grotesk 500 | Textos corridos, inputs, placeholders |
| `fontBodyBold` | Space Grotesk 700 | Nomes de produtos, labels de dado |

Zero border-radius. Zero sombras. Tudo reto, tudo seco.

---

## Stack técnica

| Camada | Tecnologia |
|---|---|
| Framework | Expo SDK 54 + React Native 0.81.5 |
| Linguagem | TypeScript 5.9 |
| Navegação | Expo Router 6 (file-based, tabs) |
| Estado | React Context API |
| Persistência | AsyncStorage |
| Câmera / Scanner | expo-camera 17 |
| Animações | react-native-reanimated 4 |
| Gestos | react-native-gesture-handler 2 |
| Gráficos | react-native-svg 15 |
| Haptics | expo-haptics |
| Fontes | @expo-google-fonts/bebas-neue + space-grotesk |
| API externa | Cosmos Bluesoft (REST) |

---

## Scripts disponíveis

```bash
npm start          # inicia servidor Expo (escolha plataforma no terminal)
npm run android    # abre direto no Android
npm run ios        # abre direto no iOS
npm run web        # abre no navegador (scanner não funciona)
npm run lint       # ESLint
```
