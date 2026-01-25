// app/ui-check/page.tsx
"use client";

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
            <TextInput label="メールアドレス" placeholder="example@mail.com" />
          </Card>

          <Card>
            <SelectInput
              label="待機時間"
              options={[
                { label: "12時間", value: "12h" },
                { label: "24時間", value: "24h" },
                { label: "1週間", value: "7d" },
              ]}
            />
          </Card>

          <div className="space-y-2">
            <PrimaryButton>決定</PrimaryButton>
            <OutlineButton>キャンセル</OutlineButton>
          </div>
        </div>

        {/* 常に最下部 */}
        <BottomTab>
          <BottomTabItem icon={<span>🏠</span>} label="Home" active />
          <BottomTabItem icon={<span>❤️</span>} label="Keep" />
          <BottomTabItem icon={<span>⚙️</span>} label="Setting" />
        </BottomTab>
      </div>
    </AppFrame>
  );
}
