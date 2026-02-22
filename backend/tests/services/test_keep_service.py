# backend/tests/services/test_keep_service.py
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional
from uuid import uuid4

import pytest

from app.core.exceptions import KeepValidationError
from app.services.keep import KeepService

# -----------------------------
# Test Double (Fake Models/Repos)
# -----------------------------

@dataclass
class FakeKeep:
    id: str
    user_id: str
    source: str
    external_product_id: str
    status: str
    keep_started_at: datetime
    keep_until: datetime
    product_name: str
    price_yen: int
    product_url: str
    image_url: Optional[str]
    reason: str
    deleted_at: Optional[datetime] = None
    redirected_at: Optional[datetime] = None


class FakeKeepRepo:
    """
    KeepService が呼ぶメソッドだけ実装する Fake Repo
    """
    def __init__(self) -> None:
        self._keeps: Dict[str, FakeKeep] = {}

    def create(self, **kwargs) -> FakeKeep:
        keep_id = str(uuid4())
        keep = FakeKeep(id=keep_id, **kwargs)
        self._keeps[keep_id] = keep
        return keep
    
    def get_by_id_and_user(self, *, keep_id: str, user_id: str) -> Optional[FakeKeep]:
        keep = self._keeps.get(keep_id)
        if keep is None:
            return None
        if keep.user_id != user_id:
            return None
        return keep

    def list_by_user(self, *, user_id: str):
        return [k for k in self._keeps.values() if k.user_id == user_id]

    def mark_deleted(self, *, keep_id: str, user_id: str, deleted_at: datetime) -> int:
        keep = self.get_by_id_and_user(keep_id=keep_id, user_id=user_id)
        if keep is None:
            return 0
        keep.status = "deleted"
        keep.deleted_at = deleted_at
        return 1
    
    def update_status(self, *, keep_id: str, status: str) -> None:
        keep = self._keeps.get(keep_id)
        if keep is None:
            raise AssertionError("keep not found in fake repo")
        keep.status = status

    def mark_redirected(self, *, keep_id: str, user_id: str, redirected_at: datetime) -> int:
        keep = self.get_by_id_and_user(keep_id=keep_id, user_id=user_id)
        if keep is None:
            return 0
        keep.status = "redirected"
        keep.redirected_at = redirected_at
        return 1


class FakeKeepEventRepo:
    def __init__(self) -> None:
        self.events: list[dict] = []

    def create(self, **kwargs) -> None:
        self.events.append(kwargs)

# -----------------------------
# Fixtures
# -----------------------------

@pytest.fixture()
def repos():
    return FakeKeepRepo(), FakeKeepEventRepo()


@pytest.fixture()
def service(repos):
    keep_repo, keep_event_repo = repos
    return KeepService(keep_repo, keep_event_repo)


def _base_create_payload() -> dict[str, Any]:
    return dict(
        user_id="user-1",
        source="rakuten",
        external_product_id="item-123",
        product_name="テスト商品",
        price_yen=1000,
        product_url="https://example.com/item",
        image_url=None,
        reason="欲しいから",
        keep_duration_hours=24,
    )


def _freeze_utc_now(monkeypatch: pytest.MonkeyPatch, frozen: datetime) -> None:
    """
    datetime.now(timezone.utc) を固定する（サービス内が datetime.now(timezone.utc) なのでこの方式が効く）
    KeepService モジュール内の datetime を差し替える。
    """
    import app.services.keep as keep_module

    class _FrozenDateTime(datetime):
        @classmethod
        def now(cls, tz=None):
            # tz が None でも timezone.utc でも、常に frozen を返す
            if tz is None:
                return frozen.replace(tzinfo=None)
            return frozen.astimezone(tz)

    monkeypatch.setattr(keep_module, "datetime", _FrozenDateTime)


# -----------------------------
# Tests (MVP minimum)
# -----------------------------

