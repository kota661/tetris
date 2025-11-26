# Tetris Service

Node.js/Express ベースのテトリスアプリです。12factor の原則に合わせて構成されており、スコアは MongoDB もしくはローカル JSON ファイルへ保存されます。

## 構成

- `src/server.js` : Express サーバと API ルーティング
- `src/storage` : MongoDB / ファイル切り替え可能なスコア永続化層
- `public/` : テトリスのフロントエンド
- `Dockerfile` : アプリ用の Node ランタイム
- `docker-compose.yml` : アプリ + MongoDB での起動

## セットアップ

1. `.env` を作成して必要な環境変数を定義する  
2. `docker compose up --build`
- `MONGODB_URI` が設定されていれば MongoDB を利用
- 未設定の場合は `FILE_DB_PATH` で指定した JSON ファイルに保存

## m1 mac > intel
```
podman build --platform linux/amd64 -t docker.io/kota661/tetris:v1 .
podman push docker.io/kota661/tetris:v1
```

## 主要な環境変数

- `APP_NAME` : ログ表示名
- `PORT` / `HOST`
- `MONGODB_URI`, `MONGODB_DB`, `MONGODB_COLLECTION`
- `FILE_DB_PATH`
- `LOG_LEVEL`

## API

- `GET /api/scores?limit=20` : ランキング取得
- `POST /api/scores` : `{ player: string, score: number }`

## ライセンス

MIT
