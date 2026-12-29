window.ENGINE_QUIZ_DATA = {
  categories: [
    {
      id: "unit1_arch",
      unitNumber: 1,
      name: "Unit 1: 全体像と1フレームの流れ",
      icon: "🗺️",
      description: "アプリ起動・シーン切替・1フレームの更新と描画の順番・リリース分離",
      guide: {
        summary: "まずは「このエンジンがどう起動し、1フレームで何をしているか」の地図を頭に入れよう。ここが言えるだけで面接での説明力が一気に上がります。",
        flowTitle: "1フレームの主な流れ（WindowsApplication）",
        flowSteps: [
          { title: "1. 入力・時間更新", detail: "TimeManager (1/60s固定) と Keyboard/Gamepad を更新" },
          { title: "2. シーン更新", detail: "SceneManager が現在シーンを更新（停止中は UpdateEditor のみ）" },
          { title: "3. 3Dオフスクリーン描画", detail: "直接画面に出さず、まず RenderTexture に3D・背景・パーティクルを描画" },
          { title: "4. ポストエフェクト", detail: "RenderTexture にグレースケールやアウトライン等を掛ける" },
          { title: "5. 最前面2D & フェード出力", detail: "ポストエフェクト後に UI/Sprite と FadeController を描き、最後に Swapchain へ転送" }
        ],
        interviewTips: [
          "「プラットフォーム層(Window)・シーン層・オブジェクト/コンポーネント層・描画層(DirectXCommon/Renderer)に責務を分離しています」と答えると綺麗です。",
          "「UIにポストエフェクトが掛からないよう、3Dオフスクリーン描画 → ポストエフェクト → 2D描画の順にパイプラインを分けています」は実務感が出る強いアピールになります。"
        ]
      }
    },
    {
      id: "unit2_ecs",
      unitNumber: 2,
      name: "Unit 2: オブジェクトとコンポーネント設計",
      icon: "🧩",
      description: "GameObject + Component の仕組み、ダーティフラグ、スキニング、遅延描画",
      guide: {
        summary: "「キャラクターやブロックをどうやって組み立てているか」を学びます。継承だけでなく部品（コンポーネント）を組み合わせる設計理由を言えるようにしよう。",
        flowTitle: "GameObject と各コンポーネントの役割",
        flowSteps: [
          { title: "GameObject（器）", detail: "位置や描画を直接書かず、Component の配列と型マップを持つ" },
          { title: "TransformComponent", detail: "位置・回転・拡大率。値が変わった時だけ isDirty_ で行列を再計算" },
          { title: "Mesh / PrimitiveRenderer", detail: "Draw() で即描かず Renderer の描画リストに登録してまとめて描く" },
          { title: "AnimatorComponent", detail: "ボーン階層(Skeleton)の補間や CrossFade による滑らかな切替を担当" },
          { title: "Object3D / PrimitiveObject", detail: "コンポーネント化前の直接描画用クラス（レベル配置やエフェクト等で併用）" }
        ],
        interviewTips: [
          "「継承の深さを避け、Transform・描画・当たり判定・アニメを IComponent として着脱可能にしています」と説明できます。",
          "「行列計算の isDirty_ フラグや、残像用数MBバッファの遅延確保（使う時だけ生成）など無駄な計算・メモリを防ぐ工夫をしています」と添えると高評価です。"
        ]
      }
    },
    {
      id: "unit3_dx12",
      unitNumber: 3,
      name: "Unit 3: DirectX 12 描画と高速化の工夫",
      icon: "🚀",
      description: "定数バッファプール、モデル/テクスチャキャッシュ、SRV管理、カメラカリング",
      guide: {
        summary: "DirectX 12 を使った工夫として面接で一番聞かれやすい「パフォーマンス最適化」と「リソース管理」の仕組みです。",
        flowTitle: "読み込み・描画を速くする3大キャッシュ機構",
        flowSteps: [
          { title: "ConstantBufferPool", detail: "1MBの大枠を確保し256B単位で切り出して使い回し、大量生成の重さを解消" },
          { title: "ModelBinaryIO (.modelbin)", detail: "重い Assimp パース結果を独自バイナリ保存し、2回目以降の起動を高速化" },
          { title: "TextureManager (DDS専用化)", detail: "実行時PNG読込を廃止し ResolveDdsPath で事前BC7圧縮済み .dds のみ直接ロード" },
          { title: "ShaderCompiler (.dxilキャッシュ)", detail: "メモリ＋ディスク(.dbg/.rel.dxil)キャッシュと .hlsli 更新検知でシェーダー起動を高速化" },
          { title: "SrvManager (最大65536)", detail: "GPU上のテクスチャやバッファの窓口(Descriptor)を空きリストで再利用管理" },
          { title: "CameraManager", detail: "描画用カメラとカリング判定用カメラを分け、デバッグ視点でも動作確認可能に" }
        ],
        interviewTips: [
          "「マップを読み込む度に数百個の定数バッファを CreateCommittedResource すると激重になるため、1MBページから256バイト単位でサブアロケートするプールを作りました」は最強の最適化エピソードです。",
          "「Assimp のロード時間を削減するためにタイムスタンプ比較付きの独自バイナリキャッシュ(.modelbin)を実装しました」も非常に具体的で説得力があります。"
        ]
      }
    },
    {
      id: "unit4_collision",
      unitNumber: 4,
      name: "Unit 4: 当たり判定・物理・入力の設計",
      icon: "💥",
      description: "空間クエリによる高速化、2D物理ソルバ、入力の抽象化とリプレイ両立",
      guide: {
        summary: "2Dアクションの手触りを支える当たり判定の安定化テクニックと、キーボード／ゲームパッドを統一して扱う入力設計を学びます。",
        flowTitle: "衝突判定と入力のスマートな流れ",
        flowSteps: [
          { title: "CollisionManager", detail: "全ペア総当たり(O(N^2))をせず、必要な範囲(AABB)＋レイヤーマスクで検索" },
          { title: "ColliderComponent", detail: "生成(Initialize)で自動登録・破棄(~)で自動解除し、登録漏れを防止" },
          { title: "PlayerCollisionSolver", detail: "Y軸(着地) → X軸(壁) の順に分離解決し、すり抜けや角引っかかりを防ぐ" },
          { title: "Keyboard / GamepadInput", detail: "キーボード(DirectInput)とパッド(XInput + DirectInput両対応)の差を吸収" },
          { title: "PlayerInput (抽象化)", detail: "デバイス生入力を「左右移動・ジャンプ・ダッシュ」というゲーム行動に変換" }
        ],
        interviewTips: [
          "「当たり判定を全組み合わせ総当たりにせず、プレイヤー周辺AABBとビットマスクで絞り込むクエリ方式にして計算量を抑えています」と答えられます。",
          "「Y軸とX軸を分けて解決することで、床に乗ったまま壁に接しても角に引っかからない安定な2D物理にしています」などゲーム体験への配慮も話せます。"
        ]
      }
    },
    {
      id: "unit5_effect",
      unitNumber: 5,
      name: "Unit 5: パーティクル・エフェクト・サウンド",
      icon: "✨",
      description: "CPU更新＋GPUインスタンシング、Strategyパターン、XAudio2管理",
      guide: {
        summary: "パーティクルや画面歪みエフェクト、音声再生の裏側を学びます。デザインパターン（Strategy）の活用例としても面接で話しやすい分野です。",
        flowTitle: "パーティクルと演出のアーキテクチャ",
        flowSteps: [
          { title: "GPUParticleSystem / Emitter", detail: "CPUで物理更新し、全粒子の行列を StructuredBuffer で一括GPU送信(Instancing)" },
          { title: "swap-and-pop 削除", detail: "寿命が切れた粒子を末尾と入れ替えて消すことで O(1) の高速削除を実現" },
          { title: "Strategy パターン", detail: "「発生形状(5種)」と「ビルボード回転(4種)」を別クラスに分離し差し替え可能に" },
          { title: "DashDistortionEffect", detail: "ダッシュ座標を画面UVに変換し、最大4波の画面歪み＋色収差シェーダーを駆動" },
          { title: "FadeController & Easing", detail: "5種のフェード＋19種イージングを UnscaledDeltaTime で駆動し死亡時スロー中も一定速度に" },
          { title: "AudioManager (XAudio2)", detail: "Media Foundation でMP3/WAV等を読み込み、エディタ停止中のミュート制御にも対応" }
        ],
        interviewTips: [
          "「パーティクルのビルボード方式とスポーン形状を Strategy パターンで分離したため、if文の肥大化を防ぎつつ新形状を追加しやすい設計にしました」と言えます。",
          "「寿命切れ粒子の削除に vector::erase ではなく末尾とのスワップ(swap-and-pop)を使い、配列の前詰めコピーをなくしました」はC++の実装力アピールになります。"
        ]
      }
    },
    {
      id: "unit6_editor",
      unitNumber: 6,
      name: "Unit 6: 自作エディタ・リプレイ・AI自動テスト",
      icon: "🛠️",
      description: "ImGuiツール群、Undo/Redo、コード自動生成、決定性リプレイ、A*/GA",
      guide: {
        summary: "他の学生との最大の差別化ポイント！レベルデザイン効率化やバグ再現のための自作エディタ・リプレイ・AI機能を自信を持って語れるようにしよう。",
        flowTitle: "開発効率と品質を上げるツール＆AI群",
        flowSteps: [
          { title: "EditorManager (#ifdef USE_IMGUI)", detail: "Docking対応統合エディタ(FadeEditor含む)。Releaseには含めず設定JSONだけ共有" },
          { title: "BlockFactory (データドリブン)", detail: "if/else の型分岐を削減し、MapObject2D 等からも Factory 一本で動的生成" },
          { title: "Undo / Redo (Command)", detail: "操作をオブジェクト化(ValueEdit / ActionCommand)し最大100手まで元に戻せる" },
          { title: "BlockClassGenerator", detail: "エディタUIから新ブロックの C++ ファイルと .vcxproj 登録まで自動生成" },
          { title: "決定性リプレイ (MML)", detail: "1/60s固定タイムステップ＋RLE圧縮で入力を記録し、任意地点から操作引き継ぎも可能" },
          { title: "PhysicsAStar & LevelEvolutionAI", detail: "別スレッドの物理A*によるクリア検証と、遺伝的アルゴリズムによる自動ギミック配置" }
        ],
        interviewTips: [
          "「デバッグ効率を上げるため、プレイ中に入力を記録して途中から人間が操作を引き継げる(Takeover)リプレイシステムを作りました」は強烈な強みになります。",
          "「タイムステップを 1/60 秒固定にしてリプレイの再現性を保ちつつ、別スレッドの物理A*やモンキーテストで自動クリア検証も行っています」と語れます。"
        ]
      }
    }
  ],
  questions: [
    // =========================================================================
    // Unit 1: 全体像と1フレームの流れ (10問)
    // =========================================================================
    {
      id: "u1-01",
      category: "unit1_arch",
      difficulty: "practical",
      type: "design",
      question: "面接官：「UIにブラーやアウトラインなどのポストエフェクトが掛からないよう、描画パスはどの順番で組んでいますか？」",
      code: null,
      hintFile: "Engine/Platform/WindowsApplication.cpp",
      codeHint: `dxCommon_->PreDraw();
sceneManager_->Draw(viewProjection_->GetMatrix());
// ... 3Dモデル・コライダー・パーティクル描画 ...
dxCommon_->ExecutePostEffect();
dxCommon_->PreDraw2D();
sceneManager_->Draw2D();
dxCommon_->PostDraw2D();
dxCommon_->PreDrawSwapchain();`,
      choices: [
        "RenderTextureに3D描画 → ポストエフェクト → 2D描画 → Swapchain転送",
        "RenderTextureに3D描画 → 2D描画 → ポストエフェクト → Swapchain転送",
        "Swapchainに3D描画 → ポストエフェクト → RenderTextureに2D描画",
        "RenderTextureに2D描画 → 3D描画 → Swapchain転送 → ポストエフェクト"
      ],
      answerIndex: 0,
      explanationSummary: "3Dをオフスクリーン描画してポストエフェクトを掛けた『あと』に、2D UIを上書きしてSwapchainへ出力しています。",
      explanationDetail: "もしポストエフェクトの前に `Draw2D()` を実行すると、UIの文字やスコアにまで画面全体のブラーや深度アウトラインが滲んでしまいます。`ExecutePostEffect()` 後に `PreDraw2D()`（深度バッファなし）でUIと `FadeController` を描くことで、常にクッキリした表示を保っています。",
      interviewAnswer: "「3DシーンをRenderTextureへオフスクリーン描画してポストエフェクトを適用したあと、深度バッファなしのPreDraw2DフェーズでUIを描画し、最後にSwapchainへ出力することでUIへのエフェクト干渉を防いでいます。」",
      refs: ["Engine/Platform/WindowsApplication.cpp", "Engine/Renderer/DirectXCommon/DirectXCommon.cpp"]
    },
    {
      id: "u1-02",
      category: "unit1_arch",
      difficulty: "basic",
      type: "design",
      question: "新しいシーン（例：リザルト画面）を追加するとき、具象クラス間の結合度を下げるためにこのエンジンで採用している役割分担はどれ？",
      code: null,
      hintFile: "Engine/Scene/SceneFactory.cpp",
      codeHint: `std::unique_ptr<IScene> SceneFactory::CreateScene(SceneType type) {
    switch (type) {
    case SceneType::kTitle: return std::make_unique<TitleScene>();
    case SceneType::kGame:  return std::make_unique<GameScene>();
    // ...
    }
}`,
      choices: [
        "各シーンは IScene を継承し、生成を SceneFactory、遷移管理を SceneManager に分担する",
        "各シーンは IState を継承し、生成を WindowsApplication、遷移管理を DirectXCommon に任せる",
        "各シーンは GameObject を継承し、生成を ModelCommon、描画を Renderer に一任する",
        "各シーンは SceneManager を継承し、生成を EditorManager、更新を TimeManager に任せる"
      ],
      answerIndex: 0,
      explanationSummary: "「共通窓口（`IScene`）」「生成工場（`SceneFactory`）」「遷移の司令塔（`SceneManager`）」の3つに責務を分けています。",
      explanationDetail: "`SceneManager` が `TitleScene` や `GameScene` の具体名を知らなくても `IScene` ポインタだけで更新・描画・遷移を制御できる設計です。生成だけ `SceneFactory` に集約することで、シーン名文字列や設定ファイルからの動的復元（エディタ起動時など）も簡単になります。",
      codeExample: `app->GetSceneManager()->ChangeScene(
    SceneFactory::CreateScene(SceneType::kGame)
);`,
      interviewAnswer: "「共通基底のIScene、生成担当のSceneFactory、遷移管理のSceneManagerに責務を分離し、遷移元シーンが遷移先の具体型を知らずに済む疎結合な構成にしています。」",
      refs: ["Engine/Scene/IScene.h", "Engine/Scene/SceneFactory.h", "Engine/Scene/SceneManager.h"]
    },
    {
      id: "u1-03",
      category: "unit1_arch",
      difficulty: "practical",
      type: "pitfall",
      question: "`SceneManager::ChangeScene()` は、初回シーン設定時と2回目以降のシーン切り替え時で内部の挙動を変えています。正しい挙動のペアはどれ？",
      code: null,
      hintFile: "Engine/Scene/SceneManager.cpp",
      codeHint: `if (!currentScene_) {
    currentScene_ = std::move(nextScene);
    // Common注入 → Initialize() → OnEnter() → Update()
} else {
    nextScene_ = std::move(nextScene);
}`,
      choices: [
        "初回は即座に初期化・初回Updateまで実行し、2回目以降は次フレームの区切りまで予約して遅延切替する",
        "初回は次フレームまで描画を待機して初期化し、2回目以降は呼び出し箇所で即座に旧シーンを破棄する",
        "初回・2回目ともに呼び出し直後に旧シーンを解放し、次フレームの先頭で新シーンの Initialize() を呼ぶ",
        "初回・2回目ともにスタックへ旧シーンを積み、フェード完了まで両方のシーンを並列で Update() する"
      ],
      answerIndex: 0,
      explanationSummary: "初回だけは1フレーム目から正しく描けるよう即適用し、2回目以降は `Update()` 実行中の自己破棄を防ぐため次フレームへ予約します。",
      explanationDetail: "現在実行中の `currentScene_->Update()` の内部から `ChangeScene()` を呼んだ瞬間に `currentScene_` を解放すると、その直後の処理がダングリング参照になります。予約制にして `ProcessSceneTransition()` で切り替えるのが安全な定石です。",
      interviewAnswer: "「初回起動時は即時初期化・初回Updateで描画準備を完了させ、プレイ中の遷移時はUpdate途中の自己破棄を防ぐため次フレームのProcessSceneTransitionで切り替える遅延遷移を採用しています。」",
      refs: ["Engine/Scene/SceneManager.cpp"]
    },
    {
      id: "u1-04",
      category: "unit1_arch",
      difficulty: "practical",
      type: "design",
      question: "`SceneManager::PushScene()` で一時シーン（エディタのプレビューなど）を積み、`PopScene()` で元のシーンへ復帰したときのライフサイクル挙動はどれ？",
      code: null,
      hintFile: "Engine/Scene/SceneManager.cpp",
      codeHint: `void SceneManager::PopScene() {
    if (sceneStack_.empty()) return;
    if (currentScene_) currentScene_->OnExit(this);
    // Common ClearAll() ...
    currentScene_ = std::move(sceneStack_.back());
    sceneStack_.pop_back();
    currentScene_->OnEnter(this);
    // LoadPlacedModels → Update(this)
}`,
      choices: [
        "退避時に OnExit() を呼び、復帰時は Initialize() を省いて OnEnter() から再開",
        "退避時に OnExit() を呼ばず保持し、復帰時は Initialize() からすべて再構築",
        "退避時に JSON へ保存して破棄し、復帰時は SceneFactory で新しく再生成",
        "退避時も復帰時もコールバックは呼ばず、スタックのポインタだけ入れ替える"
      ],
      answerIndex: 0,
      explanationSummary: "元のシーンの進行状態（プレイヤー位置やオブジェクト）を消さないため、`PopScene()` では `Initialize()` を呼ばずに `OnEnter()` から再開します。",
      explanationDetail: "一方で、シーン切り替え前に `spriteCommon_` などの共通登録リストは一度 `ClearAll()` でクリアされるため、プレビューから戻った後の `OnEnter()` や `Draw()` との整合性を保ちながら編集状態のまま復帰できます。",
      interviewAnswer: "「PushSceneで現在シーンをスタックに退避しつつ共通レンダラ参照をクリアし、PopSceneで戻る際はInitializeを再実行せずOnEnterから復帰させることで、元のシーン状態を維持した一時画面遷移を実現しています。」",
      refs: ["Engine/Scene/SceneManager.cpp", "Engine/Editor/EditorManager/EditorManager.cpp"]
    },
    {
      id: "u1-05",
      category: "unit1_arch",
      difficulty: "basic",
      type: "design",
      question: "`SceneManager` が `std::unordered_map<std::string, std::any> blackboard_`（`SetData` / `GetData`）を備えている設計上の主な狙いは？",
      code: null,
      hintFile: "Engine/Scene/SceneManager.h",
      codeHint: `template<typename T>
void SetData(const std::string& key, const T& value) {
    blackboard_[key] = value;
}
template<typename T>
T GetData(const std::string& key) const;`,
      choices: [
        "ステージパスやスコア等の任意型データをシーン同士が互いのヘッダを include せずに受け渡せるようにする",
        "毎フレーム全コンポーネントの座標を文字列化して JSON 保存し、次回起動時の自動復帰に使う",
        "GPU の定数バッファに送るライトやカメラ行列を、C++ 側の汎用マップとしてキャッシュしておく",
        "SceneFactory がシーン名からクラスを生成する際の動的リフレクション用テーブルとして使う"
      ],
      answerIndex: 0,
      explanationSummary: "「選択されたステージ名」などを渡すためだけに `StageSelectScene` と `GameScene` を密結合させない共有領域です。",
      explanationDetail: "`std::any` を使うことで `std::string` でも `int` でも同じ仕組みでやり取りできます。なお `GetData<T>(key)` はキー未登録時にデフォルト値 `T{}` を返すため安全に取り扱えます。",
      codeExample: `// GameScene::OnEnter
if (sceneManager->HasData("SelectedStagePath")) {
    auto path = sceneManager->GetData<std::string>("SelectedStagePath");
}`,
      interviewAnswer: "「シーン間の引数受け渡しに std::any ベースのブラックボードを持たせることで、タイトル・ステージ選択・ゲームシーンが互いに具体型へ依存せずデータ共有できるようにしています。」",
      refs: ["Engine/Scene/SceneManager.h", "Project/Scenes/GameScene.cpp"]
    },
    {
      id: "u1-06",
      category: "unit1_arch",
      difficulty: "practical",
      type: "design",
      question: "`GameScene` の進行状態（開始準備・プレイ中・ポーズ・クリア）を `StateMachine<GameScene>` で管理した際、`IGameSceneState` 側が持つ重要な責務はどれ？",
      code: null,
      hintFile: "Project/Scenes/GameSceneStates.h",
      codeHint: `class IGameSceneState : public IState<GameScene> {
public:
    virtual void Draw2D(GameScene* owner) {}
    virtual bool IsPaused() const { return false; }
    virtual bool CanControl(GameScene* owner) const { return true; }
    virtual bool IsClear() const { return false; }
};`,
      choices: [
        "状態ごとの更新・2D描画に加え、ポーズ停止や操作可否・クリア判定も返す",
        "状態ごとの 3D モデル読み込みと DirectX パイプライン生成を担当する",
        "現在の状態に応じて SceneManager のブラックボードを毎フレーム初期化する",
        "Enter と Exit のみ提供し、Update や描画判定は GameScene 側で行う"
      ],
      answerIndex: 0,
      explanationSummary: "各ステートが「更新とUI描画」だけでなく「今ポーズ中か・操作できるか」というルールも自分で答える設計です。",
      explanationDetail: "`GameScene::Update()` は `GetCurrentState()->IsPaused()` や `CanControl(this)` を問い合わせるだけで済むため、複雑なフラグの組み合わせによるバグを防げます。遷移時は `Exit()` → 差し替え → `Enter()` が即座に呼ばれます。",
      interviewAnswer: "「State パターンを拡張した IGameSceneState に IsPaused や CanControl などの問い合わせを持たせ、シーン本体から状態ごとの条件分岐を排除して保守性を高めています。」",
      refs: ["Project/Scenes/GameSceneStates.h", "Project/Scenes/GameScene.cpp", "Engine/State/StateMachine.h"]
    },
    {
      id: "u1-07",
      category: "unit1_arch",
      difficulty: "practical",
      type: "pitfall",
      question: "`Project/Core/main.cpp` で `D3DResourceLeakChecker leakChecker;` を `WindowsApplication` の内側スコープの**外**に配置している理由は？",
      code: null,
      hintFile: "Project/Core/main.cpp",
      codeHint: `D3DResourceLeakChecker leakChecker;
{
    auto app = std::make_unique<WindowsApplication>();
    app->Initialize();
    app->Run();
    app->Finalize();
}`,
      choices: [
        "app 内の全 ComPtr が破棄されたあとに ~D3DResourceLeakChecker() が実行され、偽陽性を防げるため",
        "D3DResourceLeakChecker のコンストラクタが DXGI デバッグ用デバイスを先に生成する必要があるため",
        "WindowsApplication の Finalize() が別スレッドで走るため、外側で完了待ちをする必要があるため",
        "WinMain の戻り値として残存リソース数を返す仕組み上、最上位スコープに置く規則があるため"
      ],
      answerIndex: 0,
      explanationSummary: "先に宣言した変数ほど「最後」にデストラクタが呼ばれるため、全リソース解放後のタイミングでリーク検査できます。",
      explanationDetail: "もし `app` より後に `leakChecker` を宣言すると、`app` がまだリソースを握っている状態で `ReportLiveObjects()` が走ってしまい、正常なオブジェクトまで未解放と誤報告されます。",
      interviewAnswer: "「C++のRAIIにおける構築と逆順の破棄順序を利用し、WindowsApplicationの全COMリソースが解放された直後にDXGIのライブオブジェクト検証が走るスコープ設計にしています。」",
      refs: ["Project/Core/main.cpp", "Engine/Renderer/DirectXCommon/D3DResourceLeakChecker.cpp"]
    },
    {
      id: "u1-08",
      category: "unit1_arch",
      difficulty: "practical",
      type: "pitfall",
      question: "このプロジェクトで `_DEBUG` ではなく `#ifdef USE_IMGUI` を条件コンパイルの基準にしている一番の理由は？",
      code: null,
      hintFile: "MyDreamGame.vcxproj",
      codeHint: `<!-- Debug|x64 -->
<PreprocessorDefinitions>DIRECTINPUT_VERSION=0x0800;USE_IMGUI;%(PreprocessorDefinitions)</PreprocessorDefinitions>
<!-- Development|x64 -->
<PreprocessorDefinitions>DIRECTINPUT_VERSION=0x0800;USE_IMGUI;%(PreprocessorDefinitions)</PreprocessorDefinitions>
<!-- Release|x64 -->
<PreprocessorDefinitions>DIRECTINPUT_VERSION=0x0800;%(PreprocessorDefinitions)</PreprocessorDefinitions>`,
      choices: [
        "Debug と軽量確認用の Development の両方で ImGui エディタを使えるようにするため",
        "C++20 設定の Visual Studio では _DEBUG マクロがリンクエラーを起こしやすいため",
        "Release ビルドでも ImGui のログ情報だけを標準出力へ書き出し続けるため",
        "Assimp のモデル読み込みが _DEBUG の有無で座標系の向きを切り替えてしまうため"
      ],
      answerIndex: 0,
      explanationSummary: "構成を Debug / Development / Release の3つに分け、「エディタが必要かどうか」を `USE_IMGUI` で明示制御しているためです。",
      explanationDetail: "また、`Model3DEditorContext` や `LightEditor` のようなデータは `USE_IMGUI` の外に残し、UI描画メソッドだけを `#ifdef USE_IMGUI` で囲むことで、エディタの調整結果を Release でも同じように再現できます。",
      interviewAnswer: "「Debug と Development の両構成でインゲームエディタを利用しつつ Release からは完全に除外できるよう、ImGui 関連コードを用途専用の USE_IMGUI マクロで分離しています。」",
      refs: ["MyDreamGame.vcxproj", "Engine/Editor/LightEditor/LightEditor.h"]
    },
    {
      id: "u1-09",
      category: "unit1_arch",
      difficulty: "advanced",
      type: "pitfall",
      question: "`LevelDataLoader` が Blender 出力の JSON（右手系 Z-up）を読み込む際、位置・回転・スケールに施す座標変換として正しいものはどれ？",
      code: null,
      hintFile: "Engine/Scene/LevelDataLoader.cpp",
      codeHint: `outTransform.translation.x = static_cast<float>(transform["translation"][0]);
outTransform.translation.y = static_cast<float>(transform["translation"][2]);
outTransform.translation.z = static_cast<float>(transform["translation"][1]);
outTransform.rotation.x = -static_cast<float>(transform["rotation"][0]);
outTransform.rotation.y = -static_cast<float>(transform["rotation"][2]);
outTransform.rotation.z = -static_cast<float>(transform["rotation"][1]);`,
      choices: [
        "位置とスケールは Y/Z を入れ替え、回転は符号を反転して Y/Z を入れ替えたあと kDegToRad でラジアン化する",
        "位置・回転・スケールすべて X と Z を入れ替え、回転のみ度数法（Degrees）のまま Object3D に渡す",
        "位置の Z 成分だけを符号反転し、回転はクォータニオンの W 成分を反転させて右手系のまま保持する",
        "座標数値は変換せずそのまま読み込み、シェーダー側のビュー行列に Z-up 補正行列を毎回乗算する"
      ],
      answerIndex: 0,
      explanationSummary: "Blender（右手系 Z-up）を DirectX 側（左手系 Y-up）へ合わせるため、Y/Z 入替＋回転の符号反転＋度→ラジアン変換を行っています。",
      explanationDetail: "さらに JSON 側の `\"無効オプション\"` または `\"disabled\"` が `true` のオブジェクトは、子オブジェクトも含めて生成をスキップする運用にも対応しています。",
      interviewAnswer: "「Blender の右手系 Z-up とゲーム側の左手系 Y-up の座標系ギャップを埋めるため、LevelDataLoader で Y/Z 軸の入替と回転角の符号反転・ラジアン変換を行っています。」",
      refs: ["Engine/Scene/LevelDataLoader.cpp", "Engine/Scene/LevelDataLoader.h"]
    },
    {
      id: "u1-10",
      category: "unit1_arch",
      difficulty: "practical",
      type: "design",
      question: "`WindowsApplication::Update()` で、ImGui エディタ表示中かつ停止状態のときに行っている更新制御と、再生終了時のリセット処理はどれ？",
      code: null,
      hintFile: "Engine/Platform/WindowsApplication.cpp",
      codeHint: `if (!isCurrentlyActive) {
    if (auto* currentScene = sceneManager_->GetCurrentScene()) {
        currentScene->UpdateEditor();
    }
    sceneManager_->ProcessSceneTransition();
}`,
      choices: [
        "停止中はシーンの Update() を呼ばず UpdateEditor() だけ呼び、Play停止の瞬間にシーンを再生成して初期状態に戻す",
        "停止中は deltaTime を 0.0f に固定して通常の Update() を呼び、Play停止時は座標だけ初期値に上書きする",
        "停止中はシーン側の関数を一切呼ばず ImGui のみ描画し、Play停止時は PopScene() で直前の状態を復元する",
        "停止中は全オブジェクトの TransformComponent をロックし、Play停止時はアプリ全体を再初期化してリセットする"
      ],
      answerIndex: 0,
      explanationSummary: "編集中の見た目更新（行列再計算など）は `UpdateEditor()` で動かしつつ、プレイ終了時にはシーンごと再生成してマップや敵を完全に元通りにします。",
      explanationDetail: "もし再生終了時に座標だけを戻そうとすると、壊れたブロックや取得したコイン・タイマーなどの細かい状態が取り残されるため、一時保存したマップパスを使って `ChangeScene` で丸ごと再生成する安全なリセット方式を採っています。",
      interviewAnswer: "「エディタ停止中はゲーム進行を止めつつ編集結果をワールド行列へ反映する UpdateEditor を呼び、プレイ停止の瞬間にはシーンを再生成して状態を完全に初期化する設計にしています。」",
      refs: ["Engine/Platform/WindowsApplication.cpp", "Engine/Scene/IScene.h"]
    },
    {
      id: "u1-11",
      category: "unit1_arch",
      difficulty: "practical",
      type: "design",
      question: "`FadeController::Update(unscaledDt, scaledDt)` が `TimeManager` から「2種類のデルタタイム」を受け取る設計になっている理由はどれ？",
      code: null,
      hintFile: "Engine/Core/TimeManager.h",
      codeHint: `if (useFixedTimeStep_) {
    unscaledDeltaTime_ = 1.0f / 60.0f;
    deltaTime_ = unscaledDeltaTime_ * timeScale_;
}
// WindowsApplication::Update():
FadeController::GetInstance()->Update(
    TimeManager::GetInstance().GetUnscaledDeltaTime(),
    TimeManager::GetInstance().GetDeltaTime());`,
      choices: [
        "死亡時スローモーション等(timeScale!=1)でも、useUnscaledTime設定のフェードを一定速度で進めるため",
        "フェードアウト中は unscaledDt を使い、フェードイン中だけ scaledDt へ切り替えて余韻を延ばすため",
        "60fps 時は unscaledDt を参照し、120fps 環境のみ scaledDt を参照して倍速にならないよう補正するため",
        "FadeOut の時間計算に unscaledDt を割り当て、Hold 状態の待機時間だけ scaledDt を減算する仕様のため"
      ],
      answerIndex: 0,
      explanationSummary: "プレイヤー死亡演出などで `timeScale_` を `0.3f` に下げても、画面の暗転フェードまで 3 倍遅くならないよう `GetUnscaledDeltaTime()` を渡しています。",
      explanationDetail: "各 `FadePreset` には `useUnscaledTime` フラグがあり、原則は `unscaledDt` を使いつつ、演出上あえてスローと同期させたい場合だけ `scaledDt` も選べる柔軟な構造です。",
      interviewAnswer: "「TimeManagerにタイムスケール非適用のGetUnscaledDeltaTimeを追加し、FadeControllerへ渡すことで、死亡時スローモーション演出中でもシーン遷移や死亡フェードのテンポが崩れない設計にしています。」",
      refs: ["Engine/Core/TimeManager.h", "Engine/Effect/Fade/FadeController.h", "Engine/Platform/WindowsApplication.cpp"]
    },

    // =========================================================================
    // Unit 2: オブジェクトとコンポーネント設計 (10問)
    // =========================================================================
    {
      id: "u2-01",
      category: "unit2_ecs",
      difficulty: "basic",
      type: "design",
      question: "`GameObject::AddComponent<T>(args...)` の内部でコンポーネントが生成されてからポインタが返されるまでの正しい流れはどれ？",
      code: null,
      hintFile: "Engine/GameObject/GameObject.h",
      codeHint: `auto comp = std::make_unique<T>(std::forward<Args>(args)...);
T* rawPtr = comp.get();
comp->SetGameObject(this);
components_.push_back(std::move(comp));
componentMap_[typeid(T)].push_back(rawPtr);
rawPtr->Initialize();`,
      choices: [
        "SetGameObject(this) で所有者を登録し、所有配列と型マップへ格納した直後に Initialize() を自動実行する",
        "所有配列へ格納して即座にポインタを返し、Initialize() は最初の GameObject::Update() 内で遅延実行する",
        "先に Initialize() を呼んでから SetGameObject(this) を設定し、次のフレーム開始時に型マップへ登録する",
        "コンストラクタ引数に GameObject* を自動注入して生成し、Draw() が最初に呼ばれたタイミングで初期化する"
      ],
      answerIndex: 0,
      explanationSummary: "追加と同時に「所有者セット → 配列と型マップへ登録 → `Initialize()` 実行」まで済ませるため、`Initialize()` 内で `GetGameObject()` を安全に呼べます。",
      explanationDetail: "たとえば `BoxColliderComponent` の `Initialize()` は自分の `GameObject` や `CollisionManager` との連携を行いますが、先に `SetGameObject(this)` が終わっているおかげでコンポ同士の連携が初期化時点で破綻しません。",
      interviewAnswer: "「AddComponent内で所有GameObjectの設定と型マップ登録を済ませた直後にInitialize()を呼ぶことで、各コンポーネントが初期化時から他コンポーネントを参照できるようにしています。」",
      refs: ["Engine/GameObject/GameObject.h"]
    },
    {
      id: "u2-02",
      category: "unit2_ecs",
      difficulty: "practical",
      type: "design",
      question: "`TransformComponent` で親子階層変換と負荷軽減を両立するために実装されている行列計算の仕組みはどれ？",
      code: null,
      hintFile: "Engine/Component/TransformComponent.cpp",
      codeHint: `void TransformComponent::Update() {
    if (isDirty_) {
        UpdateMatrix();
    }
}
void TransformComponent::UpdateMatrix() {
    worldMatrix_ = TransformFunctions::MakeAffineMatrix(transform_.scale, transform_.rotate, transform_.translate);
    if (parent_) {
        worldMatrix_ = TransformFunctions::Multiply(worldMatrix_, parent_->GetWorldMatrix());
    }
    isDirty_ = false;
}`,
      choices: [
        "Set系メソッドで isDirty_ を立て、Update() で dirty 時のみアフィン行列と親ワールド行列の乗算を行う",
        "毎フレーム Update() で全オブジェクトの行列を再計算し、GetWorldMatrix() が呼ばれた時だけ親行列を掛ける",
        "Set系メソッドの呼び出し瞬間に毎回即座に行列を再計算して、Update() 関数自体は空実装にしている",
        "親が設定されている場合のみ毎フレーム再計算し、親が nullptr のオブジェクトは Initialize() 時のみ計算する"
      ],
      answerIndex: 0,
      explanationSummary: "値が変わったフレームだけ `isDirty_` を見て再計算し、親がいれば親のワールド行列を右から掛けて階層変換を行います。",
      explanationDetail: "ステージ上の静止ブロックが大量にあっても、動かしていないフレームは行列計算を一切行いません。なお `Initialize()` 時にも一度 `UpdateMatrix()` を呼ぶため、1フレーム目から正しい行列が参照できます。",
      interviewAnswer: "「TransformComponentにisDirty_フラグを設け、SetPosition等の変更があったフレームのみアフィン行列と親ワールド行列の合成を再計算して静的オブジェクトのCPU負荷を抑えています。」",
      refs: ["Engine/Component/TransformComponent.cpp", "Engine/Component/TransformComponent.h"]
    },
    {
      id: "u2-03",
      category: "unit2_ecs",
      difficulty: "practical",
      type: "design",
      question: "`MeshRendererComponent` や `PrimitiveRendererComponent` の `Draw()` が直接ドローコールを発行せず、`Renderer` へ登録する遅延キュー方式をとる理由は？",
      code: null,
      hintFile: "Engine/Renderer/Renderer.cpp",
      codeHint: `void Renderer::RenderComponents() {
    for (auto* comp : meshComponents_) {
        DrawMeshRendererComponent(comp);
    }
    meshComponents_.clear();
    for (auto* comp : primitiveComponents_) {
        DrawPrimitiveRendererComponent(comp);
    }
    primitiveComponents_.clear();
}`,
      choices: [
        "描画順・シャドウパス分岐・PSO切替を Renderer::RenderComponents() 側で一括統制できるため",
        "DirectX 12 のコマンドリストが各コンポーネントからアクセス不可な別スレッドで閉じられているため",
        "MeshRendererComponent 自身が定数バッファを持たず、Renderer 側で共有の 1 バッファを使い回すため",
        "Draw() を呼んだフレームではなく必ず 1 フレーム遅らせて描画することで CPU と GPU を並列化するため"
      ],
      answerIndex: 0,
      explanationSummary: "「描きたい対象をいったんキューに集め、パス制御やスキニング判定・アウトライン処理を `Renderer` に集約する」ための設計です。",
      explanationDetail: "コンポーネントごとに勝手なタイミングで PSO やルートパラメータを変えると描画が破綻しやすくなります。`Renderer::RenderComponents()` でメッシュ群・プリミティブ群をまとめて処理し、描画後にリストをクリアします。",
      interviewAnswer: "「描画コンポーネントは自身のDrawでRendererの描画リストへ登録のみ行い、RenderComponents()で一括描画することで、シャドウパスやスキニングPSO切替をRendererに集約しています。」",
      refs: ["Engine/Renderer/Renderer.cpp", "Engine/Component/MeshRendererComponent.cpp"]
    },
    {
      id: "u2-04",
      category: "unit2_ecs",
      difficulty: "practical",
      type: "pitfall",
      question: "`GameObject::GetComponent<T>()` と複数取得版 `GameObject::GetComponents<T>()` において、基底クラス型（例：`ColliderComponent`）を指定したときの違いはどれ？",
      code: null,
      hintFile: "Engine/GameObject/GameObject.h",
      codeHint: `template<typename T> T* GetComponent() {
    auto it = componentMap_.find(typeid(T));
    if (it != componentMap_.end() && !it->second.empty()) return static_cast<T*>(it->second.front());
    for (const auto& comp : components_) {
        if (T* casted = dynamic_cast<T*>(comp.get())) return casted;
    }
    return nullptr;
}`,
      choices: [
        "単体 GetComponent は基底型を拾えるが、複数 GetComponents は完全一致のみ",
        "単体 GetComponent は完全一致のみ返し、複数 GetComponents のみ基底型を拾える",
        "両方とも dynamic_cast を使うため、基底型を指定しても全派生クラスを取得できる",
        "両方とも typeid 完全一致のみを見るため、基底型指定ではどちらも取得できない"
      ],
      answerIndex: 0,
      explanationSummary: "単体取得の `GetComponent<T>()` には `dynamic_cast` フォールバックがありますが、複数取得の `GetComponents<T>()` は `componentMap_` の完全一致のみを見ます。",
      explanationDetail: "たとえば `BoxColliderComponent` を 2 つ付けたオブジェクトに `GetComponents<ColliderComponent>()` を呼んでも空になるため、基底クラスで複数取る必要がある場合は `components_` 走査側にも `dynamic_cast` を入れるか、具象型で取得する必要があります。",
      interviewAnswer: "「通常検索は type_index マップで高速化し、GetComponent単体検索には基底クラス型対応の dynamic_cast フォールバックを入れています。複数取得版は完全一致型向けとして使い分けています。」",
      refs: ["Engine/GameObject/GameObject.h"]
    },
    {
      id: "u2-05",
      category: "unit2_ecs",
      difficulty: "practical",
      type: "pitfall",
      question: "`PrimitiveRendererComponent` のトレイル（残像）用バッファ（`kMaxGhosts = 10000`）は、通常のマップブロック大量生成時のメモリ圧迫を避けるためどう確保される？",
      code: null,
      hintFile: "Engine/Component/PrimitiveRendererComponent.cpp",
      codeHint: `void PrimitiveRendererComponent::UpdateGhost() {
    if (!showTrail_) return;
    EnsureGhostResources();
    // 履歴先頭に現在の transform / material を記録
}`,
      choices: [
        "Initialize では確保せず、showTrail_ 有効で UpdateGhost() 時に遅延確保する",
        "Initialize で全オブジェクト共有の固定リングバッファを予約し必要分だけ使う",
        "100フレーム以上移動した物体だけ自動検出し ConstantBufferPool から切り出す",
        "履歴は CPU の deque にのみ持ち、GPU 側は通常の定数バッファ 1 個を使い回す"
      ],
      answerIndex: 0,
      explanationSummary: "使う機能だけがリソースを確保する **遅延確保（Lazy Allocation）** パターンで、数MB規模のVRAM浪費を防いでいます。",
      explanationDetail: "1万個分の Transform と Material を確保すると1コンポーネントだけで数MBになります。残像を使うプレイヤーや特定演出だけ `EnsureGhostResources()` が走るため、マップ上の何百もの静止ブロックは軽量なままです。",
      interviewAnswer: "「大容量の残像用GPUバッファは初期化時に確保せず、実際にshowTrail_が有効になってUpdateGhost()が走った時点で遅延確保(Lazy Allocation)することでVRAM消費を最小限に抑えています。」",
      refs: ["Engine/Component/PrimitiveRendererComponent.cpp"]
    },
    {
      id: "u2-06",
      category: "unit2_ecs",
      difficulty: "basic",
      type: "design",
      question: "このエンジンでレガシーな `Object3D` / `PrimitiveObject` と新しい `GameObject` + `IComponent` が併存している設計上の実態として正しいものはどれ？",
      code: null,
      hintFile: "Project/Scenes/StageSelectScene.cpp",
      codeHint: `// StageSelectScene: GameObject + Component で構築
auto obj = std::make_shared<GameObject>("stage_box");
obj->AddComponent<TransformComponent>();
auto* prc = obj->AddComponent<PrimitiveRendererComponent>();
// BlenderLevelTestScene: Object3D を直接使用`,
      choices: [
        "StageSelectScene や MapChip2D 等は GameObject ベースで組まれ、レベル一括配置や軽量演出では Object3D 等も併用している",
        "すべてのシーンで GameObject への完全移行が完了しており、Object3D はヘッダだけ残された未使用クラスになっている",
        "3Dモデルは Object3D でしか描画できず、GameObject 側では 2D プリミティブとコライダーのみ扱える設計になっている",
        "GameObject は内部で Object3D を継承して作られており、AddComponent は Object3D へのラッパーとして動作する"
      ],
      answerIndex: 0,
      explanationSummary: "従来の直接描画クラス（`Object3D` 等）から再利用性の高い `GameObject` 設計へ発展させた経緯があり、シーンや用途に応じて両方活用しています。",
      explanationDetail: "面接で聞かれた際も「初期実装の直接クラスからコンポーネント指向へ拡張し、新規のブロックやUI・ステージ選択はコンポーネントで組みつつ、軽量なエフェクト等では直接クラスも併用している」と正確に語れます。",
      interviewAnswer: "「初期の Object3D / PrimitiveObject から拡張性を高めるために GameObject + Component アーキテクチャへ発展させ、現在はシーンやギミックの特性に応じて併用・段階移行しています。」",
      refs: ["Project/Scenes/StageSelectScene.cpp", "Project/Scenes/BlenderLevelTestScene.cpp", "Engine/GameObject/GameObject.h"]
    },
    {
      id: "u2-07",
      category: "unit2_ecs",
      difficulty: "practical",
      type: "design",
      question: "`AnimatorComponent` の `UpdateSkeletonAndSkinCluster()` において、ポーズ計算・クロスフェード・ジョイント個別上書きが適用される正しい順番はどれ？",
      code: null,
      hintFile: "Engine/Component/AnimatorComponent.cpp",
      codeHint: `// 1. 全ジョイントを defaultTransform へリセット
// 2. ApplyAnimation(skeleton_, animation_, ...)
// 3. isTransitioning_ なら smoothstep で前ポーズと補間 (Lerp / Slerp)
// 4. jointOverrides_ を weight に応じて上書き/ブレンド
// 5. ::Update(skeleton_); ::Update(skinCluster_, skeleton_);`,
      choices: [
        "バインドポーズへリセット → アニメ適用 → クロスフェード補間 → jointOverrides_ 上書き → Skeleton/SkinCluster 更新",
        "jointOverrides_ 適用 → バインドポーズへリセット → クロスフェード補間 → アニメ適用 → SkinCluster 更新",
        "アニメ適用 → Skeleton 更新 → クロスフェード補間 → バインドポーズへリセット → jointOverrides_ 上書き",
        "SkinCluster 更新 → クロスフェード補間 → アニメ適用 → jointOverrides_ 上書き → バインドポーズへリセット"
      ],
      answerIndex: 0,
      explanationSummary: "最初に全関節を初期姿勢に戻したうえで、アニメ評価 → クロスフェード → 個別ジョイント補正（視線や武器持ち角度など）の順に重ねます。",
      explanationDetail: "先にバインドポーズへリセットしておかないと、新しいアニメーションにキーフレームが含まれないボーンに前のポーズが残り続けてしまいます。最後に `jointOverrides_` を適用することで、アニメーションをプログラムから部分的に上書きできます。",
      interviewAnswer: "「毎フレーム全ジョイントをバインドポーズへ戻した上で、アニメーション評価、smoothstep+Slerpのクロスフェード、プログラムからのジョイント上書きを順に合成し、最後にスキニングパレットを更新しています。」",
      refs: ["Engine/Component/AnimatorComponent.cpp"]
    },
    {
      id: "u2-08",
      category: "unit2_ecs",
      difficulty: "practical",
      type: "pitfall",
      question: "`IComponent::SetEnabled(false)` を設定したときの `GameObject` 側の挙動と、他コンポーネントへの影響として正しいものはどれ？",
      code: null,
      hintFile: "Engine/GameObject/GameObject.cpp",
      codeHint: `void GameObject::Update() {
    for (auto& comp : components_) {
        comp->Update();
    }
}
void GameObject::Draw() {
    for (auto& comp : components_) {
        if (!comp->IsEnabled()) continue;
        comp->Draw();
    }
}`,
      choices: [
        "Draw() だけはスキップされるが、Update() と当たり判定クエリは継続する",
        "Update() と Draw() の両方が止まるが、当たり判定クエリだけはヒットする",
        "Update() だけがスキップされ、Draw() 描画とデバッグ線表示は継続される",
        "Update()・Draw()・当たり判定クエリのすべてから即座に除外される"
      ],
      answerIndex: 0,
      explanationSummary: "`IsEnabled()` を参照しているのは `GameObject::Draw()` と `CollisionManager::Draw3D()` のみで、`Update()` や当たり判定クエリには影響しません。",
      explanationDetail: "実際に `CoinBlock` がコイン取得後に衝突判定を消したいときも、`SetEnabled(false)` ではなく `SetLayerMask(0)` を使っているのはこのためです。エンジンを使う際の重要な注意点です。",
      interviewAnswer: "「IComponentのenabled_は描画抑制フラグとしてGameObject::Draw()等で判定しており、物理判定の無効化にはColliderLayerのビットマスクを0にする方式で責務を分けています。」",
      refs: ["Engine/GameObject/GameObject.cpp", "Engine/Collision/CollisionManager.cpp", "Project/Game2D/Blocks/BaseBlock/CoinBlock.cpp"]
    },
    {
      id: "u2-09",
      category: "unit2_ecs",
      difficulty: "practical",
      type: "code",
      question: "`Object3D::GetJointWorldPosition()` でアニメーション中のボーンのワールド座標を求めるとき、どの行列のどの成分を参照している？",
      code: null,
      hintFile: "Engine/GameObject/Object3D.cpp",
      codeHint: `Matrix4x4 jointWorld = TransformFunctions::Multiply(
    skeleton.joints[idx].skeletonSpaceMatrix, worldMatrix_
);
return Vector3{ jointWorld.m[3][0], jointWorld.m[3][1], jointWorld.m[3][2] };`,
      choices: [
        "skeletonSpaceMatrix * worldMatrix_ の結果行列における第3行（m[3][0..2]）の平行移動成分",
        "localMatrix * inverseBindPoseMatrix の結果行列における第3列（m[0..2][3]）の平行移動成分",
        "worldMatrix_ * skeletonSpaceMatrix の結果行列における対角成分（m[0][0], m[1][1], m[2][2]）",
        "modelData.rootNode.localMatrix のみをワールド行列へ変換した第0行（m[0][0..2]）の成分"
      ],
      answerIndex: 0,
      explanationSummary: "このエンジンは DirectX の行ベクトル規約なので、スケルトン空間行列にオブジェクトのワールド行列を掛けた第3行（`m[3][0..2]`）がワールド座標になります。",
      explanationDetail: "また、対象ジョイントが見つからない場合や `animator_` が未設定のときにゼロ座標を返して誤動作させないよう、戻り値は `std::optional<Vector3>` になっています。",
      interviewAnswer: "「行ベクトル規約に合わせてジョイントのskeletonSpaceMatrixにワールド行列を乗算し、第3行から座標を抽出しています。未検出時は std::nullopt を返して安全に扱える設計です。」",
      refs: ["Engine/GameObject/Object3D.cpp", "Engine/Core/Utility/TransformFunctions.cpp"]
    },
    {
      id: "u2-10",
      category: "unit2_ecs",
      difficulty: "practical",
      type: "pitfall",
      question: "ブロックに元々付いていた `PrimitiveRendererComponent` に加え、3Dモデル表示のため `AddComponent<MeshRendererComponent>()` を追加した `MapChip2D` は、元の板ポリをどうやって非表示にしている？",
      code: null,
      hintFile: "Project/Game2D/MapChip2D.cpp",
      codeHint: `if (auto* prc = block->GetGameObject()->GetComponent<PrimitiveRendererComponent>()) {
    prc->SetAlpha(0.0f);
}
auto* mrc = block->GetGameObject()->AddComponent<MeshRendererComponent>();
mrc->Initialize(device_.Get(), model);`,
      choices: [
        "削除APIが無いため PrimitiveRenderer の Alpha を 0.0f にして描画スキップする",
        "GameObject::RemoveComponent() を呼んで配列と型マップから即座に削除する",
        "PrimitiveRenderer のデストラクタを直接呼び、ポインタを nullptr にする",
        "GameObject を新しく作り直して MeshRendererComponent だけ再アタッチする"
      ],
      answerIndex: 0,
      explanationSummary: "削除APIがない代わりに、`Renderer` 側が「`alpha <= 0.0f` ならシャドウも通常描画もスキップする」仕様を活かして `SetAlpha(0.0f)` にしています。",
      explanationDetail: "さらに `AddComponent<MeshRendererComponent>()` の直後は引数なし `Initialize()`（空実装）しか呼ばれないため、続けて `mrc->Initialize(device, model)` を呼ぶ点もセットで押さえておきたいポイントです。",
      interviewAnswer: "「既存ブロックへ後から3Dモデルを差し替える際、レンダラー側がalpha <= 0.0fのプリミティブを描画スキップする仕組みを利用して元の板ポリを無効化し、MeshRendererComponentを追加初期化しています。」",
      refs: ["Project/Game2D/MapChip2D.cpp", "Engine/Renderer/Renderer.cpp"]
    },

    // =========================================================================
    // Unit 3: DirectX 12 描画と高速化の工夫 (10問)
    // =========================================================================
    {
      id: "u3-01",
      category: "unit3_dx12",
      difficulty: "practical",
      type: "design",
      question: "マップ再読込時の負荷対策として実装された `ConstantBufferPool` のサブアロケーション方式として正しいものはどれ？",
      code: null,
      hintFile: "Engine/Renderer/ConstantBufferPool.cpp",
      codeHint: `const uint32_t size = (sizeInBytes + kAlignment - 1) & ~(kAlignment - 1);
auto& freeList = freeLists_[size];
if (!freeList.empty()) { /* 再利用 */ }
// 今の1MBページに空きがあればオフセットを切り出す
// 足りなければ 1MB (kPageSize) の Page を新規確保`,
      choices: [
        "1MBのアップロードページから256バイト境界で区画を切り出し、サイズ別の空きリスト(freeLists_)で使い回す",
        "オブジェクト数に合わせて 64KB 単位のデフォルトヒープを動的リサイズし、コピーキューで毎フレーム転送する",
        "256バイトの定数バッファを 4096 個あらかじめ個別に CreateCommittedResource して配列で貸し出す",
        "全マテリアル・全行列を1つの巨大な Texture2D に書き込んで、頂点シェーダーから Load 命令で読み出す"
      ],
      answerIndex: 0,
      explanationSummary: "1MBの大枠ページ（4096区画分）をまとめて確保・永続Mapし、256B単位で切り出し＆サイズ別 `freeLists_` で再利用するプールです。",
      explanationDetail: "さらに `Shutdown()` ごとにインクリメントされる `generation_`（世代番号）を持っているため、シャットダウン後に古いコンポーネントのデストラクタが `Free()` を呼んでも世代不一致で安全に無視されます。",
      interviewAnswer: "「マップ生成ごとの数百回のCreateCommittedResourceによるスパイクを防ぐため、1MBページから256B単位で切り出してサイズ別空きリストで再利用するConstantBufferPoolを実装し、世代番号で安全な解放管理も行っています。」",
      refs: ["Engine/Renderer/ConstantBufferPool.h", "Engine/Renderer/ConstantBufferPool.cpp"]
    },
    {
      id: "u3-02",
      category: "unit3_dx12",
      difficulty: "basic",
      type: "code",
      question: "`ConstantBufferPool` や `ModelCommon` で定数バッファサイズを計算する式 `(sizeInBytes + 255) & ~255u` は、何のための処理か？",
      code: null,
      hintFile: "Engine/Renderer/ConstantBufferPool.h",
      codeHint: `static const uint32_t kAlignment = 256;
// 256 バイト単位に切り上げ済み
uint32_t size = (sizeInBytes + kAlignment - 1) & ~(kAlignment - 1);`,
      choices: [
        "DirectX 12 の CBV 仕様で要求される 256 バイトアライメントに合わせてサイズを切り上げる処理",
        "HLSL シェーダーの float4 構造体に合わせるため 16 バイト単位でパディングを追加する処理",
        "CPU の仮想メモリページサイズに合わせて 4096 バイト未満の端数をゼロクリアして圧縮する処理",
        "GPU の並列実行ユニット（Warp/Wave）に合わせて頂点インデックス数を 256 の倍数に揃える処理"
      ],
      answerIndex: 0,
      explanationSummary: "DirectX 12 では CBV（定数バッファビュー）のアドレスとサイズが **256バイトの倍数** であることが必須だからです。",
      explanationDetail: "例えば `Matrix4x4` 1個は 64 バイトですが、そのままのサイズで CBV を作成しようとすると DirectX 12 のデバッグレイヤーがエラーを吐きます。`+ 255` して下位8ビットを落とすビット演算は定石の高速な切り上げ方法です。",
      interviewAnswer: "「DirectX 12のCBVはGPU仮想アドレス・サイズともに256バイト境界が必須なため、ビット演算で256バイト単位に切り上げてサブアロケートとバッファ確保を行っています。」",
      refs: ["Engine/Renderer/ConstantBufferPool.cpp", "Engine/Resource/Model/ModelCommon.cpp"]
    },
    {
      id: "u3-03",
      category: "unit3_dx12",
      difficulty: "practical",
      type: "design",
      question: "`ModelBinaryIO` が独自キャッシュ `.modelbin` を読み込む際、古いキャッシュを誤って使い続けないよう検証している条件の組み合わせはどれ？",
      code: null,
      hintFile: "Engine/Resource/Model/ModelBinaryIO.cpp",
      codeHint: `if (origTime > cacheTime) return false;
// Load 内:
if (std::memcmp(header.magic, kMagic, 4) != 0) return false;
if (header.version != kCurrentVersion) return false;
if (header.vertexDataSize != sizeof(VertexData)) return false;`,
      choices: [
        "更新日時の比較、マジック・バージョン・VertexDataサイズの一致",
        "ファイルバイト数の一致、拡張子チェック、先頭行のハッシュ比較",
        "頂点数とインデックス数の合計一致、デバイスIDと経過日数の比較",
        "読み取り専用属性の確認、テクスチャ枚数とAssimpバージョンの比較"
      ],
      answerIndex: 0,
      explanationSummary: "「元ファイルが更新されていないか」だけでなく、「構造体 `VertexData` のレイアウトが変わっていないか」まで検証する堅牢な仕組みです。",
      explanationDetail: "もし今後 `VertexData` にメンバを追加してサイズが変わった場合、昔の `.modelbin` をそのまま `read()` するとメモリ破壊が起きます。`header.vertexDataSize != sizeof(VertexData)` で弾くことで、開発中の事故も防げます。",
      interviewAnswer: "「ModelBinaryIOでは更新日時の比較に加え、マジックナンバー・フォーマットバージョン・sizeof(VertexData)をヘッダ検証することで、構造体変更時にも安全に再パースへフォールバックするキャッシュ機構を作りました。」",
      refs: ["Engine/Resource/Model/ModelBinaryIO.cpp", "Engine/Resource/Model/ModelLoader.cpp"]
    },
    {
      id: "u3-04",
      category: "unit3_dx12",
      difficulty: "practical",
      type: "design",
      question: "最新の `TextureManager::Load()` と `TextureLoader::LoadTexture()` が、起動高速化のために行っている画像読み込み方針の変更はどれ？",
      code: null,
      hintFile: "Engine/Graphics/TextureManager.cpp",
      codeHint: `// ResolveDdsPath() で .png/.jpg 等も .dds パスへ解決し、PNGの実行時変換を行わない
std::string loadPath = isFallbackWhite ? "white" : ResolveDdsPath(filePath);
if (!isFallbackWhite && !std::filesystem::exists(loadPath)) {
    // 1x1 白テクスチャへフォールバック
}`,
      choices: [
        "実行時の PNG 読み込みと変換を廃止して事前変換済み .dds 専用とし、重複ロード防止も .dds パス基準に統一",
        "実行時の .dds 読み込みを廃止して WIC 経由の PNG 読み込みに一本化し、GPU 上で毎フレーム圧縮する",
        "起動時にスレッドプールで全 PNG を .dds へ一括変換してから読み込み、変換完了までゲームループを待機する",
        "モデル用テクスチャのみ .dds を使い、UI スプライト用テクスチャは非圧縮の TGA を毎回読み込んで生成する"
      ],
      answerIndex: 0,
      explanationSummary: "以前は起動時に PNG→DDS 変換を行っていましたが、現在は「事前に `.dds` 化しておき、実行時は `.dds` だけを読む（出力フォルダにも PNG を含めない）」ことで起動を高速化しています。",
      explanationDetail: "既存コード側が `.png` パスで `Load()` を呼んでも、`TextureManager::ResolveDdsPath()` が自動で拡張子を `.dds` に置換して探し、同じ `.dds` の重複読み込みも防いでいます。",
      interviewAnswer: "「実行時の画像変換やデコード負荷をなくすため、TextureManagerとTextureLoaderを事前圧縮済み.dds専用ロードへ刷新し、旧.pngパス指定もResolveDdsPathで透過的に解決しつつ起動速度を大幅に改善しました。」",
      refs: ["Engine/Graphics/TextureManager.cpp", "Engine/Resource/Texture/TextureLoader.cpp"]
    },
    {
      id: "u3-05",
      category: "unit3_dx12",
      difficulty: "practical",
      type: "pitfall",
      question: "`SrvManager` がディスクリプタヒープを管理する際、先頭インデックスを `0` ではなく `1` から割り当て始め、`Free()` で返却する仕組みにしている理由は？",
      code: null,
      hintFile: "Engine/Renderer/SrvManager.h",
      codeHint: `uint32_t nextSrvIndex_ = 1; // 元のTextureManagerに合わせて1から
const uint32_t kMaxCount = 65536; // 2048から65536に大幅拡張
std::vector<uint32_t> freeList_;`,
      choices: [
        "インデックス0を予約しつつ、freeList_ で解放スロットを再利用してヒープ上限(65536)枯渇を防ぐため",
        "インデックス0が DirectX 12 のルートシグネチャ用サンプラー領域としてハードウェア予約されているため",
        "Free() を呼ばずに毎フレーム clear() でヒープ全体をゼロリセットすると ImGui のフォントが消えるため",
        "65536個のうち前半の32768個をCPU専用、後半をGPU専用と半分に分けてダブルバッファリングするため"
      ],
      answerIndex: 0,
      explanationSummary: "先頭0番を予約領域として避けつつ、ImGui・テクスチャ・スキニング・パーティクル等で動的に確保・解放されるSRV番号を `freeList_` でリサイクルしています。",
      explanationDetail: "`Free()` では解放したい CPU ハンドルからヒープ先頭アドレスを引いて `descriptorSizeSRV_` で割ることでインデックスを逆算し、`[1, kMaxCount)` の範囲なら `freeList_` に戻します。",
      interviewAnswer: "「最大65536スロットのSRVヒープをSrvManagerで一元管理し、テクスチャやスキニングパレット破棄時にFree()で空きリストへ戻して再利用することで、長期実行時のディスクリプタ枯渇を防いでいます。」",
      refs: ["Engine/Renderer/SrvManager.h", "Engine/Renderer/SrvManager.cpp"]
    },
    {
      id: "u3-06",
      category: "unit3_dx12",
      difficulty: "practical",
      type: "design",
      question: "デバッグカメラ使用時に `MapChip2D` のフラスタムカリングが狂わないよう、`CameraManager` と `WindowsApplication` で実装している連携はどれ？",
      code: null,
      hintFile: "Engine/Graphics/CameraManager.h",
      codeHint: `const Matrix4x4& GetCullingViewMatrix() const {
    return useCullingCamera_ ? cullingViewMatrix_ : viewMatrix_;
}
const Matrix4x4& GetCullingProjectionMatrix() const {
    return useCullingCamera_ ? cullingProjectionMatrix_ : projectionMatrix_;
}`,
      choices: [
        "プレイ/リプレイ中のデバッグカメラ時だけ SetCullingCameraInfo() に GameCamera 行列を渡し、カリング基準を保つ",
        "デバッグカメラ切り替え時に MapChip2D のフラスタムカリング判定フラグを強制 false にして全ブロックを描画する",
        "DebugCamera クラスの UpdateMatrix() 内部で、カリング用視錐台の FOV だけを GameCamera と同じ値に上書きする",
        "カリング判定は常に 1 フレーム前のカメラ行列を使い、DebugCamera がアクティブな間は行列更新を停止する"
      ],
      answerIndex: 0,
      explanationSummary: "描画用視点は `DebugCamera` にしつつ、カリング用の視錐台だけ `GameCamera` に固定できるオーバーライド機構を持っています。",
      explanationDetail: "`MapChip2D::Draw()` が `GetViewMatrix()` ではなく `GetCullingViewMatrix()` を参照して `ExtractFrustumPlanes` を行うため、「画面外のブロックがちゃんと消えているか」をデバッグカメラで引いて目視検証できます。",
      interviewAnswer: "「CameraManagerに描画用とは別のカリング基準カメラを設定可能にし、デバッグカメラでステージ全体を俯瞰しながら、ゲームカメラ基準のフラスタムカリングが正しく効いているかを視覚的に検証できるようにしています。」",
      refs: ["Engine/Graphics/CameraManager.h", "Engine/Platform/WindowsApplication.cpp", "Project/Game2D/MapChip2D.cpp"]
    },
    {
      id: "u3-07",
      category: "unit3_dx12",
      difficulty: "advanced",
      type: "design",
      question: "`DirectXCommon::ExecutePostEffect()` で深度ベースアウトライン（`isDepthBasedOutlineEnabled_`）が ON のときに行われる「2パス・ピンポン描画」の正確な入出力関係は？",
      code: null,
      hintFile: "Engine/Renderer/DirectXCommon/DirectXCommon.cpp",
      codeHint: `// Pass 1: depthBasedOutlinePipelineState_
//   t0: renderTextureSrvHandleGPU_, t1: depthStencilSrvHandleGPU_ -> RTV: postProcess
// Pass 2: compositePipelineState_
//   t0: postProcessSrvHandleGPU_, t1: dissolveMask -> RTV: renderTexture
finalPostProcessSRVHandle_ = renderTextureSrvHandleGPU_;`,
      choices: [
        "Pass1で renderTexture+深度→postProcess、Pass2で postProcess→renderTexture",
        "Pass1で renderTexture→postProcess、Pass2で postProcess+深度→Swapchain",
        "Pass1で Swapchain→postProcess へコピー、Pass2で両テクスチャを加算合成して出力",
        "Pass1とPass2とも同じ renderTexture を読み書きし、バリア遷移だけで順次適用"
      ],
      answerIndex: 0,
      explanationSummary: "同じリソースへの同時リード・ライトを避けるため、1パス目で `postProcess` に描き、2パス目で `renderTexture` へ描き戻します。",
      explanationDetail: "そのため、最後に 2D UI や ImGui ビューポートへ渡す最終結果ハンドル `finalPostProcessSRVHandle_` は、`renderTextureSrvHandleGPU_` に切り替わります（1パスのときは `postProcessSrvHandleGPU_`）。",
      interviewAnswer: "「深度輪郭線と複合ポストエフェクトを併用する際は、2枚のオフスクリーンテクスチャ間でリソースバリアを切り替えながら入力と出力を入れ替える2パス・ピンポン描画で、複数エフェクトを破綻なく合成しています。」",
      refs: ["Engine/Renderer/DirectXCommon/DirectXCommon.cpp"]
    },
    {
      id: "u3-08",
      category: "unit3_dx12",
      difficulty: "practical",
      type: "pitfall",
      question: "`TextureLoader::UploadTextureData()` の宣言に `[[nodiscard]]` 属性が付けられている技術的な理由はどれ？",
      code: null,
      hintFile: "Engine/Resource/Texture/TextureLoader.h",
      codeHint: `[[nodiscard]]
static Microsoft::WRL::ComPtr<ID3D12Resource> UploadTextureData(
    Microsoft::WRL::ComPtr<ID3D12Resource> texture,
    const DirectX::ScratchImage &mipImages,
    Microsoft::WRL::ComPtr<ID3D12Device> device,
    Microsoft::WRL::ComPtr<ID3D12GraphicsCommandList> commandList);`,
      choices: [
        "戻り値の中間Uploadバッファをコマンド実行完了まで保持しないと、GPUコピー前に解放され転送が壊れるため",
        "戻り値の Default ヒープ側 Texture2D リソースを保持しないと、SRV を作成した直後に描画テクスチャが消えるため",
        "戻り値を受け取らないと std::unique_ptr のデストラクタが走り、関数内の UpdateSubresources がスキップされるため",
        "戻り値が D3D12_RESOURCE_BARRIER 構造体のポインタであり、呼び出し側でリソース状態を戻すのに必須なため"
      ],
      answerIndex: 0,
      explanationSummary: "CPU→GPU転送用の中間バッファ（Uploadヒープ）を「コマンドリストをGPUが実行し終わるまで」生き残らせるための安全装置です。",
      explanationDetail: "`UploadTextureData()` はコマンドリストにコピー命令を積むだけで、その場で GPU 完了待ちをしません。そのため戻り値を捨てて即座に `ComPtr` が解放されると、GPUが不正なメモリを読むバグになります。`TextureManager` は `TextureData::intermediateResource` に保持して防いでいます。",
      interviewAnswer: "「DirectX 12ではコピーコマンド積載後、GPUが転送を終えるまでUploadヒープの中間リソースを生存させる必要があるため、呼び出し側での保持漏れをコンパイル警告で防ぐため [[nodiscard]] を付けています。」",
      refs: ["Engine/Resource/Texture/TextureLoader.h", "Engine/Resource/Texture/TextureLoader.cpp", "Engine/Graphics/TextureManager.h"]
    },
    {
      id: "u3-09",
      category: "unit3_dx12",
      difficulty: "practical",
      type: "pitfall",
      question: "`Skybox::Draw()` を呼んだ直後の描画処理で、呼び出し元がパイプラインステート（PSO）を再設定する必要があるのはなぜ？",
      code: null,
      hintFile: "Engine/Graphics/Skybox.cpp",
      codeHint: `commandList->SetGraphicsRootSignature(dxCommon->GetSkyboxRootSignature());
commandList->SetPipelineState(dxCommon->GetSkyboxPipelineState());
// ... DrawIndexedInstanced ...
// 終了時にRootSignatureは戻す（PSOは戻さない）:
commandList->SetGraphicsRootSignature(dxCommon->GetRootSignature());`,
      choices: [
        "Skybox::Draw() が末尾で RootSignature だけを通常用に復元し、PipelineState (PSO) は復元しない実装になっているため",
        "Skybox::Draw() が内部で ExecuteCommandLists() を呼んでコマンドリストを一度閉じてしまうため",
        "Skybox::Draw() が DepthStencilView を nullptr に切り替えて 2D 描画モードへ変更してしまうため",
        "Skybox::Draw() が SrvManager のディスクリプタヒープを nullptr に解除して描画を終えるため"
      ],
      answerIndex: 0,
      explanationSummary: "`Skybox` 専用の RootSignature と PSO に切り替えたあと、終わるときに RootSignature しか戻さないため、次のオブジェクト描画前に PSO を設定し直す必要があります。",
      explanationDetail: "実際に `TitleScene::Draw()` では `Skybox::Draw()` 後に明示的に `GetGraphicsPipelineState()` を戻しており、`GameScene::Draw()` でも `Skybox` の後に `ModelCommon::PreDraw()` を呼んでいます。また 2D 正射影時は `Skybox::Update()` がズーム率から擬似FOVと視差回転を計算する工夫も入っています。",
      interviewAnswer: "「Skybox描画時は専用のキューブマップ用PSOとRootSignatureに切り替えますが、Skybox::Draw終了後はRootSignatureのみ戻す構造のため、後続の3D描画前にModelCommonやシーン側で通常PSOを再バインドして管理しています。」",
      refs: ["Engine/Graphics/Skybox.cpp", "Project/Scenes/TitleScene.cpp"]
    },
    {
      id: "u3-10",
      category: "unit3_dx12",
      difficulty: "advanced",
      type: "design",
      question: "`Renderer::BeginShadowPass()` と `Model::Draw()` が連携してシャドウマップ描画を行う際、スキニングモデルで競合を防ぐために行っている処理は？",
      code: null,
      hintFile: "Engine/Resource/Model/Model.cpp",
      codeHint: `if (!Renderer::GetInstance()->IsShadowPass()) {
    if (activeTexture.ptr != 0) {
        commandList->SetGraphicsRootDescriptorTable(2, activeTexture);
    }
}`,
      choices: [
        "シャドウパス中はスロット 2 がスキニングパレット SRV 用になるため、Model::Draw() 側でアルベドテクスチャのセットをスキップする",
        "シャドウパス中はスキニング計算を GPU ではなく CPU 側の頂点座標書き換えに切り替え、スロット 2 を空けておく",
        "シャドウパス中はすべてのモデルのルートパラメータを 0 番の Transform CBV だけにし、スキニングモデルは影を出さない",
        "シャドウパス中もアルベドテクスチャをスロット 2 にバインドし、ピクセルシェーダーでアルファテストのみ実行する"
      ],
      answerIndex: 0,
      explanationSummary: "通常パスとシャドウパスで「ルートパラメータ 2 番の意味」が異なるため、`IsShadowPass()` を見てテクスチャセットを避けています。",
      explanationDetail: "シャドウマップ用ルートシグネチャは深度のみを描くため PS が `nullptr`（アルベド不要）で、`[0]=Transform`, `[1]=LightViewProj`, `[2]=SkinningPalette` というコンパクトな構成になっています。",
      interviewAnswer: "「シャドウパスではピクセルシェーダーを省きルートパラメータを最小化しているため、スロット2をスキニングパレット用に譲り、Model::Draw側でシャドウパス中のアルベドSRVバインドをスキップする制御を入れています。」",
      refs: ["Engine/Resource/Model/Model.cpp", "Engine/Renderer/Renderer.cpp", "Engine/Renderer/DirectXCommon/DirectXCommon.cpp"]
    },
    {
      id: "u3-11",
      category: "unit3_dx12",
      difficulty: "practical",
      type: "design",
      question: "`ShaderCompiler::CompileShader()` が 2 段階キャッシュ（メモリ＋ディスク `.dxil`）を使う際、`.hlsl` 本体だけでなく同フォルダの `.hlsli` 更新日時まで調べている理由は？",
      code: null,
      hintFile: "Engine/Core/Utility/ShaderCompiler.cpp",
      codeHint: `for (const auto& entry : std::filesystem::directory_iterator(hlslPath.parent_path(), ec)) {
    if (entry.is_regular_file(ec) && entry.path().extension() == L".hlsli") {
        auto t = entry.last_write_time(ec);
        if (!ec && t > latest) latest = t;
    }
}
// .dbg.dxil / .rel.dxil の更新日時と比較し、新しければ再コンパイル`,
      choices: [
        "共通ヘッダ(.hlsli)だけ修正した際にも古い .dxil キャッシュを誤って使わず、自動で再コンパイルさせるため",
        "同じフォルダ内の .hlsli をすべて 1 つの実行ファイルへリンク結合してから DXC へ渡す手順が必要なため",
        "Debug ビルド時は .dbg.dxil を使い、Release ビルド時も同じ .dbg.dxil を共有してディスク容量を減らすため",
        "メモリキャッシュには期限がないため、.hlsli が更新された瞬間だけ ShaderCompiler::ClearCache() を呼ぶため"
      ],
      answerIndex: 0,
      explanationSummary: "シェーダー本体（`.hlsl`）を触らず構造体定義などの `.hlsli` だけ直したときもキャッシュを自動無効化し、さらに Debug 用（`.dbg.dxil`）と最適化済み（`.rel.dxil`）でキャッシュを分けています。",
      explanationDetail: "初回の DXC コンパイルが重くても、2回目以降はディスクの `.dxil` から数ミリ秒でロードできるため起動時間が大幅に短縮されます。",
      interviewAnswer: "「ShaderCompilerにメモリとビルド構成別(.dbg/.rel.dxil)の2段階キャッシュを実装し、さらに.hlsliヘッダの更新日時も追跡して変更時のみ自動再コンパイルする安全な高速化を行いました。」",
      refs: ["Engine/Core/Utility/ShaderCompiler.cpp"]
    },

    // =========================================================================
    // Unit 4: 当たり判定・物理・入力の設計 (10問)
    // =========================================================================
    {
      id: "u4-01",
      category: "unit4_collision",
      difficulty: "practical",
      type: "design",
      question: "`CollisionManager::Update()` が意図的に空実装となっており、代わりに `GetCollidersInAABB()` を使う設計にしている理由はどれ？",
      code: null,
      hintFile: "Engine/Collision/CollisionManager.cpp",
      codeHint: `std::vector<ColliderComponent*> CollisionManager::GetCollidersInAABB(
    const AABB2D& aabb, uint32_t layerMask) const {
    std::vector<ColliderComponent*> result;
    for (auto* collider : colliders_) {
        if ((collider->GetLayerMask() & layerMask) == 0) continue;
        if (aabb.Intersects(collider->GetAABB())) result.push_back(collider);
    }
    return result;
}`,
      choices: [
        "静的ブロックの O(N^2) 総当たりを避け、プレイヤー側が必要な範囲とレイヤーだけ取得するため",
        "マルチスレッドで全コライダーを並列更新する処理が別のマネージャ側へ移動したため",
        "ColliderComponent に座標計算がなく、毎フレーム更新すると Transform と競合するため",
        "全ブロックが単一メッシュに統合済みで、個別の AABB 交差判定をする必要がないため"
      ],
      answerIndex: 0,
      explanationSummary: "動かないブロック同士まで総当たりする無駄な O(N²) 計算を避け、プレイヤーが周辺 AABB＋レイヤービットマスクで必要な相手だけを引く設計です。",
      explanationDetail: "さらにビットマスク（`kLayerBlock` 等）で絞り込めるため、プレイヤー周辺の足場・壁・コイン・危険ギミックだけをピンポイントで取得できます。",
      interviewAnswer: "「CollisionManagerでのO(N^2)総当たりを廃止し、移動主体であるプレイヤー側から周辺AABBとレイヤーマスクを指定して問い合わせるGetCollidersInAABB方式にして判定負荷を下げています。」",
      refs: ["Engine/Collision/CollisionManager.cpp", "Engine/Collision/CollisionManager.h"]
    },
    {
      id: "u4-02",
      category: "unit4_collision",
      difficulty: "basic",
      type: "design",
      question: "`ColliderComponent` の初期化・破棄と `CollisionManager` の登録管理を組み合わせたライフサイクル設計の利点はどれ？",
      code: null,
      hintFile: "Engine/Component/ColliderComponent.cpp",
      codeHint: `ColliderComponent::~ColliderComponent() {
    CollisionManager::GetInstance()->UnregisterCollider(this);
}
void ColliderComponent::Initialize() {
    CollisionManager::GetInstance()->RegisterCollider(this);
}`,
      choices: [
        "Initialize() で自動登録・デストラクタで自動解除することで、解放済みポインタがリストに残る事故を防ぐ",
        "Update() のたびに登録と解除を毎フレームやり直すことで、動的に生成されたオブジェクトを漏れなく追跡する",
        "GameObject::Draw() で描画されたコライダーだけを自動登録し、画面外のブロックはマネージャから除外する",
        "CollisionManager が std::shared_ptr で所有権を持つことで、GameObject 破棄後も当たり判定を保持し続ける"
      ],
      answerIndex: 0,
      explanationSummary: "「登録忘れ」や「オブジェクトを消したのにマネージャ側に死んだポインタが残るクラッシュ」をデストラクタ自動解除（RAII）で防いでいます。",
      explanationDetail: "`RegisterCollider` 内でも `std::find` で重複登録をガードしており、安全に運用できます。",
      interviewAnswer: "「ColliderComponentのInitializeで自動登録し、デストラクタで必ずUnregisterColliderを呼ぶRAII設計により、オブジェクト破棄時のダングリングポインタ参照を構造的に防いでいます。」",
      refs: ["Engine/Component/ColliderComponent.cpp", "Engine/Collision/CollisionManager.cpp"]
    },
    {
      id: "u4-03",
      category: "unit4_collision",
      difficulty: "practical",
      type: "design",
      question: "`PlayerPhysics::Update()` において、`PlayerCollisionSolver` が Y軸 → X軸 → トリガーの順で解決している技術的理由はどれ？",
      code: null,
      hintFile: "Project/Game2D/Player/PlayerPhysics.cpp",
      codeHint: `// 1. Y軸の移動と衝突解決 (着地・天井)
state.position_.y += moveDeltaY;
collisionSolver_.ResolveCollisionY(...);
// 2. X軸の移動と衝突解決 (壁)
state.position_.x += moveDeltaX;
collisionSolver_.ResolveCollisionX(...);
// 3. トリガー判定 (トゲ・コイン・ゴール)
collisionSolver_.SimulateCollisions(...);`,
      choices: [
        "先に Y 軸で着地位置を確定させてから X 軸を動かすことで、平らな床の継ぎ目に横方向で引っかかるのを防ぐ",
        "先に X 軸を解決すると重力加速度がゼロにリセットされるため、Y 軸の落下計算を必ず最初に完了させる必要がある",
        "トリガー判定を最初に実行するとコイン取得時のレイヤーマスク変更が衝突解決に間に合わず二重取得になるため",
        "Y 軸は動的床とのみ判定し、X 軸は静的壁とのみ判定する仕様のため、処理の依存関係上 Y から計算している"
      ],
      answerIndex: 0,
      explanationSummary: "2Dアクションで「床の上を走っているのに隣タイルの角に引っかかる」現象を防ぐため、上下（Y）→ 左右（X）の順に軸分離して押し戻します。",
      explanationDetail: "さらに壁張り付き状態で `ResolveStaticCollisionY` 中に着地したときは、即座にボディ下端の縮みを解除して `HitPart` を再構築する丁寧なエッジケース対応も行っています。",
      interviewAnswer: "「2Dタイルの継ぎ目引っかかりを防ぐため、移動と押し戻しをY軸（着地・天井）からX軸（壁）の順に分離解決し、確定後の座標でダメージやアイテムのトリガー判定を行っています。」",
      refs: ["Project/Game2D/Player/PlayerPhysics.cpp", "Project/Game2D/Player/Physics/PlayerCollisionSolver.cpp"]
    },
    {
      id: "u4-04",
      category: "unit4_collision",
      difficulty: "practical",
      type: "pitfall",
      question: "`PlayerCollisionSolver::SimulateCollisions()` が `block->IsHazard()`（危険ブロック）を判定する際に実装している「角かすり救済」の条件はどれ？",
      code: null,
      hintFile: "Project/Game2D/Player/Physics/PlayerCollisionSolver.cpp",
      codeHint: `float margin = ignoreCornerGraze ? 0.005f : normalMargin;
// ...
if (ignoreCornerGraze) {
    float overlapX = (std::min)(partAABB.right, blockAABB.right) - (std::max)(partAABB.left, blockAABB.left);
    float overlapY = (std::min)(partAABB.top, blockAABB.top) - (std::max)(partAABB.bottom, blockAABB.bottom);
    if (overlapX <= 0.02f && overlapY <= 0.02f) continue;
}`,
      choices: [
        "判定マージンを 0.005f に狭め、X・Y 双方のめり込み量が 0.02f 以下の微小な角接触はミス扱いにしない",
        "判定マージンを通常と同じ 0.02f に保ちつつ、プレイヤーがダッシュ中のみ危険ブロックとの交差判定をスキップする",
        "プレイヤーの headCollider_ だけ危険判定の対象外とし、bodyCollider_ が 50% 以上重なったときのみミスにする",
        "危険ブロックの AABB サイズを常に半分へ縮小した上で、さらに 1 フレーム前の座標と両方重なったときだけ反応させる"
      ],
      answerIndex: 0,
      explanationSummary: "見た目では避けられたのに角の数ピクセルにカスって即死するストレスをなくすため、マージン縮小＋微小角めり込み無視を組み合わせています。",
      explanationDetail: "通常ブロック（コインやゴール）は `0.02f` の少し広めのマージンで取りやすくし、トゲ等のハザードは `0.005f`＋角かすり無視で遊びやすくするという非対称なゲームフィール調整です。",
      interviewAnswer: "「プレイヤーの納得感を高めるため、コイン等は広めのマージンで拾いやすくしつつ、危険ギミックはマージンを0.005fへ狭めてX/Yとも0.02f以下の微小角接触を無視する救済ロジックを入れています。」",
      refs: ["Project/Game2D/Player/Physics/PlayerCollisionSolver.cpp"]
    },
    {
      id: "u4-05",
      category: "unit4_collision",
      difficulty: "practical",
      type: "pitfall",
      question: "`AABB2D` に定義された `Intersects()` と `IntersectsInclusive()` について、両者の境界条件の差と使い分けとして正しいものはどれ？",
      code: null,
      hintFile: "Engine/Core/Utility/AABB2D.h",
      codeHint: `bool Intersects(const AABB2D &other) const {
    return (right > other.left && left < other.right &&
            top > other.bottom && bottom < other.top);
}
bool IntersectsInclusive(const AABB2D &other) const {
    return !(right < other.left || left > other.right ||
             top < other.bottom || bottom > other.top);
}`,
      choices: [
        "Intersects は辺同士が接するだけなら false、IntersectsInclusive は接している状態も true（動く床の吸着等で使用）",
        "Intersects は接している状態も true を返し、IntersectsInclusive は回転を含む OBB 同士の判定時のみ使われる",
        "Intersects は 2D 座標(XY)のみを判定し、IntersectsInclusive は BoxCollider の Z 軸の厚みも含めて 3D 判定する",
        "Intersects は静的ブロック専用、IntersectsInclusive は 1 フレーム前の AABB と連結したスイープ判定専用のメソッドである"
      ],
      answerIndex: 0,
      explanationSummary: "めり込みだけ拾うのが `Intersects`（押し戻し等）、辺がピッタリ接している状態も拾うのが `IntersectsInclusive`（動く床の上に乗っているか等）です。",
      explanationDetail: "着地後のプレイヤーの足元（`bottom`）と床の上面（`top`）は数値的に同じ値になるため、境界を含めない `Intersects` だと「乗っているはずなのに非接触」になってしまいます。",
      interviewAnswer: "「厳密な重なり判定のIntersectsと境界接触を含むIntersectsInclusiveの2種を用意し、通常衝突の解決と、辺が一致した状態で追従させたい動く床の接地判定で使い分けています。」",
      refs: ["Engine/Core/Utility/AABB2D.h", "Project/Game2D/Player/Physics/PlayerCollisionSolver.cpp"]
    },
    {
      id: "u4-06",
      category: "unit4_collision",
      difficulty: "practical",
      type: "pitfall",
      question: "`CoinBlock::OnCollision()` で取得済みコインの再判定を止めるため、`SetEnabled(false)` ではなく `SetLayerMask(0)` を使っている理由はどれ？",
      code: null,
      hintFile: "Project/Game2D/Blocks/BaseBlock/CoinBlock.cpp",
      codeHint: `if (auto* cc = gameObject_->GetComponent<BoxColliderComponent>()) {
    cc->SetLayerMask(0); // Reset() 時に kLayerBlock へ戻す
}`,
      choices: [
        "CollisionManager::GetCollidersInAABB() が IsEnabled() を見ず GetLayerMask() だけでフィルタリングしているため",
        "SetEnabled(false) を呼ぶと CoinBlock の Update() も停止してしまい、取得時のフェードアニメーションが止まるため",
        "SetEnabled(false) は BoxColliderComponent をマネージャから完全解除するため、Reset() で再登録できなくなるため",
        "LayerMask を 0 にしておくと、PlayerCollisionSolver が自動的にコイン取得エフェクトを再生する設計になっているため"
      ],
      answerIndex: 0,
      explanationSummary: "`GetCollidersInAABB()` は `IsEnabled()` をチェックしない（`Draw3D()` でのワイヤー描画にのみ使われる）ため、当たり判定を切るには `SetLayerMask(0)` が確実です。",
      explanationDetail: "そしてステージやり直しや `Reset()` 時には `SetLayerMask(kLayerBlock)` に戻すだけで、オブジェクトを再生成せず軽量に再利用できます。",
      interviewAnswer: "「GetCollidersInAABBはレイヤーマスクとのビット論理積で判定対象を絞っているため、コイン取得後はLayerMaskを0にして判定から外し、Reset時にkLayerBlockへ戻すことで再生成なしで再利用しています。」",
      refs: ["Project/Game2D/Blocks/BaseBlock/CoinBlock.cpp", "Engine/Collision/CollisionManager.cpp"]
    },
    {
      id: "u4-07",
      category: "unit4_collision",
      difficulty: "basic",
      type: "design",
      question: "`PlayerInput` が `KeyboardInput` と `GamepadInput` の両方から入力を集約して `InputState` 構造体を組み立てる設計上のメリットは？",
      code: null,
      hintFile: "Project/Game2D/Player/PlayerInput.h",
      codeHint: `struct InputState {
    float moveX = 0.0f;
    float moveY = 0.0f;
    bool isJumpPressed = false;
    bool isJumpHeld = false;
    bool isJumpReleased = false;
    bool isDashPressed = false;
    bool isClingHeld = false;
};`,
      choices: [
        "移動・ジャンプ等の物理ロジックを特定キー番号やデバイスAPI（DirectInput/XInput）から完全に切り離せる",
        "キーボードとゲームパッドのボタンを同時に押したとき、入力値が加算されて 2 倍の速度で移動・ジャンプできる",
        "GamepadInput を直接呼ばずに済むため、リプレイ再生中に DirectInput のデバイス接続を毎フレーム切断できる",
        "PlayerMovement や PlayerJump のクラスを別のスレッドへ移して、ウィンドウフォーカス外でも操作を受け付けられる"
      ],
      answerIndex: 0,
      explanationSummary: "「どのボタンか」ではなく「ジャンプしたいのか／右に行きたいのか」という行動単位（`InputState`）へ変換することで、物理コードの依存を減らします。",
      explanationDetail: "また `GamepadInput` 自体が XInput と DirectInput8 のデュアルバックエンドに対応しているため、コントローラの種類を問わず `PlayerInput` 側で統一して扱えます。",
      interviewAnswer: "「KeyboardInputとGamepadInputの生入力をPlayerInputで行動ベースのInputStateへ抽象化することで、物理ロジックがデバイスAPIやキー割り当てに依存しない構造にしています。」",
      refs: ["Project/Game2D/Player/PlayerInput.h", "Project/Game2D/Player/PlayerInput.cpp", "Engine/Input/GamepadInput.h"]
    },
    {
      id: "u4-08",
      category: "unit4_collision",
      difficulty: "practical",
      type: "pitfall",
      question: "リプレイ再生中（`keyboard->IsReplayMode() == true`）に `PlayerInput::Update()` が行っている入力混入対策はどれ？",
      code: null,
      hintFile: "Project/Game2D/Player/PlayerInput.cpp",
      codeHint: `bool isReplayMode = keyboard->IsReplayMode();
// ... キーボード入力読取 ...
if (!isReplayMode && gamepad->IsConnected()) {
    // パッドのアナログスティック・ボタン入力を合成
}`,
      choices: [
        "リプレイモード中は接続中の物理ゲームパッドからの入力合成をスキップし、注入済みキー状態のみを参照する",
        "リプレイモード中はキーボード入力もすべて無視し、ReplayManager から PlayerPhysics の座標を直接書き換える",
        "リプレイモード開始時に GamepadInput::Finalize() を呼んでコントローラを解放し、再生終了後に再初期化する",
        "ゲームパッド入力が閾値 0.5f を超えた場合のみ優先し、即座にリプレイ再生を停止して通常操作へ切り替える"
      ],
      answerIndex: 0,
      explanationSummary: "再生中に手元のコントローラがわずかに傾いていても、ゲームパッド側の入力を完全に無視してリプレイ再現性を守っています。",
      explanationDetail: "さらに `KeyboardInput::Update()` 側も `isReplayMode_` が true のときは DirectInput のポーリングを止め、`SetReplayKeyStates()` で注入されたキー配列をそのまま維持します。",
      interviewAnswer: "「リプレイ再生中はKeyboardInputのDirectInputポーリングを停止して仮想キー状態を注入し、さらにPlayerInput側で物理ゲームパッドの入力合成を遮断することで割り込みを防いでいます。」",
      refs: ["Project/Game2D/Player/PlayerInput.cpp", "Engine/Input/KeyboardInput.cpp"]
    },
    {
      id: "u4-09",
      category: "unit4_collision",
      difficulty: "practical",
      type: "pitfall",
      question: "`Engine/Platform/Window.cpp` と `KeyboardInput.cpp` が CapsLock や IME（日本語入力）の誤爆を防ぐために実装している仕組みはどれ？",
      code: null,
      hintFile: "Engine/Platform/Window.cpp",
      codeHint: `// LowLevelKeyboardProc (WH_KEYBOARD_LL):
if (fgWnd == s_Hwnd_ || IsChild(s_Hwnd_, fgWnd)) {
    if (vk == VK_CAPITAL || vk == VK_IME_ON || vk == VK_KANA /* ... */) {
        return 1; // ブロック
    }
}`,
      choices: [
        "自ウィンドウ最前面時のみ低レベルフックで遮断し、IME無効化と配列クリアも併用する",
        "起動直後にレジストリのキー配列を書き換え、終了時のデストラクタで元へ復元する",
        "WM_KEYDOWN のみ ImGui へ渡さず破棄し、DirectInput 側の取得値はそのまま使う",
        "該当キー押下フレームだけ timeScale_ を 0 にして、ゲーム側の入力反応を止める"
      ],
      answerIndex: 0,
      explanationSummary: "他アプリ操作中は邪魔しないよう「自ウィンドウが最前面のとき限定」の低レベルフック＋`ImmAssociateContext(hwnd, nullptr)`＋DirectInput配列上の該当キー0クリアという3段構えの対策です。",
      explanationDetail: "アクションゲーム中に半角/全角や CapsLock を押して入力が効かなくなるのは PC ゲームで頻発するストレス要因のため、プラットフォーム層と入力層の双方で丁寧に潰しています。",
      interviewAnswer: "「ゲーム中のIME誤起動を防ぐため、フォーカス時のIME無効化に加え、自ウィンドウアクティブ時のみ低レベルキーボードフックで関連キーを遮断し、入力配列側でも明示的にクリアする多層対策を行っています。」",
      refs: ["Engine/Platform/Window.cpp", "Engine/Input/KeyboardInput.cpp"]
    },
    {
      id: "u4-10",
      category: "unit4_collision",
      difficulty: "practical",
      type: "design",
      question: "`Player2D` が `bodyCollider_` と `headCollider_` の2つの `BoxColliderComponent` を持ち、`PlayerCollisionSolver` で部位設定（`HitPart`）を分けている理由は？",
      code: null,
      hintFile: "Project/Game2D/Player/Physics/PlayerCollisionSolver.cpp",
      codeHint: `// parts[0] (body):
parts[0].allowWallTouch = true;
parts[0].allowOneWayStand = true;
// parts[1] (head):
parts[1].allowWallTouch = false;
parts[1].allowOneWayStand = false;`,
      choices: [
        "壁張り付き時の姿勢に合わせたサイズ・位置調整と、壁掴み・すり抜け床着地を体部位のみに限定する制御のため",
        "bodyCollider_ を静的ブロック専用、headCollider_ を動く床専用の判定にして計算コストを半分に分けるため",
        "一方通行床の下から頭がぶつかった際に、headCollider_ のみ天井衝突扱いにして上へ突き抜けないようにするため",
        "bodyCollider_ は Y 軸移動解決時のみ使用し、headCollider_ は X 軸移動解決時のみ使用するルールになっているため"
      ],
      answerIndex: 0,
      explanationSummary: "壁に掴まった瞬間に頭が壁と重なったり、頭だけで一方通行床に乗ってしまったりしないよう、部位ごとに役割フラグを持たせています。",
      explanationDetail: "さらに `Player2D::Draw()` 内の `SyncCollider()` で計算済み AABB を `SetCustomAABB()` へ渡すことで、デバッグワイヤーフレーム表示（黄／マゼンタ）ともズレなく一致させています。",
      interviewAnswer: "「プレイヤー判定を体と頭の2部位に分け、壁張り付き姿勢に応じたオフセット調整や、壁接触・一方通行床の着地を体側のみ許可するなど、アクションの自然さを重視した判定設計にしています。」",
      refs: ["Project/Game2D/Player/Physics/PlayerCollisionSolver.cpp", "Project/Game2D/Player/Player2D.cpp"]
    },

    // =========================================================================
    // Unit 5: パーティクル・エフェクト・サウンド (10問)
    // =========================================================================
    {
      id: "u5-01",
      category: "unit5_effect",
      difficulty: "practical",
      type: "design",
      question: "`GPUParticleEmitter` におけるパーティクルのシミュレーションと GPU 描画パイプラインの実際の構成として正しいものはどれ？",
      code: null,
      hintFile: "Engine/Effect/GPUParticle/GPUParticleEmitter.cpp",
      codeHint: `// Update(): CPU配列 particles_ の位置・速度・色・寿命を計算
// TransferToGPU(): mappedInstancingData_[i] へ WVP, World, color を書き込み
// Draw():
commandList->SetGraphicsRootDescriptorTable(1, instancingSrvHandleGPU_);
commandList->DrawInstanced(6, numActiveParticles_, 0, 0);`,
      choices: [
        "CPU で全粒子の物理更新を行い、毎フレーム StructuredBuffer (SRV) へ転送してインスタンシング描画する",
        "Compute Shader の Dispatch() で RWStructuredBuffer (UAV) 上の粒子を更新し、そのまま間接描画する",
        "Geometry Shader へ 1 粒子 1 点の頂点バッファを送り、シェーダー内でビルボードの 4 頂点へ展開して描画する",
        "CPU で物理更新したあと粒子ごとに定数バッファを割り当て、アクティブ数ぶん DrawIndexedInstanced をループ呼びする"
      ],
      answerIndex: 0,
      explanationSummary: "名前は `GPUParticle` ですが実体は Compute/UAV ではなく「**CPU シミュレーション ＋ `StructuredBuffer` による GPU ハードウェアインスタンシング**」です。",
      explanationDetail: "Compute Shader にしない分、C++ 側の `Strategy` やイベント（バースト・公転・オーラ制御）と密に連携しやすく、それでいてドローコールはエミッターあたり1回に抑えられる実用的な構成です。",
      interviewAnswer: "「パーティクルの生成や軌道計算はC++側の柔軟なシステムで処理し、全粒子データをStructuredBuffer(SRV)にまとめてハードウェアインスタンシングで一括描画することでドローコールを最小限に抑えています。」",
      refs: ["Engine/Effect/GPUParticle/GPUParticleEmitter.cpp", "resources/shaders/Particle.VS.hlsl"]
    },
    {
      id: "u5-02",
      category: "unit5_effect",
      difficulty: "basic",
      type: "code",
      question: "`GPUParticleEmitter::Update()` で寿命が尽きたパーティクルを `std::vector` から取り除く際、`erase()` の代わりに使われている手法は？",
      code: null,
      hintFile: "Engine/Effect/GPUParticle/GPUParticleEmitter.cpp",
      codeHint: `if (p.currentTime >= p.lifeTime) {
    particles_[i] = particles_[numActiveParticles_ - 1];
    numActiveParticles_--;
    continue;
}`,
      choices: [
        "O(1) の swap-and-pop（末尾の生存要素を空き位置へ上書きしてアクティブ数だけをデクリメントする）",
        "alive フラグを false に書き換えておいて、10 秒ごとに std::remove_if でまとめて配列を縮める",
        "std::list へデータ構造を変更し、イテレータ削除による O(1) ノード解放とメモリ断片化回避を行う",
        "削除されたインデックス番号をフリーリストのキューに積み、次の SpawnParticle() 時まで配列を詰めずに待つ"
      ],
      answerIndex: 0,
      explanationSummary: "配列の途中を消して後ろを全部前詰めする O(N) コストをなくすため、末尾の生存パーティクルを持ってきて数だけ 1 減らします。",
      explanationDetail: "注意すべき実装ディテールとして、上書きした新しい `particles_[i]` も同じフレーム内で更新する必要があるため、削除時はループ変数 `i` を進めず `continue` している点がポイントです。",
      interviewAnswer: "「寿命切れパーティクルの削除には配列シフトが発生するeraseを使わず、末尾要素で上書きしてアクティブカウンタを減らすO(1)のswap-and-popを採用し、大容量時のCPU負荷を軽減しています。」",
      refs: ["Engine/Effect/GPUParticle/GPUParticleEmitter.cpp"]
    },
    {
      id: "u5-03",
      category: "unit5_effect",
      difficulty: "practical",
      type: "design",
      question: "`GPUParticleEmitter` が `IBillboardStrategy` と `ISpawnShapeStrategy` において Strategy パターンを採用し、それぞれ 1 フレームにどう呼び出している？",
      code: null,
      hintFile: "Engine/Effect/GPUParticle/IBillboardStrategy.h",
      codeHint: `// 1. ループの前にフレームに1回だけ呼ぶ準備処理
virtual void Prepare(const Matrix4x4& cameraMatrix) {}
// 2. パーティクル1粒ごとの行列を計算して返す
virtual Matrix4x4 CalculateStateMatrix(
    const Matrix4x4& localMat, const Vector3& scale,
    const Vector3& velocity, float stretchFactor) const = 0;`,
      choices: [
        "形状計算5種・ビルボード4種をポリモーフィックに差し替え、Prepare() でカメラ行列計算をフレーム1回に抑える",
        "パーティクル 1 粒ごとに Prepare() と CalculateStateMatrix() を連続呼び出しして、毎回カメラ行列から逆行列を作る",
        "Strategy 基底クラスを std::variant に置き換えて、Draw() 内の switch 文で全パターンの行列計算を直列実行する",
        "発生形状のみ Strategy クラスに分離し、ビルボード回転（AllAxis / YAxis / Stretch）は頂点シェーダー内のみで計算する"
      ],
      answerIndex: 0,
      explanationSummary: "アルゴリズムを Strategy で差し替えられるようにしつつ、カメラ行列を使うビルボード準備はループ前の `Prepare()` 1回だけに済ませています。",
      explanationDetail: "何千粒も回すループの中で毎回 `atan2` やカメラ行列の乗算をするのは無駄なので、`Prepare()` と `CalculateStateMatrix()` にライフサイクルを分けることで保守性と速度を両立しています。",
      interviewAnswer: "「スポーン形状とビルボード処理をStrategyパターンで分離しつつ、ビルボード用のカメラ基準行列はループ前のPrepare()で1フレーム1回だけ事前計算することで、拡張性と計算効率を両立しています。」",
      refs: ["Engine/Effect/GPUParticle/IBillboardStrategy.h", "Engine/Effect/GPUParticle/ISpawnShapeStrategy.h", "Engine/Effect/GPUParticle/GPUParticleEmitter.cpp"]
    },
    {
      id: "u5-04",
      category: "unit5_effect",
      difficulty: "practical",
      type: "pitfall",
      question: "`GPUParticleSystem` でエフェクトを滑らかに止めたりループさせたりするために実装されている `SetEmitting(false)` と `OnLoopCycle()` の挙動は？",
      code: null,
      hintFile: "Engine/Effect/GPUParticle/GPUParticleEmitter.cpp",
      codeHint: `void GPUParticleEmitter::OnLoopCycle() {
    if (!data_.isLoop) return;
    systemTime_ = 0.0f;
    spawnTimer_ = 0.0f;
    std::fill(burstTriggered_.begin(), burstTriggered_.end(), false);
    // 注: numActiveParticles_ はリセットせず生存粒子をそのまま活かす
}`,
      choices: [
        "SetEmitting(false) は新規生成のみ止め、OnLoopCycle() も生存中粒子を消さずタイマーとバーストのみリセットする",
        "SetEmitting(false) で即座に全粒子の描画を止め、OnLoopCycle() で numActiveParticles_ を 0 に戻して再初期化する",
        "SetEmitting(false) は既存粒子の寿命を 0.1 秒に短縮し、OnLoopCycle() は前の周回の粒子をすべてコピーして 2 倍にする",
        "ループ終了時に必ず Stop() が自動呼び出しされるため、OnLoopCycle() は非ループ設定のワンショットエフェクト専用である"
      ],
      answerIndex: 0,
      explanationSummary: "どちらも「今すでに画面に出ている粒子をブツッと消さずに寿命まで活かし切る」ための制御です。",
      explanationDetail: "`PlayerVisuals` でもダッシュ可能な間だけ `SetEmitting(true)` にし、不可になったら `false` に切り替えて、最後の1粒が消えるまで描画を続けています。",
      interviewAnswer: "「エフェクトの途切れを防ぐため、停止時はSetEmitting(false)で新規生成だけを止め、ループ境界のOnLoopCycleでも生存粒子の配列をクリアせず寿命まで自然消滅させる設計にしています。」",
      refs: ["Engine/Effect/GPUParticle/GPUParticleEmitter.cpp", "Project/Game2D/Player/PlayerVisuals.cpp"]
    },
    {
      id: "u5-05",
      category: "unit5_effect",
      difficulty: "practical",
      type: "design",
      question: "`GPUParticleSystem` の `solo` / `mute` 制御について、更新・描画時の挙動と JSON シリアライズ上の扱いはどれ？",
      code: null,
      hintFile: "Engine/Effect/GPUParticle/GPUParticleSystem.cpp",
      codeHint: `bool anySolo = false;
for (const auto& emitter : emitters_) {
    if (emitter->GetData().solo) { anySolo = true; break; }
}
// anySolo == true なら solo が立っているエミッターのみ Update / Draw`,
      choices: [
        "1つでも solo が true なら solo エミッターのみ更新・描画し、solo/mute は編集用のため JSON 保存対象外とする",
        "solo が true のエミッターは最後に優先描画され、solo と mute の設定は両方とも JSON ファイルへ永続保存される",
        "solo は Draw() のみ対象を絞り込み、Update() のタイマー進行は mute を含めて全エミッター共通で進み続ける",
        "solo を有効にすると他のエミッターの enabled フラグが自動的に false へ書き換わり、手動で戻すまで鳴らない"
      ],
      answerIndex: 0,
      explanationSummary: "複合エフェクト調整時のプレビュー用スイッチとして DAW 的な Solo/Mute を備え、書き出した本番用 JSON には一時状態を混ぜない設計です。",
      explanationDetail: "もし `solo` や `mute` まで JSON に保存してしまうと、「テスト中に1個だけ Solo にして保存したら本番ゲームでも他の粒子が出なくなった！」という事故が起きるため、保存対象外にするのは賢い配慮です。",
      interviewAnswer: "「複合パーティクルの調整用としてDAW風のSolo/Mute機能を備えつつ、本番データへの誤反映を防ぐためSolo/Mute状態はJSONシリアライズから除外する安全設計にしています。」",
      refs: ["Engine/Effect/GPUParticle/GPUParticleSystem.cpp", "Engine/Effect/GPUParticle/GPUParticleData.h"]
    },
    {
      id: "u5-06",
      category: "unit5_effect",
      difficulty: "practical",
      type: "design",
      question: "`DashDistortionEffect` が 3D ワールド空間でのダッシュ発生を画面のポストエフェクトとして歪ませるまでのデータ変換の流れはどれ？",
      code: null,
      hintFile: "Project/Effect/BaseEffect/DashDistortionEffect.cpp",
      codeHint: `// World座標(または追従中のプレイヤー座標)を ViewProjection でスクリーンUVへ投影
Vector2 uv = WorldToUV(worldCenter, viewProjection);
// DirectXCommon の定数バッファ(最大 kMaxDistortionWaves = 4)へ書き込み
params->waves[i].center[0] = uv.x;
params->waves[i].center[1] = uv.y;
params->waves[i].radius = radius;`,
      choices: [
        "ワールド座標をスクリーンUVへ投影し、イーズアウト半径と減衰強度を DirectXCommon の DistortionParams (最大4波) へ送る",
        "カメラ前方に球体プリミティブを生成し、法線マップを使って背景の RenderTexture をフォワードレンダリングで屈折させる",
        "プレイヤーの移動速度ベクトルを DirectXCommon の RadialBlur パラメータへ流し込み、画面中心を起点に放射状ブラーを掛ける",
        "ダッシュ開始位置のブロック群の頂点バッファを CPU で揺らし、色収差用に RGB 別々の 3 回のドローコールを発行する"
      ],
      answerIndex: 0,
      explanationSummary: "3D座標をスクリーン上の `[0, 1]` UV 座標へ変換してポストエフェクトの配列（最大4波）へ渡し、リング状の屈折＋色収差を出します。",
      explanationDetail: "イーズアウト（3次）で波紋半径が素早く広がり、2次減衰で強度がフェードアウトします。プレイヤー追従フラグも備えており、移動中のダッシュにも追随できます。",
      interviewAnswer: "「3Dのダッシュ発生地点をビュー・プロジェクション変換でスクリーンUVへ投影し、最大4波まで同時制御できるポストエフェクト定数バッファへ渡して、画面空間の歪みと色収差を描画しています。」",
      refs: ["Project/Effect/BaseEffect/DashDistortionEffect.cpp", "Engine/Renderer/DirectXCommon/DirectXCommon.h"]
    },
    {
      id: "u5-07",
      category: "unit5_effect",
      difficulty: "practical",
      type: "design",
      question: "`ParticleCommon::GetOrCreatePipelineState()` がカスタムシェーダー（発光・ディゾルブ等）とブレンドモードの組み合わせを管理する方式はどれ？",
      code: null,
      hintFile: "Engine/Effect/ParticleCommon.cpp",
      codeHint: `ParticlePipelineKey key{ vsPath, psPath, blendMode };
auto it = psoCache_.find(key);
if (it != psoCache_.end()) return it->second.Get();
// shaderBlobCache_ でブロブ再利用しつつ新規PSO生成。失敗時は pipelineStates_[blendMode] へフォールバック`,
      choices: [
        "(VSパス, PSパス, BlendMode) をキーにブロブと PSO をキャッシュし、失敗時は既定 PSO へフォールバックする",
        "アプリ起動時に resources/shaders 内の全 HLSL ファイルを総当たりでコンパイルし、配列へ事前登録する",
        "BlendMode ごとに 6 本の PSO だけを持ち、カスタムシェーダー指定時は一時的に SpriteCommon の PSO を借用する",
        "シェーダーパスが変更されたフレームだけ GPU デバイスを再初期化し、すべての古い PSO を破棄して作り直す"
      ],
      answerIndex: 0,
      explanationSummary: "使う組み合わせだけオンデマンドにコンパイル＆キャッシュし、もしシェーダーコンパイルに失敗しても既定 PSO に戻して落ちない構造です。",
      explanationDetail: "また `ReloadShaders()` を呼べばキャッシュをクリアして再コンパイルできるため、開発中のシェーダー調整にも対応できます。",
      interviewAnswer: "「VS・PSパスとBlendModeの組をキーにシェーダーブロブとPSOをオンデマンドキャッシュし、エラー時はデフォルトPSOへフォールバックする仕組みで、安全かつ高速な表現切替を実現しています。」",
      refs: ["Engine/Effect/ParticleCommon.h", "Engine/Effect/ParticleCommon.cpp"]
    },
    {
      id: "u5-08",
      category: "unit5_effect",
      difficulty: "practical",
      type: "pitfall",
      question: "`AudioManager` が XAudio2 のボイス破棄および終了処理（`Finalize()`）において必ず守っている手順と理由はどれ？",
      code: null,
      hintFile: "Engine/Resource/Audio/AudioManager.h",
      codeHint: `struct SourceVoiceDeleter {
    void operator()(IXAudio2SourceVoice* p) const {
        if (p) p->DestroyVoice(); // Release()ではなくDestroyVoice()を呼ぶ
    }
};
// Finalize(): 全ボイス解放 → soundDatas_.clear() → masterVoice_.reset() → MFShutdown() → xAudio2_.Reset()`,
      choices: [
        "Release() ではなく DestroyVoice() で破棄し、masterVoice_ を xAudio2_ 本体の解放より先に破棄する",
        "xAudio2_->Reset() を最初に呼んで全音声スレッドを止めたあと、各 SourceVoice に対して Release() を呼ぶ",
        "MasteringVoice は COM 自動管理に任せて破棄せず、再生終了済み SourceVoice だけ Update() で Release() する",
        "Media Foundation の MFShutdown() を Finalize() 先頭で呼んだあと、XAudio2 のデバイスを最後に DestroyVoice() する"
      ],
      answerIndex: 0,
      explanationSummary: "XAudio2 のボイスは COM の `Release()` ではなく専用メソッド `DestroyVoice()` で解放する必要があり、親である `xAudio2_` より先に `masterVoice_` を消す順序が必須です。",
      explanationDetail: "これを `unique_ptr` のカスタムデリータ（`SourceVoiceDeleter` / `MasteringVoiceDeleter`）に閉じ込めることで、コンテナからの削除時や終了時の解放漏れをなくしています。",
      interviewAnswer: "「XAudio2のボイスはCOMのRelease()ではなくDestroyVoice()による破棄と本体より先の解放が必須なため、unique_ptrのカスタムデリータと明示的なFinalize順制御で安全性を担保しています。」",
      refs: ["Engine/Resource/Audio/AudioManager.h", "Engine/Resource/Audio/AudioManager.cpp"]
    },
    {
      id: "u5-09",
      category: "unit5_effect",
      difficulty: "practical",
      type: "pitfall",
      question: "`AudioManager::SetBGMPlaybackAllowed(false)`（エディタ停止中のミュート状態）のときにシーンが `PlayBGM()` を呼ぶと内部では何が起きる？",
      code: null,
      hintFile: "Engine/Resource/Audio/AudioManager.cpp",
      codeHint: `requestedBGMs_[filename] = { loop, volume };
if (isBgmPlaybackAllowed_) {
    StartBGMVoice(filename, loop, volume);
}
// SetBGMPlaybackAllowed(true) 時に requestedBGMs_ を一斉再生`,
      choices: [
        "requestedBGMs_ に曲・音量・ループ設定を保持しておき、許可フラグが true になった瞬間に即座に再生開始する",
        "再生要求をキューに積まず即座に破棄するため、エディタで Play ボタンを押しても途中から BGM が鳴らない",
        "SourceVoice を作成して音量 0.0f で裏で無音再生し続け、許可フラグが true になったら SetVolume() で音量を戻す",
        "単発 SE 用の playingVoices_ リストへ一時退避し、再生許可と同時に bgmVoices_ へ所有権をムーブして鳴らす"
      ],
      answerIndex: 0,
      explanationSummary: "再生したい曲の「リクエスト状態」だけを覚えておき、再生許可の切り替えに応じてボイスを生成・破棄する仕組みです。",
      explanationDetail: "さらに同じ曲がすでに再生中なら頭出しをやり直さず音量だけ更新（`SetVolume`）する配慮も入っています。",
      interviewAnswer: "「AudioManager側で要求BGM情報(requestedBGMs_)を保持し、エディタ停止中はボイスのみ破棄して再生開始時に自動復元する設計にすることで、シーン側のコードをエディタ状態から分離しています。」",
      refs: ["Engine/Resource/Audio/AudioManager.h", "Engine/Resource/Audio/AudioManager.cpp"]
    },
    {
      id: "u5-10",
      category: "unit5_effect",
      difficulty: "practical",
      type: "design",
      question: "`GameEffectManager` が雪パーティクルをステージ全体ではなくカメラ視界に合わせて降らせる際に採用している座標・方向設定はどれ？",
      code: null,
      hintFile: "Project/Game2D/Effect/GameEffectManager.cpp",
      codeHint: `float halfW = 10.0f;
if (camera && camera->IsOrthographic()) {
    halfW = camera->GetOrthoWidth() * 0.5f;
}
snowParticle_->SetPosition({ camPos.x + halfW, camPos.y, 0.0f });
snowParticle_->Update(deltaTime);`,
      choices: [
        "カメラ中心から正射影半幅(halfW)だけ右端へ寄せた位置に追従させ、横風(-X方向)へ雪を放出している",
        "プレイヤーの現在位置から上空 +10.0f に追従させ、重力のみで真下(-Y方向)へ雪を落とし続けている",
        "マップ全体の横幅に合わせた巨大 Box スポーンを原点に固定し、カメラ外の粒子はフラスタムカリングで飛ばしている",
        "スクリーン座標空間の Sprite アニメーションとして 2D レイヤーに描画し、カメラ移動量に合わせて UV スクロールしている"
      ],
      answerIndex: 0,
      explanationSummary: "「カメラ右端にスポーンボックスを置いて左向きに吹かせる」ことで、上限500粒のまま画面内が常に雪で満たされるようにしています。",
      explanationDetail: "ゲーム画面の見た目を変えずにパーティクル総数を抑えるための、実戦的な最適化テクニックです。",
      interviewAnswer: "「雪エフェクトはステージ全幅へ放出すると粒子数が膨大になるため、カメラの正射影半幅分だけ右端にエミッターを追従させて左方向へ流すことで、少ない粒子数で高い画面密度を保っています。」",
      refs: ["Project/Game2D/Effect/GameEffectManager.cpp", "resources/json/shared/Particle/snow.json"]
    },
    {
      id: "u5-11",
      category: "unit5_effect",
      difficulty: "practical",
      type: "design",
      question: "シーン遷移や死亡演出を担う `FadePresetManager` / `FadeController` が、従来の単色フェードから大幅に表現力を高められた理由は？",
      code: null,
      hintFile: "Engine/Effect/Fade/FadePreset.h",
      codeHint: `enum class FadeType { SolidColor = 0, Iris, Wipe, ClockWipe, BlockDissolve, Count };
enum class FadePickMode { Sequential = 0, Random, First };
// EasingType (19種) を FadeOut/In 別に設定し、Tag ("Scene", "Death") ごとにピック`,
      choices: [
        "5種のシェーダー表現・19種イージング・用途タグ別プリセットを JSON 化し、FadeEditor から調整できるため",
        "シーンごとに専用の C++ クラスを継承してフェード描画のシェーダーコードを毎回手書きする構成にしたため",
        "既存の PostEffectEditor と同じバッファを共有し、ゲーム画面の RGB を CPU で 1 ピクセルずつ書き換えているため",
        "プレイヤー死亡時のみ MP4 のトランジション動画をデコードして再生し、シーン遷移時は黒板ポリを表示しているため"
      ],
      answerIndex: 0,
      explanationSummary: "アイリス・ワイプ・時計回り・ブロックディゾルブの 5 種×19 種イージングをプリセットデータ化し、用途タグ（`\"Scene\"` / `\"Death\"`）ごとに順番やランダム再生までできます。",
      explanationDetail: "`onMidpoint` コールバックが「画面が完全に閉じた瞬間（Hold 直前）」に 1 回だけ確実に発火するため、裏でのシーン切り替えやリスポーン処理とも綺麗に連携します。",
      interviewAnswer: "「5種のフェードシェーダーと19種のイージングをプリセットJSON化し、タグ単位のローテーション再生や中間地点コールバックを備えたFadeControllerと専用FadeEditorを構築しました。」",
      refs: ["Engine/Effect/Fade/FadePreset.h", "Engine/Effect/Fade/FadeController.cpp", "Engine/Core/Utility/Easing.h", "Engine/Editor/FadeEditor/FadeEditor.h"]
    },

    // =========================================================================
    // Unit 6: 自作エディタ・リプレイ・AI自動テスト (10問)
    // =========================================================================
    {
      id: "u6-01",
      category: "unit6_editor",
      difficulty: "basic",
      type: "design",
      question: "`Editor/` 配下のうち、`Model3DEditorContext`・`LightEditor`・`PostEffectEditor` がクラス全体を `#ifdef USE_IMGUI` で囲んで**いない**理由は？",
      code: null,
      hintFile: "Engine/Editor/PostEffectEditor/PostEffectEditor.h",
      codeHint: `class PostEffectEditor {
public:
    void ApplyToDirectXCommon(); // 全ビルド共通で実行可能
    void LoadFromFile(const std::string& path);
#ifdef USE_IMGUI
    void DrawHierarchy();
    void DrawUI(bool* pOpen);
#endif
};`,
      choices: [
        "Release ビルドでも同じ JSON を読み込んで、配置モデル・ライト・ポストエフェクトをそのままゲームに反映するため",
        "これらのクラスは内部で ImGui ライブラリを一切使用せず、すべて DirectX の 2D スプライトだけで UI を描いているため",
        "WindowsApplication が起動時にこれら 3 クラスのサイズを sizeof で固定計算しており、マクロで消すとリンクエラーになるため",
        "Debug ビルドと Development ビルドの間でのみデータを共有し、Release ビルドでは空のダミークラスとして動作させるため"
      ],
      answerIndex: 0,
      explanationSummary: "「UIを描く部分（`DrawUI` 等）だけ `#ifdef USE_IMGUI` で消し、データ読込と適用処理は Release にも残す」ことで、エディタで作った画作りを製品版へそのまま持ち込めます。",
      explanationDetail: "ツールとランタイムのデータ読み込み口を1つに共通化できるため、Debug と Release で見た目が食い違う問題を防げます。",
      interviewAnswer: "「配置やライト・ポストエフェクトの編集UIのみをUSE_IMGUIで囲み、JSON読込とゲームへの適用ロジックはReleaseビルドにも残すことで、エディタで調整した画作りがそのまま本番環境で再現される設計にしています。」",
      refs: ["Engine/Editor/PostEffectEditor/PostEffectEditor.h", "Engine/Editor/LightEditor/LightEditor.h", "Engine/Editor/Model3DEditor/Model3DEditorContext.h"]
    },
    {
      id: "u6-02",
      category: "unit6_editor",
      difficulty: "practical",
      type: "design",
      question: "`EditorCommandManager` と `MapEditorContext` で実装されている Undo / Redo（Command パターン）の設計上の特徴はどれ？",
      code: null,
      hintFile: "Engine/Editor/EditorManager/EditorCommandManager.h",
      codeHint: `template <typename T>
class ValueEditCommand : public IEditorCommand { /* target_, oldValue_, newValue_, onUpdate_ */ };
class ActionCommand : public IEditorCommand { /* undoAction_, redoAction_ */ };
static constexpr size_t kMaxHistorySize = 100;`,
      choices: [
        "ポインタ値の差分で戻す ValueEditCommand<T> と任意処理の ActionCommand を備え、履歴上限100件で管理する",
        "操作のたびにシーン全体の JSON 文字列をすべてメモリにスナップショット保存し、Ctrl+Z でシーンごと再生成する",
        "EditorCommandManager 1 箇所ですべてのエディタの履歴を一元配列化し、3D配置もマップも単一コマンドクラスで扱う",
        "Ctrl+Z による Undo のみ実装しており、一度戻した操作を再び進める Redo スタックとテキスト入力中の誤爆防止はない"
      ],
      answerIndex: 0,
      explanationSummary: "軽量な数値変更（`ValueEditCommand<T>`）と汎用処理（`ActionCommand`）を用意し、さらに `MapEditor` / `AnimationEditor` / `Model3DEditor` ごとに適切な単位で Undo/Redo を持っています。",
      explanationDetail: "また `io.WantTextInput` が true（テキスト入力ボックスにフォーカス中）のときは `Ctrl+Z` 等のショートカットを奪わない配慮や、プレイ中のマップ編集時に `SyncPlayMapData` でリアルタイム反映する工夫も入っています。",
      interviewAnswer: "「Undo/RedoはCommandパターンで実装し、数値編集向けのテンプレートValueEditCommand<T>と複雑な構造変更向けのActionCommandを使い分け、履歴上限100手とテキスト入力中の誤爆防止を組み込んでいます。」",
      refs: ["Engine/Editor/EditorManager/EditorCommandManager.h", "Engine/Editor/EditorManager/EditorCommandManager.cpp", "Engine/Editor/MapEditor/MapEditorContext.cpp"]
    },
    {
      id: "u6-03",
      category: "unit6_editor",
      difficulty: "practical",
      type: "design",
      question: "`BlockClassGenerator` で新規ブロックを作成・削除するとき、作業自動化と誤操作防止のために組み込まれている機能ペアはどれ？",
      code: null,
      hintFile: "Engine/Editor/MapEditor/BlockClassGenerator.cpp",
      codeHint: `// 生成時: .h/.cpp 作成 + REGISTER_BLOCK_CLASS(ClassName) 出力 + .vcxproj / .filters へ追記
// 削除時:
if (className == "NormalBlock" || className == "DeathBlock" ||
    className == "GoalBlock" || className == "OneWayBlock") {
    return true; // 保護対象は削除しない
}`,
      choices: [
        "作成時は .h/.cpp 生成と .vcxproj/.filters 自動追記を行い、削除時は基本4クラスを保護して誤削除を防ぐ",
        "作成時は JSON テンプレートのみ生成し、削除時は Project/Game2D/Blocks 配下のあらゆるクラスを無条件に削除する",
        "作成時は DLL としてホットリロード実行し、削除時は Visual Studio を自動で閉じてソリューションファイルを再生成する",
        "作成時はクラス名の重複や英数字チェックを行わず上書き保存し、削除時は .vcxproj からの登録解除のみ手動で行う"
      ],
      answerIndex: 0,
      explanationSummary: "作成時は定型 C++ 生成＋`REGISTER_BLOCK_CLASS`＋`.vcxproj` 登録まで全自動化し、削除時はコア 4 ブロックを守る安全ガードを備えています。",
      explanationDetail: "また `IsValidClassName` で C++ の識別子として不正な名前（先頭数字や記号など）を事前に弾き、既存ファイルの上書きも禁止するなどツールとしての堅牢性も確保されています。",
      interviewAnswer: "「新規ブロック追加時のC++雛形・ファクトリ登録・.vcxproj追加を自動化するBlockClassGeneratorを作り、開発効率を上げつつ基本4ブロックの削除保護や識別子バリデーションで誤操作も防いでいます。」",
      refs: ["Engine/Editor/MapEditor/BlockClassGenerator.cpp", "Project/Game2D/Blocks/BlockFactory.h"]
    },
    {
      id: "u6-04",
      category: "unit6_editor",
      difficulty: "basic",
      type: "pitfall",
      question: "`TimeManager` がデフォルトで `useFixedTimeStep_ = true`（`1/60s * timeScale_`）を採用している理由と、実時間（`steady_clock`）計測との違いは？",
      code: null,
      hintFile: "Engine/Core/TimeManager.h",
      codeHint: `if (useFixedTimeStep_) {
    deltaTime_ = (1.0f / 60.0f) * timeScale_;
} else {
    deltaTime_ = rawDeltaTime * timeScale_;
}`,
      choices: [
        "フレームレート揺らぎによる物理計算のズレを防ぎ、リプレイや TAS の決定性（再現性）を保証するため",
        "steady_clock の取得コストが非常に重く、毎フレーム呼ぶと DirectX のコマンド実行時間が倍増するため",
        "FixedTimeStep を有効にしている間は、timeScale_ を 0.3f 等に変えても常に 1/60 秒が返される仕様のため",
        "1/60 秒を超える高フレームレート環境（120Hz等）でも自動的に 2 倍速でゲームを進行させるため"
      ],
      answerIndex: 0,
      explanationSummary: "実測経過時間で物理を進めると毎回の微妙な負荷差でジャンプ軌道が変わってしまうため、固定刻み `1/60s` で計算して完全な再現性を保っています。",
      explanationDetail: "さらに `timeScale_` は固定ステップ時にも掛かるため、`Player2D::StartDeathSequence()` で `SetTimeScale(0.3f)` を使ったスローモーション演出も問題なく動作し、フェード等には影響を与えないよう `GetUnscaledDeltaTime()` も別で提供しています。",
      interviewAnswer: "「TimeManagerは決定性リプレイや物理検証の再現性を保証するためデフォルトで1/60秒の固定タイムステップを採用し、スローモーション演出用のtimeScale_乗算も組み合わせています。」",
      refs: ["Engine/Core/TimeManager.h", "Project/Game2D/Player/Player2D.cpp"]
    },
    {
      id: "u6-05",
      category: "unit6_editor",
      difficulty: "practical",
      type: "design",
      question: "`ReplayManager` で毎フレームの 7 ビット入力（`\"LRJDCWS\"`）を保存・編集する際に採用しているデータ表現（MML トラック）の特徴は？",
      code: null,
      hintFile: "Engine/Editor/Replay/ReplayTimelineEditor.cpp",
      codeHint: `// 7操作 "LRJDCWS" (L/R, Jump, Dash, Cling, W/S) を 5 トラックへ RLE 圧縮:
// T0_LeftRight (L/R/N), T1_Jump (J/N), T2_Dash (D/N), T3_Cling (C/N), T4_UpDown (W/S/N)
// 例: "L15 N10 R5"`,
      choices: [
        "5つの操作系統ごとにランレングス圧縮(RLE)したテキストで保存し、タイムラインUI上でブロック編集も可能にする",
        "全フレームの入力状態をバイナリビット列へ zlib 圧縮して保存するため、テキストエディタやUIからの編集は不可とする",
        "キー入力の代わりに毎フレームのプレイヤー座標と速度ベクトルだけを MML 形式で保存し、再生時は線形補間で動かす",
        "7種類のキーごとに別々の JSON ファイルへ分割保存し、再生時だけ 7 本のファイルを並列ストリーム読み込みする"
      ],
      answerIndex: 0,
      explanationSummary: "同じ入力の連続を `L15 N10` のようにランレングス圧縮することで容量を大幅に減らしつつ、タイムライン UI での視覚的な調整も容易にしています。",
      explanationDetail: "さらに動的オブジェクトの履歴も `ReplayIO` で差分圧縮（変化量 `kEpsilon = 0.0001f` 以下なら省略）して `.mml` ファイルに保存します。",
      interviewAnswer: "「リプレイ入力は操作系統ごとにランレングス符号化(MML形式)でテキスト圧縮し、軽量化と同時にタイムラインエディタでのドラッグ編集やジッター検証がしやすい形式にしています。」",
      refs: ["Engine/Editor/Replay/ReplayTimelineEditor.cpp", "Engine/Editor/Replay/ReplayIO.cpp"]
    },
    {
      id: "u6-06",
      category: "unit6_editor",
      difficulty: "practical",
      type: "design",
      question: "`ReplayManager` で動く床などの時刻同期が、通常再生だけでなくタイムラインシークやループ時にもズレないよう `UpdatePlayClock()` が採っている方式は？",
      code: null,
      hintFile: "Engine/Editor/Replay/ReplayManager.cpp",
      codeHint: `void ReplayManager::UpdatePlayClock(float deltaTime) {
    if (isPlaying_) {
        playTime_ = GetFrameTime(currentFrame_);
        playDeltaTime_ = /* 現在フレームと前フレームの時間差 */;
    }
}`,
      choices: [
        "毎フレーム deltaTime を足し込むのではなく、再生フレーム番号に記録されたタイムスタンプ(GetFrameTime)へ直接同期する",
        "シークバーを動かした瞬間だけ最初から現在フレームまで空ループを回して、動く床の座標を毎回再シミュレーションする",
        "動く床の座標だけはフレームごとに全記録せず、OS の現在時刻と経過フレーム数から sin 波で毎回再計算する",
        "ループ再生で先頭に戻る際も playTime_ はリセットせず加算し続け、動く床との時間差をプレイヤー座標スナップで吸収する"
      ],
      answerIndex: 0,
      explanationSummary: "再生中はフレーム自身の記録時刻を「マスター時計（`playTime_`）」にすることで、シークやループをしても時間依存ギミックが完璧に同期します。",
      explanationDetail: "もし単純に `playTime_ += deltaTime` していると、タイムラインで途中へジャンプしたときや一時停止したときに動く床とプレイヤーの位相がズレてしまいます。",
      interviewAnswer: "「リプレイ再生中はdeltaTimeの累積ではなくフレームに紐づく記録時刻へ共有クロック(playTime_)を直接同期させることで、シークやループ再生時にも時間依存ギミックの位相ズレが起きないようにしています。」",
      refs: ["Engine/Editor/Replay/ReplayManager.cpp"]
    },
    {
      id: "u6-07",
      category: "unit6_editor",
      difficulty: "advanced",
      type: "design",
      question: "`ReplayManager` の「操作引き継ぎ（Takeover）」と「デシンク検証（Snap ON/OFF）」は、それぞれデバッグ時にどう使い分ける設計か？",
      code: null,
      hintFile: "Engine/Editor/Replay/ReplayManager.cpp",
      codeHint: `if (distSq > 0.0025f) {
    if (!isSnapEnabled_ && !forceSnapNextFrame_) {
        if (!hasLoggedDesync_) { /* Desync エラーログ出力 */ }
    } else {
        // 記録座標へスナップ (補間ONなら次フレームと0.5f補間)
    }
}`,
      choices: [
        "Takeoverは任意フレームから人間が続きを上書き録画し、Snap OFFは物理の非決定性ズレをログ検知するために使う",
        "Takeoverは録画を破棄して最初からやり直す機能で、Snap OFFは位置更新そのものを止めてカメラだけ動かす機能である",
        "TakeoverはAIの操作を人間へ渡す専用機能で、Snap ONはリプレイ再生中に毎フレーム物理演算を無効化するモードである",
        "Takeoverで上書きされた区間は元リプレイと別ツリーにはならず、Snap OFF時はズレた瞬間に自動でバグレポート保存後停止する"
      ],
      answerIndex: 0,
      explanationSummary: "「途中までリプレイで飛ばして続きを遊ぶ（Takeover）」と、「物理処理の再現性が本当に壊れていないか検証する（Snap OFF での Desync 検知）」の 2 つを両立しています。",
      explanationDetail: "Takeover で録画したリプレイには `parentId` として元リプレイの ID が記録され、履歴を分岐ツリーのように追跡できる工夫も入っています。",
      interviewAnswer: "「途中の任意フレームから過去履歴を引き継いで操作再開できるTakeover機能に加え、座標強制スナップをOFFにして物理の非決定性(Desync)を検知できる検証モードを備えています。」",
      refs: ["Engine/Editor/Replay/ReplayManager.cpp", "Engine/Editor/EditorManager/EditorReplayUI.cpp"]
    },
    {
      id: "u6-08",
      category: "unit6_editor",
      difficulty: "advanced",
      type: "design",
      question: "`PhysicsAStar` が 2D アクションの自動クリア経路探索を高速かつノンブロッキングで行うために組み合わせている手法はどれ？",
      code: null,
      hintFile: "Engine/Editor/Replay/PhysicsAStar.cpp",
      codeHint: `// 重み付き A*: (frameCount * 0.15f) + (heuristic * 2.8f)
// 10種のマクロ行動 (RunRight/Left, JumpRight/Left/Neutral, JumpShort, FallWait)
// 閉集合キー: x,y を 0.25単位(v*4)、vx,vy を 0.5単位(v*2) で量子化 + 接地/壁フラグを64bit化
// ReplayManager::ExecuteAStarAsync で別スレッド(std::thread)実行`,
      choices: [
        "別スレッド実行＋ゴールからのBFS距離場ヒューリスティック＋10種マクロ行動＋量子化状態ハッシュによる重み付きA*",
        "メインスレッドの毎フレーム更新内で、1フレームあたり1ノードずつ純粋な幅優先探索(BFS)を進めながら全状態数値を文字列比較",
        "マップグリッドの通行可否だけを使った静的ダイクストラ法で最短パスを求めたあと、あとから物理のジャンプ力へ近似変換",
        "GPUのコンピュートシェーダーで全キー入力の総当たり木を並列展開し、探索上限なしでゴールに到達するまで同期待機"
      ],
      answerIndex: 0,
      explanationSummary: "「物理シミュ付きの探索」は状態数が爆発しやすいため、**マクロ行動化＋量子化ハッシュ＋重み付きA*＋非同期スレッド** の4つで実用速度を実現しています。",
      explanationDetail: "空中にいるときは地上専用ジャンプを候補から外す枝刈りや、ゴールからの逆算 BFS 距離場（壁を迂回した実距離に近い推定値）を使うなど、探索品質を高める工夫が詰まっています。",
      interviewAnswer: "「物理演算を伴う自動クリア検証(PhysicsAStar)では、フレーム単位の探索爆発を防ぐため10種のマクロ行動と位置・速度の量子化ハッシュを採用し、ゴール逆算BFSをヒューリスティックとした重み付きA*を別スレッドで非同期実行しています。」",
      refs: ["Engine/Editor/Replay/PhysicsAStar.h", "Engine/Editor/Replay/PhysicsAStar.cpp", "Engine/Editor/Replay/ReplayManager.cpp"]
    },
    {
      id: "u6-09",
      category: "unit6_editor",
      difficulty: "advanced",
      type: "design",
      question: "`LevelEvolutionAI`（遺伝的アルゴリズム）と `ReplayTester` が連携して行う、難易度調整の適応度（fitness）評価ロジックは？",
      code: null,
      hintFile: "Engine/Editor/Replay/LevelEvolutionAI.cpp",
      codeHint: `if (simResult.size() < perfectMacro.size()) {
    // クリア不能 -> 到達度に応じたペナルティ (0〜20点)
    fitness = (progressRatio) * 20.0f;
} else {
    // クリア可能 -> targetDifficulty に近いほど高評価 (30〜100点)
    float diffError = std::abs(difficulty - targetDifficulty);
    fitness = 30.0f + (70.0f / (diffError + 1.0f));
}`,
      choices: [
        "クリア可否を最優先（未クリアは0〜20点）とし、クリア可能な個体のみ目標難易度との誤差が小さいほど高得点(30〜100点)にする",
        "配置されたトゲの総数とゴールまでのブロック距離をそのまま掛け算し、最も複雑な配置を毎世代エリート保存して進化させる",
        "未クリアの個体は即座に乱数で再生成し直し、クリア可能な個体間ではクリアフレーム数が最短のものだけを100点とする",
        "物理シミュレーションは行わず、候補座標の周辺にあるブロック密度と高低差の分散値だけで目標難易度との近さを計算する"
      ],
      answerIndex: 0,
      explanationSummary: "「クリアできるステージであること」を絶対条件にしつつ、APM や接地精度から算出した難易度スコアが開発者の狙い通りになるよう進化させます。",
      explanationDetail: "適応度関数を階段状（未クリア上限20点、クリア最低30点）にすることで、クリア不能なステージが誤って上位に選ばれるのを防いでいます。",
      interviewAnswer: "「遺伝的アルゴリズムによるステージ自動調整では、シミュレーションでクリア可能性を絶対条件(未クリア上限20点)とした上で、APMや着地精度から算出した難易度が目標値に近いほど高評価(最大100点)になる適応度関数を設計しています。」",
      refs: ["Engine/Editor/Replay/LevelEvolutionAI.cpp", "Engine/Editor/Replay/ReplayTester.cpp"]
    },
    {
      id: "u6-10",
      category: "unit6_editor",
      difficulty: "practical",
      type: "design",
      question: "`ReplayTester::ExecuteFastMonkeyTest()` が自動バグ検出を行う際、どんな異常を検知して再現用レポートを自動出力している？",
      code: null,
      hintFile: "Engine/Editor/Replay/ReplayTester.cpp",
      codeHint: `// DeterministicRandom (std::mt19937, seed = randomSeed + iter)
// 1/60s 物理シミュレーション + jitterChance% でジャンプ入力反転
// 異常検知:
if (pos.y < -100.0f || pos.y > 5000.0f || std::isnan(pos.x) || std::isnan(pos.y)) { /* バグ保存 */ }
if (zeroMoveStreak > 180) { /* 3秒以上動かないスタックを保存 */ }`,
      choices: [
        "シード固定乱数で入力に揺らぎを入れ高速シミュレーションし、NaN・座標異常・3秒超のスタックを検知したら .mml を保存する",
        "実際のゲーム画面上で ImGui の自動クリックイベントを発生させ、フレームレートが 30fps を下回った瞬間のスクショを保存する",
        "マップ上の全ブロックの座標をランダムに 1 フレームだけ入れ替え、CollisionManager でめり込みが起きた箇所をログ出力する",
        "A* 探索で求めた最短経路を 10 倍速で再生しながら、プレイヤーのカラーやアニメーションが切り替わった回数を CSV に書き出す"
      ],
      answerIndex: 0,
      explanationSummary: "シード固定乱数で操作の微妙なズレ（ジッター）を大量に試し、落下・数値破綻（NaN）・スタックを検知したら「そのまま再生できる再現ファイル」を吐き出します。",
      explanationDetail: "バグを見つけても再現できなければ直せないため、原因となった操作入力そのものを `.mml` として残す設計が非常に実用的です。",
      interviewAnswer: "「シード固定の疑似乱数で入力ゆらぎを与えながら高速物理シミュレーションを回し、座標異常(NaN・範囲外)や3秒以上のスタックを検知すると即座に再現用リプレイ(.mml)を出力する自動モンキーテストを実装しています。」",
      refs: ["Engine/Editor/Replay/ReplayTester.h", "Engine/Editor/Replay/ReplayTester.cpp"]
    },
    {
      id: "u6-11",
      category: "unit6_editor",
      difficulty: "practical",
      type: "design",
      question: "`MapObject2D::InitializeLogic()` で、以前の `if (type_ == \"NormalBlock\") ...` という分岐を `BlockFactory` 呼び出しに置き換えたメリットは？",
      code: null,
      hintFile: "Engine/GameObject/MapObject2D.cpp",
      codeHint: `// 旧: if (type_ == "NormalBlock") ... else if (type_ == "DeathBlock") ...
// 新:
if (BlockFactory::GetInstance().HasType(type_)) {
    blockLogic_ = BlockFactory::GetInstance().Create(type_, map, 0, 0);
}`,
      choices: [
        "新しいブロック種別を追加しても MapObject2D のヘッダ依存や条件分岐を一切増やさずデータ駆動で生成できる",
        "BlockFactory が別のスレッドでブロックの 3D モデルを非同期生成するため、マップ読み込み中のフレーム落ちが消える",
        "文字列 type_ を使わずに整数型 enum だけでブロックを管理できるようになり、JSON 保存ファイルのサイズが 1/10 になる",
        "実行時に存在しないタイプ名が渡された場合でも、BlockFactory が自動で C++ ソースファイルを新規コンパイルして生成する"
      ],
      answerIndex: 0,
      explanationSummary: "ファクトリ（`BlockFactory`）に生成を統一することで、ブロックを増やすたびに `MapObject2D` 側の `#include` や `if/else` を書き直す手間と結合度をなくしました。",
      explanationDetail: "`BreakableBlock`, `DashRecovery`, `FallBlock` なども含め `BlockFactory` に登録されたブロックなら自由配置オブジェクトとしても同じ仕組みで扱えます。",
      interviewAnswer: "「自由配置オブジェクトの生成分岐を排除するためMapObject2DをBlockFactory経由のデータドリブン生成へリファクタリングし、新ギミック追加時に既存側のincludeやif/elseを触らず拡張できる設計にしました。」",
      refs: ["Engine/GameObject/MapObject2D.cpp", "Project/Game2D/Blocks/BlockFactory.cpp"]
    }
  ]
};
