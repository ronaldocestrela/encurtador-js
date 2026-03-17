# Encurtador de Link API

API simples para receber uma URL e retornar um link encurtado.

## Requisitos

- Node.js 18+

## Como rodar

```bash
npm install
npm run dev
```

A API sobe em `http://localhost:3000`.

## Endpoint para encurtar

`POST /api/shorten`

### Body

```json
{
  "url": "https://www.exemplo.com/pagina"
}
```

### Resposta

```json
{
  "code": "a1b2c3",
  "originalUrl": "https://www.exemplo.com/pagina",
  "shortUrl": "http://localhost:3000/a1b2c3",
  "clicks": 0,
  "createdAt": "2026-03-17T12:34:56.000Z"
}
```

## Redirecionamento

Acesse o `shortUrl` retornado, por exemplo:

`GET /a1b2c3`

Se existir, a API redireciona para a URL original.
Cada redirecionamento incrementa o contador de cliques no banco.

## Estatísticas do link

`GET /api/links/:code`

Resposta:

```json
{
  "code": "a1b2c3",
  "originalUrl": "https://www.exemplo.com/pagina",
  "clicks": 3,
  "createdAt": "2026-03-17T12:34:56.000Z",
  "lastClickedAt": "2026-03-17T13:00:00.000Z"
}
```

## Health check

`GET /health`

Retorna:

```json
{
  "status": "ok",
  "database": "connected"
}
```

## Variáveis opcionais

- `PORT`: porta do servidor (padrão: 3000)
- `BASE_URL`: domínio base para montar o link encurtado (ex: `https://sua-api.com`)
- `MONGODB_URI`: string de conexão do MongoDB (padrão: `mongodb://localhost:27017`)
- `MONGODB_DB`: nome do banco (padrão: `encurtador`)

## Produção com Docker

Build da imagem:

```bash
docker build -t encurtador:prod .
```

Executar container:

```bash
docker run -d --name encurtador -p 3000:3000 -e BASE_URL=http://localhost:3000 -e MONGODB_URI=mongodb://host.docker.internal:27017 -e MONGODB_DB=encurtador encurtador:prod
```

## Produção com Docker Compose

Subir em background:

```bash
docker compose up -d --build
```

Parar serviços:

```bash
docker compose down
```

O volume `mongo_data` persiste os dados do MongoDB em `/data/db`.
