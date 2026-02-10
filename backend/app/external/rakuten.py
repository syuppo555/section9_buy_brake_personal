# backend/app/external/rakuten.py
# 楽天APIに問い合わせて、結果(JSON)を返すだけの層

from __future__ import annotations

import json
import os
import socket
import urllib.parse
import urllib.request
from typing import Any, Dict
# ✅ 追加：HTTPError / URLError を分けて捕まえるため
from urllib.error import HTTPError, URLError


RAKUTEN_ICHIBA_ITEM_SEARCH_URL = "https://app.rakuten.co.jp/services/api/IchibaItem/Search/20220601"


class RakutenApiError(Exception):
    # 楽天API共通エラー（上の層でHTTPエラーに変換する）
    pass


class RakutenNotFoundError(RakutenApiError):
    # 楽天APIで商品が見つからない場合（専用例外）
    pass


def search_ichiba_items(keyword: str, page: int, hits: int) -> Dict[str, Any]:
    """
    楽天 IchibaItem Search API を叩く

    - keyword: 検索キーワード
    - page: 楽天の page（1始まり）
    - hits: 1ページあたり件数（= pageSize に相当）
    """
    app_id = os.getenv("RAKUTEN_APPLICATION_ID")
    if not app_id:
        # .env を読み込めていない時にここで気づけるようにする
        raise RakutenApiError("RAKUTEN_APPLICATION_ID is not set")

    params = {
        "applicationId": app_id,
        "keyword": keyword,
        "page": str(page),
        "hits": str(hits),
        "format": "json",
    }

    url = f"{RAKUTEN_ICHIBA_ITEM_SEARCH_URL}?{urllib.parse.urlencode(params)}"

    try:
        with urllib.request.urlopen(url, timeout=10) as resp:
            body = resp.read().decode("utf-8")
            return json.loads(body)

    except HTTPError as e:
        # ✅ 1) HTTPステータスが取れる（429/403/5xx を区別できる）
        # e.read() で楽天のエラーボディが取れることがある（取れない場合もある）
        try:
            error_body = e.read().decode("utf-8")
        except Exception:
            error_body = ""

        # チームがハマりやすいので、status を必ず文字列に出す
        # 例：429 Too Many Requests / 403 Forbidden / 503 Service Unavailable
        msg = f"Rakuten API HTTPError: status={e.code} reason={e.reason}"
        if error_body:
            # 長すぎるとログが読みにくいので軽く抑える（必要なら調整OK）
            msg += f" body={error_body[:300]}"
        raise RakutenApiError(msg) from e

    except (URLError, json.JSONDecodeError, TimeoutError) as e:
        # ✅ 2) それ以外（ネットワーク・JSONなど）はまとめてOK
        # URLError: DNS / 接続失敗 / timeout など（環境差でここに来ることが多い）
        # JSONDecodeError: 楽天がJSON以外を返した、途中で壊れた、など
        raise RakutenApiError(f"Rakuten API non-HTTP error: {type(e).__name__}: {e}") from e

    except Exception as e:
        # 念のため最後の砦（想定外）
        raise RakutenApiError(f"Rakuten API unexpected error: {type(e).__name__}: {e}") from e


def search_ichiba_items_by_item_code(item_code: str) -> Dict[str, Any]:
    """
    楽天 IchibaItem Search API を itemCode で1件取得する（MVP用）
    - external_product_id（例: suzuyaebisudo:10000320）をそのまま itemCode に渡す想定
    """
    app_id = os.getenv("RAKUTEN_APPLICATION_ID")
    if not app_id:
        raise RakutenApiError("RAKUTEN_APPLICATION_ID is not set")

    params = {
        "applicationId": app_id,
        "itemCode": item_code,  # ✅ ここがポイント：商品コードで絞り込む
        "page": "1",
        "hits": "1",
        "format": "json",
    }

    url = f"{RAKUTEN_ICHIBA_ITEM_SEARCH_URL}?{urllib.parse.urlencode(params)}"

    try:
        with urllib.request.urlopen(url, timeout=10) as resp:
            body = resp.read().decode("utf-8")
            return json.loads(body)

    except HTTPError as e:
        try:
            error_body = e.read().decode("utf-8")
        except Exception:
            error_body = ""
        msg = f"Rakuten API HTTPError: status={e.code} reason={e.reason}"
        if error_body:
            msg += f" body={error_body[:300]}"
        raise RakutenApiError(msg) from e

    except (URLError, socket.timeout, json.JSONDecodeError, TimeoutError) as e:
        raise RakutenApiError(f"Rakuten API non-HTTP error: {type(e).__name__}: {e}") from e

    except Exception as e:
        raise RakutenApiError(f"Rakuten API unexpected error: {type(e).__name__}: {e}") from e
