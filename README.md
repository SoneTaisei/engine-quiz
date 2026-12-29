# MyDreamGame エンジンクイズ（仕組み理解＆面接対策アプリ）

`MyDreamGame` の実際の C++ ソースコード（`Engine/` および `Project/`）をベースに、**「自分のエンジンを仕組みから理解し、企業の技術面接で自信を持って説明できるようになる」**ための静的Webクイズアプリです。

## 使い方（ローカル／Web どちらでも動作）

* **ローカルで使う場合**: `index.html` をダブルクリックしてブラウザで開きます（サーバー不要、`file://` のまま動作）。
* **Web上に公開して使う場合**: ビルド不要の純粋な静的サイト（HTML / CSS / JS）なので、このフォルダ一式をそのまま **GitHub Pages / Cloudflare Pages / Netlify / Vercel** 等にアップロードするだけでスマホや別PCからもアクセスできます。
  * ※ 学習履歴（XP・正答率・ブックマーク）は端末のブラウザごとの `localStorage` に保存されるため、別端末へ移すときは「学習統計・データ」タブの JSON エクスポート/インポートをご利用ください。

## 収録 Unit（最新エンジン準拠・厳選64問）

* **Unit 1**: 全体像と1フレームの流れ（起動・シーン・`FadeController` + `UnscaledDeltaTime`・`USE_IMGUI`）
* **Unit 2**: オブジェクトとコンポーネント設計（`GameObject`・`isDirty_`・遅延描画キュー・スキニング）
* **Unit 3**: DirectX 12 描画と高速化の工夫（`ConstantBufferPool`・`.modelbin`・`.dds`専用化・`.dxil`キャッシュ・`SrvManager`）
* **Unit 4**: 当たり判定・物理・入力の設計（空間クエリ・軸分離・角かすり救済・`InputState` 抽象化）
* **Unit 5**: パーティクル・エフェクト・サウンド（インスタンシング・`swap-and-pop`・Strategy・`FadePresetManager`・XAudio2）
* **Unit 6**: 自作エディタ・リプレイ・AI自動テスト（Commandパターン・`BlockClassGenerator`・`BlockFactory`データドリブン・`PhysicsAStar`・GA）

## 学習の流れ

1. 各 Unit カードの **「📖 1分図解」** で全体像と面接のポイントを確認してから **「▶ クイズ」** を開始。
2. 難しい問題は **「💡 コードヒントを見る（Hキー）」** で実際の C++ 抜粋を読んで推理。
3. 回答後は **💡ひとこと要約 / ⚙️仕組みと理由 / 🎤面接での答え方例 / 📁参照ファイル** で定着させます。

▶ **公開サイトはこちら**: https://sonetaisei.github.io/engine-quiz/
