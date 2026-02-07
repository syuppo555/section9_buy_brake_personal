# backend/app/external/rakuten.py
# 楽天APIに問い合わせて、結果(JSON)を返すだけの層

from __future__ import annotations

import json
import os
import urllib.parse
import urllib.request
from typing import Any, Dict


RAKUTEN_ICHIBA_ITEM_SEARCH_URL = "https://app.rakuten.co.jp/services/api/IchibaItem/Search/20220601"


class RakutenApiError(Exception):
    # 楽天APIの失敗を表す例外（上の層でHTTPエラーに変換する）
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
    except Exception as e:
        # 失敗理由は上の層で見やすくする
        raise RakutenApiError(f"Rakuten API request failed: {e}") from e