def test_create_keep_requires_reason(service: KeepService):
    payload = _base_create_payload()
    payload["reason"] = "   "  # 空白のみ

    with pytest.raises(KeepValidationError) as e:
        service.create_keep(**payload)

    assert "reason" in str(e.value)


def test_invalid_keep_duration_rejected(service: KeepService):
    payload = _base_create_payload()
    payload["keep_duration_hours"] = 25

    with pytest.raises(KeepValidationError) as e:
        service.create_keep(**payload)

    assert "invalid_keep_duration" in str(e.value)


def test_invalid_price_rejected(service: KeepService):
    payload = _base_create_payload()
    payload["price_yen"] = 0

    with pytest.raises(KeepValidationError) as e:
        service.create_keep(**payload)

    assert "invalid_price" in str(e.value)


def test_purchase_intent_before_expiry_locked(service: KeepService, monkeypatch: pytest.MonkeyPatch):
    frozen = datetime(2026, 2, 22, 12, 0, 0, tzinfo=timezone.utc)
    _freeze_utc_now(monkeypatch, frozen)

    keep = service.create_keep(**_base_create_payload())

    # 期限前に purchase_intent するとロック
    with pytest.raises(KeepValidationError) as e:
        service.request_purchase_intent(keep_id=keep.id, user_id="user-1")

    # KeepValidationError の設計次第で message 文字列は変わるので、最低限 keep_locked を確認
    assert "keep_locked" in str(e.value)


def test_deleted_cannot_be_purchase_intent(service: KeepService, monkeypatch: pytest.MonkeyPatch):
    frozen = datetime(2026, 2, 22, 12, 0, 0, tzinfo=timezone.utc)
    _freeze_utc_now(monkeypatch, frozen)

    keep = service.create_keep(**_base_create_payload())

    # 期限を過去にする（FakeRepo なので直接書き換えでOK）
    keep.keep_until = frozen - timedelta(hours=1)

    # purchase_intent OK
    keep = service.request_purchase_intent(keep_id=keep.id, user_id="user-1")
    assert keep.status == "purchase_intent"

    # purchase_intent → deleted OK（仕様）
    deleted_id = service.delete_keep(keep_id=keep.id, user_id="user-1")
    assert deleted_id == keep.id

    # deleted → purchase_intent は NG
    with pytest.raises(KeepValidationError) as e:
        service.request_purchase_intent(keep_id=keep.id, user_id="user-1")

    assert "invalid_status_transition" in str(e.value)


def test_redirected_is_terminal_state(service: KeepService, monkeypatch: pytest.MonkeyPatch):
    frozen = datetime(2026, 2, 22, 12, 0, 0, tzinfo=timezone.utc)
    _freeze_utc_now(monkeypatch, frozen)

    keep = service.create_keep(**_base_create_payload())
    keep.keep_until = frozen - timedelta(hours=1)

    # purchase_intent -> redirected
    keep = service.request_purchase_intent(keep_id=keep.id, user_id="user-1")
    keep = service.mark_redirected(keep_id=keep.id, user_id="user-1")
    assert keep.status == "redirected"

    # redirected は delete 不可
    with pytest.raises(KeepValidationError) as e:
        service.delete_keep(keep_id=keep.id, user_id="user-1")
    assert "invalid_status_transition" in str(e.value)

    # redirected → purchase_intent も不可
    with pytest.raises(KeepValidationError) as e2:
        service.request_purchase_intent(keep_id=keep.id, user_id="user-1")
    assert "invalid_status_transition" in str(e2.value)


def test_create_keep_writes_created_event(service: KeepService, repos):
    keep_repo, event_repo = repos
    keep = service.create_keep(**_base_create_payload())

    assert keep.id is not None
    assert len(event_repo.events) == 1
    evt = event_repo.events[0]
    assert evt["event_type"] == "created"
    assert evt["keep_id"] == keep.id
    assert evt["user_id"] == "user-1"