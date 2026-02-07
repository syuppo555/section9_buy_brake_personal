"use client";

import { useState } from "react";

import AppFrame from "@/components/ui/AppFrame";
import BottomTab from "@/components/ui/BottomTab";
import Card from "@/components/ui/Card";
import OutlineButton from "@/components/ui/OutlineButton";
import PageHeader from "@/components/ui/PageHeader";
import PrimaryButton from "@/components/ui/PrimaryButton";
import SelectInput from "@/components/ui/SelectInput";
import TextInput from "@/components/ui/TextInput";

export default function UiCheckPage() {
  // TextInput 用 state
  const [email, setEmail] = useState("");
  const [waitTime, setWaitTime] = useState("12h");

  return (
    <AppFrame>
      {/* 上部ヘッダー */}
      <PageHeader title="UI Check（本番UI確認）" />

      {/* メインコンテンツ：スクロール確認 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <Card>
          <p className="text-sm">
            このページは「本番UIが崩れていないか」を確認するためのページです。
          </p>
        </Card>

        <Card>
          <TextInput
            label="メールアドレス"
            placeholder="example@mail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Card>

        <Card>
          <SelectInput
            label="待機時間"
            value={waitTime}
            onChange={(e) => setWaitTime(e.target.value)}
            options={[
              { label: "12時間", value: "12h" },
              { label: "24時間", value: "24h" },
              { label: "1週間", value: "7d" },
            ]}
          />
        </Card>

        <div className="space-y-2">
          <PrimaryButton
            onClick={() => {
              alert(`email=${email}, waitTime=${waitTime}`);
            }}
          >
            決定
          </PrimaryButton>

          <OutlineButton
            onClick={() => {
              setEmail("");
              setWaitTime("12h");
            }}
          >
            キャンセル
          </OutlineButton>
        </div>
      </div>

      {/* 下部ナビ（本番と同一） */}
      <BottomTab />
    </AppFrame>
  );
}
