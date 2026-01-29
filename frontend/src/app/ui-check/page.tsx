// app/ui-check/page.tsx
"use client";

import { useState } from "react";

import AppFrame from "@/components/ui/AppFrame";
import BottomTab from "@/components/ui/BottomTab";
import BottomTabItem from "@/components/ui/BottomTabItem";
import Card from "@/components/ui/Card";
import OutlineButton from "@/components/ui/OutlineButton";
import PageHeader from "@/components/ui/PageHeader";
import PrimaryButton from "@/components/ui/PrimaryButton";
import SelectInput from "@/components/ui/SelectInput";
import TextInput from "@/components/ui/TextInput";

export default function UiCheckPage() {
  // TextInput 用 state
  const [email, setEmail] = useState("");

  // SelectInput 用 state
  const [waitTime, setWaitTime] = useState("12h");

  // BottomTab 用 state（UI確認用）
  const [activeTab, setActiveTab] = useState<"home" | "keep" | "setting">("home");
  return (
    <AppFrame>
      {/* 全体を縦Flexにする */}
      <div className="flex h-full flex-col">
        <PageHeader title="UI Check" />

        {/* メインコンテンツ：余った高さを全部使う */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <Card>
            <p className="text-sm">これは Card コンポーネントです</p>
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

        {/* 常に最下部 */}
        <BottomTab>
          <BottomTabItem
            icon={<span>🏠</span>}
            label="Home"
            active={activeTab === "home"}
            onClick={() => setActiveTab("home")}
          />
          <BottomTabItem
            icon={<span>❤️</span>}
            label="Keep"
            active={activeTab === "keep"}
            onClick={() => setActiveTab("keep")}
          />
          <BottomTabItem
            icon={<span>⚙️</span>}
            label="Setting"
            active={activeTab === "setting"}
            onClick={() => setActiveTab("setting")}
          />
        </BottomTab>
      </div>
    </AppFrame>
  );
}
