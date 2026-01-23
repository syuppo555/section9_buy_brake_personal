# API Specification

## 認証

- Firebase Authentication
- Authorization: Bearer <ID Token>

## Endpoints

### GET /health

起動確認用

Response:  
{  
"status": "ok"  
}

### GET /products

楽天API経由の商品検索

Query:

- keyword: string

### POST /keeps

商品をキープする

Body:  
{  
"product_id": string,  
"product_name": string,  
"price": number  
}
