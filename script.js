// フリック入力キーボード

// ひらがなマッピング
const hiraganaMap = {
    'a': { center: 'あ', left: 'い', up: 'う', right: 'え', down: 'お' },
    'ka': { center: 'か', left: 'き', up: 'く', right: 'け', down: 'こ' },
    'sa': { center: 'さ', left: 'し', up: 'す', right: 'せ', down: 'そ' },
    'ta': { center: 'た', left: 'ち', up: 'つ', right: 'て', down: 'と' },
    'na': { center: 'な', left: 'に', up: 'ぬ', right: 'ね', down: 'の' },
    'ha': { center: 'は', left: 'ひ', up: 'ふ', right: 'へ', down: 'ほ' },
    'ma': { center: 'ま', left: 'み', up: 'む', right: 'め', down: 'も' },
    'ya': { center: 'や', left: 'ゆ', up: '', right: 'よ', down: '' },
    'ra': { center: 'ら', left: 'り', up: 'る', right: 'れ', down: 'ろ' },
    'wa': { center: 'わ', left: 'を', up: 'ん', right: 'ー', down: '〜' },
    'comma': { center: '、', left: '。', up: '！', right: '？', down: '…' },
    'space': { center: '　', left: '', up: '', right: '', down: '' }
};

// カタカナマッピング
const katakanaMap = {
    'a': { center: 'ア', left: 'イ', up: 'ウ', right: 'エ', down: 'オ' },
    'ka': { center: 'カ', left: 'キ', up: 'ク', right: 'ケ', down: 'コ' },
    'sa': { center: 'サ', left: 'シ', up: 'ス', right: 'セ', down: 'ソ' },
    'ta': { center: 'タ', left: 'チ', up: 'ツ', right: 'テ', down: 'ト' },
    'na': { center: 'ナ', left: 'ニ', up: 'ヌ', right: 'ネ', down: 'ノ' },
    'ha': { center: 'ハ', left: 'ヒ', up: 'フ', right: 'ヘ', down: 'ホ' },
    'ma': { center: 'マ', left: 'ミ', up: 'ム', right: 'メ', down: 'モ' },
    'ya': { center: 'ヤ', left: 'ユ', up: '', right: 'ヨ', down: '' },
    'ra': { center: 'ラ', left: 'リ', up: 'ル', right: 'レ', down: 'ロ' },
    'wa': { center: 'ワ', left: 'ヲ', up: 'ン', right: 'ー', down: '〜' },
    'comma': { center: '、', left: '。', up: '！', right: '？', down: '…' },
    'space': { center: '　', left: '', up: '', right: '', down: '' }
};

// 現在のモード（ひらがな/カタカナ）
let currentMode = 'hiragana';
let currentMap = hiraganaMap;

// キーの配列
const keys = [
    { id: 'a', label: 'あ' },
    { id: 'ka', label: 'か' },
    { id: 'sa', label: 'さ' },
    { id: 'ta', label: 'た' },
    { id: 'na', label: 'な' },
    { id: 'ha', label: 'は' },
    { id: 'ma', label: 'ま' },
    { id: 'ya', label: 'や' },
    { id: 'ra', label: 'ら' },
    { id: 'wa', label: 'わ' },
    { id: 'comma', label: '、' },
    { id: 'space', label: 'スペース' }
];

// DOM要素
const inputArea = document.getElementById('inputArea');
const keyboard = document.getElementById('keyboard');
const modeToggle = document.getElementById('modeToggle');
const clearButton = document.getElementById('clearButton');
const backspaceButton = document.getElementById('backspace');

// タッチ情報を保持
let touchStartX = 0;
let touchStartY = 0;
let touchStartTime = 0;
const flickThreshold = 30; // フリックと判定する最小距離（ピクセル）
const tapTimeThreshold = 200; // タップと判定する最大時間（ミリ秒）

