#backend/app/repositories/user_repository.py
from __future__ import annotations

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.user import User


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    # ------------------------------
    # ① Firebase UID でユーザー取得
    # ------------------------------
    def get_by_firebase_uid(self, firebase_uid: str) -> User | None:
        return (
            self.db.query(User)
            .filter(User.firebase_uid == firebase_uid)
            .first()
        )
    
    # ------------------------------
    # ② Firebaseログイン時の upsert
    # ------------------------------
    def upsert_from_firebase(
        self,
        firebase_uid: str,
        email: str | None
    ) -> User:
        """
        Firebase UID をキーにユーザー取得。
        存在しなければ作成（初回ログイン）。

        - 競合対策あり
        - flushまで実行（commitはしない）
        """

        user =  self.get_by_firebase_uid(firebase_uid)

        if user is None:
            user = User(
                firebase_uid=firebase_uid,
                email=email,
                plan_status="free",
            )
            self.db.add(user)

            try:
                self.db.flush()  # INSERT をここで確定（commit ではない）
                return user
            except IntegrityError:
                # 競合が起きた場合はロールバックして再取得
                self.db.rollback()
                user = self.get_by_firebase_uid(firebase_uid)
                if user is None:
                    raise  # ここで None は異常なのでそのまま上げる

        # emailが変更されていれば更新
        if email and user.email != email:
            user.email = email

        self.db.flush()
        return user

    # ------------------------------
    # ③ キープ時間更新
    # ------------------------------
    def update_keep_duration(
        self,
        user: User, keep_duration_hours: int
    ) -> User:
        user.keep_duration_hours = keep_duration_hours
        self.db.flush()
        return user

    # ------------------------------
    # ④ assessment結果反映
    # ------------------------------
    def apply_assessment_result(
        self,
        user: User,
        level: int,  # ← int にする
        recommended_keep_duration_hours: int,
        keep_duration_hours_if_empty: int,
    ) -> User:
        """
        assessment結果を users テーブルへ反映。

        - addiction_level 更新
        - recommended_keep_duration_hours 更新
        - 初回のみ keep_duration_hours 自動セット
        """
        user.addiction_level = level
        user.recommended_keep_duration_hours = recommended_keep_duration_hours
        
        # 初回のみ keep_duration を自動セット
        if user.keep_duration_hours is None:
            user.keep_duration_hours = keep_duration_hours_if_empty
        
        self.db.flush()
        return user