// キーボードの生成
function createKeyboard() {
    keyboard.innerHTML = '';

    keys.forEach(key => {
        const keyElement = document.createElement('div');
        keyElement.className = 'key';
        keyElement.dataset.keyId = key.id;

        const charMap = currentMap[key.id];

        // フリック候補の表示
        const flickHints = document.createElement('div');
        flickHints.className = 'flick-hints';

        if (charMap.up) {
            const upHint = document.createElement('span');
            upHint.className = 'hint hint-up';
            upHint.textContent = charMap.up;
            flickHints.appendChild(upHint);
        }

        if (charMap.left) {
            const leftHint = document.createElement('span');
            leftHint.className = 'hint hint-left';
            leftHint.textContent = charMap.left;
            flickHints.appendChild(leftHint);
        }

        if (charMap.right) {
            const rightHint = document.createElement('span');
            rightHint.className = 'hint hint-right';
            rightHint.textContent = charMap.right;
            flickHints.appendChild(rightHint);
        }

        if (charMap.down) {
            const downHint = document.createElement('span');
            downHint.className = 'hint hint-down';
            downHint.textContent = charMap.down;
            flickHints.appendChild(downHint);
        }

        keyElement.appendChild(flickHints);

        // 中央の文字
        const centerChar = document.createElement('div');
        centerChar.className = 'center-char';
        centerChar.textContent = charMap.center;
        keyElement.appendChild(centerChar);

        // イベントリスナーの追加
        keyElement.addEventListener('touchstart', handleTouchStart, { passive: false });
        keyElement.addEventListener('touchmove', handleTouchMove, { passive: false });
        keyElement.addEventListener('touchend', handleTouchEnd, { passive: false });

        // マウスイベント（デスクトップ対応）
        keyElement.addEventListener('mousedown', handleMouseDown);
        keyElement.addEventListener('mousemove', handleMouseMove);
        keyElement.addEventListener('mouseup', handleMouseUp);
        keyElement.addEventListener('mouseleave', handleMouseLeave);

        keyboard.appendChild(keyElement);
    });
}

// タッチイベントハンドラー
function handleTouchStart(e) {
    e.preventDefault();
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    touchStartTime = Date.now();

    e.currentTarget.classList.add('active');
}

function handleTouchMove(e) {
    e.preventDefault();
}

function handleTouchEnd(e) {
    e.preventDefault();
    const touch = e.changedTouches[0];
    const touchEndX = touch.clientX;
    const touchEndY = touch.clientY;
    const touchEndTime = Date.now();

    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    const deltaTime = touchEndTime - touchStartTime;

    const keyId = e.currentTarget.dataset.keyId;
    const charMap = currentMap[keyId];

    let direction = 'center';

    // フリック判定
    if (Math.abs(deltaX) > flickThreshold || Math.abs(deltaY) > flickThreshold) {
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            // 横方向のフリック
            direction = deltaX > 0 ? 'right' : 'left';
        } else {
            // 縦方向のフリック
            direction = deltaY > 0 ? 'down' : 'up';
        }
    }

    // 文字を入力
    const char = charMap[direction];
    if (char) {
        inputArea.value += char;
    }

    e.currentTarget.classList.remove('active');
}

// マウスイベントハンドラー（デスクトップ対応）
let isMouseDown = false;

function handleMouseDown(e) {
    isMouseDown = true;
    touchStartX = e.clientX;
    touchStartY = e.clientY;
    touchStartTime = Date.now();

    e.currentTarget.classList.add('active');
}

function handleMouseMove(e) {
    if (!isMouseDown) return;
}

function handleMouseUp(e) {
    if (!isMouseDown) return;
    isMouseDown = false;

    const touchEndX = e.clientX;
    const touchEndY = e.clientY;
    const touchEndTime = Date.now();

    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    const deltaTime = touchEndTime - touchStartTime;

    const keyId = e.currentTarget.dataset.keyId;
    const charMap = currentMap[keyId];

    let direction = 'center';

    // フリック判定
    if (Math.abs(deltaX) > flickThreshold || Math.abs(deltaY) > flickThreshold) {
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            direction = deltaX > 0 ? 'right' : 'left';
        } else {
            direction = deltaY > 0 ? 'down' : 'up';
        }
    }

    // 文字を入力
    const char = charMap[direction];
    if (char) {
        inputArea.value += char;
    }

    e.currentTarget.classList.remove('active');
}

function handleMouseLeave(e) {
    if (isMouseDown) {
        isMouseDown = false;
        e.currentTarget.classList.remove('active');
    }
}

// モード切替
modeToggle.addEventListener('click', () => {
    if (currentMode === 'hiragana') {
        currentMode = 'katakana';
        currentMap = katakanaMap;
        modeToggle.textContent = 'ア → あ';
    } else {
        currentMode = 'hiragana';
        currentMap = hiraganaMap;
        modeToggle.textContent = 'あ → ア';
    }
    createKeyboard();
});

// クリアボタン
clearButton.addEventListener('click', () => {
    inputArea.value = '';
});

// バックスペース
backspaceButton.addEventListener('click', () => {
    inputArea.value = inputArea.value.slice(0, -1);
});

// 初期化
createKeyboard();
