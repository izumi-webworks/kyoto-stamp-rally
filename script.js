// スポット情報
const spots = [
    {
        name: "六波羅蜜寺",
        category: "観光",
        description: "京都の歴史を感じられる寺院。",
        image: "images/rokuharamitsuji.jpg"
    },
    {
        name: "若宮八幡宮社",
        category: "観光",
        description: "清水焼とゆかりのある神社。",
        image: "images/wakamiya.jpg"
    },
    {
        name: "河井寛次郎記念館",
        category: "観光",
        description: "陶芸家の暮らしと作品に触れられる記念館。",
        image: "images/kawai.jpg"
    },
    {
        name: "Cafeふふふあん",
        category: "グルメ",
        description: "生麩や生湯葉を使ったメニューを楽しめるカフェ。",
        image: "images/fufufuan.jpg"
    },
    {
        name: "CAFE attmos.",
        category: "グルメ",
        description: "馬町方面への散策途中に立ち寄れるカフェ。",
        image: "images/attmos.jpg"
    },
    {
        name: "喫茶喜心 kyoto",
        category: "グルメ",
        description: "京町家の雰囲気を楽しめる朝食・カフェ店舗。",
        image: "images/kishin.jpg"
    },
    {
        name: "京都陶磁器会館",
        category: "ショッピング",
        description: "京焼・清水焼の魅力に触れられる展示・販売施設。",
        image: "images/ceramic.jpg"
    },
    {
        name: "陶点睛 かわさき",
        category: "ショッピング",
        description: "京焼・清水焼などの陶器を取り扱う店舗。",
        image: "images/kawasaki.jpg"
    },
    {
        name: "竹虎堂",
        category: "ショッピング",
        description: "京都ならではの陶磁器を探せる店舗。",
        image: "images/chikukodo.jpg"
    }
];

// クーポンの獲得条件
const rewards = [
    { required: 1, discount: 5 },
    { required: 3, discount: 10 },
    { required: 5, discount: 15 }
];

// 保存されているスタンプ情報を読み込む
const savedStamps = JSON.parse(
    localStorage.getItem("kyomeguri-demo-stamps") || "[]"
);

const collectedStamps = new Set(savedStamps);let stampMode = "demo";
let modeVersion = 0;

// 各画面を取得
const home = document.getElementById("home");
const spotsPage = document.getElementById("spots");

// スタートボタン
document.getElementById("start-button")
    .addEventListener("click", function () {
        home.hidden = true;
        spotsPage.hidden = false;
    });

// ホームに戻るボタン
document.getElementById("back-button")
    .addEventListener("click", function () {
        spotsPage.hidden = true;
        home.hidden = false;
    });

// スタンプ情報を保存する
function saveStamps() {
    const storageKey = stampMode === "demo"
        ? "kyomeguri-demo-stamps"
        : "kyomeguri-gps-stamps";

    localStorage.setItem(
        storageKey,
        JSON.stringify([...collectedStamps])
    );
}

// スタンプ数と特典を更新する

    const count = collectedStamps.size;

    document.getElementById("stamp-count")
        .textContent = count;
// クーポンの保存先をモード別に設定
function getCouponStorageKey() {
    return stampMode === "demo"
        ? "kyomeguri-demo-coupons"
        : "kyomeguri-gps-coupons";
}

// クーポンの利用状況を読み込む
function readCouponUses() {
    return JSON.parse(
        localStorage.getItem(getCouponStorageKey()) || "{}"
    );
}

// スタンプ数と特典を更新する
function updateProgress() {
    const count = collectedStamps.size;
    const couponUses = readCouponUses();document.getElementById("stamp-progress")
    .value = count;

    document.getElementById("stamp-count")
        .textContent = count;

    const nextReward = rewards.find(function (reward) {
        return count < reward.required;
    });

    document.getElementById("next-reward").textContent =
        nextReward
            ? `次の特典まであと${nextReward.required - count}個！`
            : "すべての特典を獲得しました！";

    const couponList =
        document.getElementById("coupon-list");

    couponList.innerHTML = "";

    // 利用店舗の候補を取得
    const stores = spots.filter(function (spot) {
        return spot.category === "グルメ" ||
               spot.category === "ショッピング";
    });

    rewards.forEach(function (reward) {
        const unlocked = count >= reward.required;
        const used = couponUses[reward.discount];

        const card = document.createElement("div");

        card.className = used
            ? "coupon-card used"
            : unlocked
                ? "coupon-card unlocked"
                : "coupon-card locked";

        card.innerHTML = `
    <p class="coupon-label">模擬クーポン</p>

    <p class="coupon-condition">
        スタンプ${reward.required}個で解放
    </p>

    <h3 class="coupon-discount">
        ${reward.discount}<span>% OFF</span>
    </h3>

    <p class="coupon-status">
        ${used ? "利用済み" :
          unlocked ? "利用可能" : "未解放"}
    </p>
`;

        // 利用済みの場合
        if (used) {
            const storeName = document.createElement("p");
            storeName.textContent = `利用店舗：${used}`;
            card.appendChild(storeName);
        }

        // 解放済み・未利用の場合
        if (unlocked && !used) {

            const details = document.createElement("details");

            details.innerHTML = `
                <summary>クーポンを利用する</summary>

                <form class="coupon-form">

                    <label>
                        利用店舗（模擬）
                        <select required>
                            <option value="">店舗を選択</option>
                        </select>
                    </label>

                    <label class="sns-check">
                        <input type="checkbox" required>
                        SNSで店舗を紹介したものとして模擬確認する
                    </label>

                    <p>実際のSNS投稿は不要です。</p>

                    <button type="submit" disabled>
                        模擬利用する
                    </button>

                </form>
            `;

            const form = details.querySelector("form");
            const select = form.querySelector("select");
            const checkbox = form.querySelector("input");
            const button = form.querySelector("button");

            stores.forEach(function (store) {
                const option = document.createElement("option");
                option.value = store.name;
                option.textContent = store.name;
                select.appendChild(option);
            });

            // 店舗選択とSNS確認が完了したら利用可能
            function checkConditions() {
                button.disabled =
                    !select.value || !checkbox.checked;
            }

            select.addEventListener("change", checkConditions);
            checkbox.addEventListener("change", checkConditions);

            // クーポンを利用する
            form.addEventListener("submit", function (event) {
                event.preventDefault();

                if (!select.value || !checkbox.checked) {
                    return;
                }

                const uses = readCouponUses();

                if (uses[reward.discount] ||
                    collectedStamps.size < reward.required) {
                    return;
                }

                if (!confirm(
                    `${select.value}で${reward.discount}%OFFの` +
                    "模擬クーポンを利用しますか？"
                )) {
                    return;
                }

                uses[reward.discount] = select.value;

                localStorage.setItem(
                    getCouponStorageKey(),
                    JSON.stringify(uses)
                );

                updateProgress();
            });

            card.appendChild(details);
        }

        couponList.appendChild(card);
    });
}

// スポット一覧を作成する
function renderSpots(category = "すべて") {
    const spotList = document.getElementById("spot-list");
    spotList.innerHTML = "";

    spots.forEach(function (spot, index) {

        // 選択されたジャンルだけを表示する
        if (category !== "すべて" &&
            spot.category !== category) {
            return;
        }

        const card = document.createElement("div");
        card.className = "spot-card";

        card.innerHTML = `
            <div class="spot-photo">
                <span>写真準備中</span>
                <img src="${spot.image}"
                    alt="${spot.name}"
                    onerror="this.style.display='none'">
            </div>

            <span class="category">${spot.category}</span>
            <h3>${spot.name}</h3>
            <p class="spot-description">${spot.description}</p>

           <button>
    ${stampMode === "demo"
        ? "スタンプ獲得（デモ）"
        : "GPSでスタンプ獲得"}
</button>
        `;

        const button = card.querySelector("button");

        if (collectedStamps.has(index)) {
            button.textContent = "獲得済み";
            button.disabled = true;
        }

        button.addEventListener("click", async function () {
    await handleStamp(index, button);
});

        spotList.appendChild(card);
    });
}

// デモデータのリセット
document.getElementById("reset-button")
    .addEventListener("click", function () {
        if (confirm("スタンプとクーポンの利用状況をリセットしますか？")) {
    collectedStamps.clear();

    localStorage.removeItem(getCouponStorageKey());

        saveStamps();
    renderSpots();
    updateProgress();
}
    });

// 最初の画面表示
renderSpots();
updateProgress();// ジャンル別の絞り込み
const filterButtons = document.querySelectorAll(
    ".filter-button"
);

filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {

        filterButtons.forEach(function (item) {
            item.classList.remove("active");
        });

        button.classList.add("active");

        renderSpots(button.dataset.category);
    });
});

// リセット時はフィルターも初期状態に戻す
document.getElementById("reset-button")
    .addEventListener("click", function () {
        if (collectedStamps.size === 0) {
            document.querySelector(
                '[data-category="すべて"]'
            ).click();
        }
    });// おすすめルートの情報
const routes = [
    {
        name: "京都の歴史・文化コース",
        description: "京都の歴史や伝統文化に触れるコース",
        spotIds: [6, 1, 0],
        goal: "京阪 清水五条駅",
        transport: "京阪電車"
    },
    {
        name: "陶芸・カフェコース",
        description: "京都の陶芸文化とカフェを楽しむコース",
        spotIds: [6, 2, 4],
        goal: "馬町バス停",
        transport: "市バス202・207系統"
    },
    {
        name: "お土産・グルメコース",
        description: "京都ならではの買い物や食事を楽しむコース",
        spotIds: [7, 8, 3],
        goal: "京阪 清水五条駅",
        transport: "京阪電車"
    }
];

// おすすめルートを表示する
function renderRoute() {
    const selected = document.getElementById("route-select").value;
    const route = routes[selected];

    // ルート内で獲得したスタンプ数
    const completed = route.spotIds.filter(function (id) {
        return collectedStamps.has(id);
    }).length;

    // 各スポットの訪問状況
    const routeSpots = route.spotIds.map(function (id) {
        const visited = collectedStamps.has(id);

        return `
            <li class="route-stop">
                <span>${spots[id].name}</span>
                <span class="route-status">
                    ${visited ? "✓ 訪問済み" : "未訪問"}
                </span>
            </li>
        `;
    }).join("");

    document.getElementById("route-detail").innerHTML = `
        <p>${route.description}</p>

        <div class="route-progress">
            達成状況：${completed} / ${route.spotIds.length}
        </div>

        <div class="route-start">START：清水寺</div>

        <ol class="route-list">
            ${routeSpots}
        </ol>

        <div class="route-goal">
            <strong>GOAL：${route.goal}</strong>
            <p>おすすめの移動手段：${route.transport}</p>
        </div>

        <a class="route-link" href="#category-filter">
            スポット一覧を見る
        </a>
    `;
}

// コース選択時に表示を切り替える
document.getElementById("route-select")
    .addEventListener("change", renderRoute);

// スタンプ獲得時に訪問状況を更新する
document.getElementById("spot-list")
    .addEventListener("click", renderRoute);

// リセット時に訪問状況を更新する
document.getElementById("reset-button")
    .addEventListener("click", renderRoute);

// 初期表示
renderRoute();// 地図上のスポット座標
// 緯度、経度の順番で登録
const spotCoordinates = [
    [34.997265, 135.773178], // 六波羅蜜寺
    [34.995094, 135.774872], // 若宮八幡宮社
    [34.99357, 135.77438],   // 河井寛次郎記念館
    [34.995331, 135.768605], // Cafeふふふあん
    [34.991950, 135.776832], // CAFE attmos.
    [34.991560, 135.773390], // 喫茶喜心 kyoto
    [34.994917, 135.776548], // 京都陶磁器会館
    [34.99494, 135.77452],   // 陶点睛 かわさき
    [34.995315, 135.772567]  // 竹虎堂
];

// ジャンル別のマーカー色
const mapColors = {
    "観光": "#315C48",
    "グルメ": "#B17A3F",
    "ショッピング": "#887194"
};

// 地図の管理
let kyotoMap = null;

// 地図を表示する
function initializeMap() {
    if (kyotoMap) {
        kyotoMap.resize();
        return;
    }
    const mapStatus = document.getElementById("map-status");
    if (typeof maplibregl === "undefined") {
        mapStatus.textContent = "地図を読み込めませんでした。通信環境を確認してください。";
        return;
    }
    try {
        kyotoMap = new maplibregl.Map({
            container: "map",
            style: "https://tiles.openfreemap.org/styles/positron",
            center: [135.776, 34.995],
            zoom: 15,
            maxPitch: 0
        });
    } catch (error) {
        mapStatus.textContent = "地図を表示できませんでした。ブラウザの設定を確認してください。";
        console.error(error);
        return;
    }
    kyotoMap.addControl(new maplibregl.NavigationControl({showCompass: false}));
    applyKyomeguriMapDesign(kyotoMap);

    const bounds = new maplibregl.LngLatBounds();
    spots.forEach(function (spot, index) {
        const coordinates = spotCoordinates[index];
        if (!coordinates) return;
        const lngLat = [coordinates[1], coordinates[0]];
        addKyomeguriMarker(lngLat, mapColors[spot.category], 18, [
            spot.name, spot.category, spot.description
        ]);
        bounds.extend(lngLat);
    });
    const landmarks = [
        {name: "清水寺（スタート地点）", coordinates: [34.994814, 135.784974], color: "#A34F55"},
        {name: "京阪 清水五条駅", coordinates: [34.996131, 135.768674], color: "#495B78"},
        {name: "馬町バス停", coordinates: [34.992616, 135.774858], color: "#495B78"}
    ];
    landmarks.forEach(function (place) {
        const lngLat = [place.coordinates[1], place.coordinates[0]];
        addKyomeguriMarker(lngLat, place.color, 22, [place.name]);
        bounds.extend(lngLat);
    });
    kyotoMap.fitBounds(bounds, {padding: 36, maxZoom: 16, duration: 0});
    mapStatus.textContent = "地図を読み込んでいます…";
    kyotoMap.once("load", function () {
        kyotoMap.resize();
        mapStatus.textContent = "スタンプ対象9か所を地図に表示しています。";
    });
}

function addKyomeguriMarker(lngLat, color, size, lines) {
    const element = document.createElement("div");
    element.className = "kyomeguri-map-dot";
    element.style.backgroundColor = color;
    element.style.width = size + "px";
    element.style.height = size + "px";
    const content = document.createElement("div");
    lines.forEach(function (line, index) {
        const item = document.createElement(index === 0 ? "strong" : "p");
        item.textContent = line;
        content.appendChild(item);
    });
    return new maplibregl.Marker({element: element})
        .setLngLat(lngLat)
        .setPopup(new maplibregl.Popup({offset: 16}).setDOMContent(content))
        .addTo(kyotoMap);
}

// スタンプラリー開始時に地図を読み込む
document.getElementById("start-button")
    .addEventListener("click", function () {
        setTimeout(initializeMap, 100);
    });// 現在地マーカーと精度表示
let currentLocationMarker = null;
let accuracyCircle = null;

// 現在地を取得
function getDevicePosition() {
    return new Promise(function (resolve, reject) {
        if (!navigator.geolocation) {
            reject(new Error("位置情報取得に対応していません。"));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            resolve,
            reject,
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );
    });
}

// 2地点間の直線距離を計算する
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const rad = Math.PI / 180;

    const dLat = (lat2 - lat1) * rad;
    const dLon = (lon2 - lon1) * rad;

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * rad) *
        Math.cos(lat2 * rad) *
        Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(
        Math.sqrt(a),
        Math.sqrt(1 - a)
    );

    return R * c;
}

// 現在地を地図に表示
function showCurrentLocation(position, moveMap = false) {
    if (!kyotoMap) initializeMap();
    if (!kyotoMap) return;
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    const accuracy = position.coords.accuracy;
    if (currentLocationMarker) currentLocationMarker.remove();
    currentLocationMarker = addKyomeguriMarker([lon, lat], "#4389A5", 20, ["現在地"]);
    accuracyCircle = createAccuracyGeoJSON(lat, lon, accuracy);
    updateKyomeguriAccuracy();
    if (moveMap) kyotoMap.jumpTo({center: [lon, lat], zoom: 16});
}

// Calculate a geodesic circle from the GPS accuracy in metres.
function createAccuracyGeoJSON(lat, lon, accuracy) {
    const radius = Math.max(0, Number.isFinite(accuracy) ? accuracy : 0);
    const toRad = Math.PI / 180;
    const phi = lat * toRad, lambda = lon * toRad, d = radius / 6371000;
    const ring = [];
    for (let i = 0; i < 64; i++) {
        const bearing = i * 2 * Math.PI / 64;
        const nextPhi = Math.asin(Math.sin(phi)*Math.cos(d) + Math.cos(phi)*Math.sin(d)*Math.cos(bearing));
        const nextLambda = lambda + Math.atan2(Math.sin(bearing)*Math.sin(d)*Math.cos(phi), Math.cos(d)-Math.sin(phi)*Math.sin(nextPhi));
        ring.push([nextLambda/toRad, nextPhi/toRad]);
    }
    ring.push(ring[0].slice());
    return {type: "Feature", properties: {}, geometry: {type: "Polygon", coordinates: [ring]}};
}

function updateKyomeguriAccuracy() {
    if (!kyotoMap || !accuracyCircle) return;
    if (!kyotoMap.isStyleLoaded()) {
        kyotoMap.once("idle", updateKyomeguriAccuracy);
        return;
    }
    const source = kyotoMap.getSource("kyomeguri-gps-accuracy");
    if (source) {
        source.setData(accuracyCircle);
        return;
    }
    kyotoMap.addSource("kyomeguri-gps-accuracy", {type: "geojson", data: accuracyCircle});
    kyotoMap.addLayer({
        id: "kyomeguri-gps-accuracy-fill", type: "fill",
        source: "kyomeguri-gps-accuracy",
        paint: {"fill-color": "#4389A5", "fill-opacity": 0.12}
    });
    kyotoMap.addLayer({
        id: "kyomeguri-gps-accuracy-outline", type: "line",
        source: "kyomeguri-gps-accuracy",
        paint: {"line-color": "#4389A5", "line-width": 1.5}
    });
}

// 現在地表示ボタン
document.getElementById("locate-button")
    .addEventListener("click", async function () {
        const status = document.getElementById("gps-status");
        const button = this;

        button.disabled = true;
        status.textContent = "現在地を取得しています…";

        try {
            const position = await getDevicePosition();

            showCurrentLocation(position, true);

            status.textContent =
                `現在地を取得しました。測位精度：約${
                    Math.round(position.coords.accuracy)
                }m`;

        } catch (error) {
            status.textContent =
                "現在地を取得できませんでした。位置情報の許可を確認してください。";
        } finally {
            button.disabled = false;
        }
    });

// スタンプ獲得処理
async function handleStamp(index, button) {

    if (collectedStamps.has(index)) {
        return;
    }

    const requestVersion = modeVersion;
    button.disabled = true;

    if (stampMode === "gps") {
        button.textContent = "位置情報を確認中…";

        try {
            const position = await getDevicePosition();

            // 測位中にモードが変更された場合
            if (requestVersion !== modeVersion) {
                return;
            }

            showCurrentLocation(position);

            const target = spotCoordinates[index];

            const distance = calculateDistance(
                position.coords.latitude,
                position.coords.longitude,
                target[0],
                target[1]
            );

            // 測位精度の確認
            if (position.coords.accuracy > 50) {
                alert("位置情報の精度が低いため、もう一度お試しください。");
                button.textContent = "GPSでスタンプ獲得";
                button.disabled = false;
                return;
            }

            // 対象スポットから50m以内か確認
            if (distance > 50) {
                alert(
                    `スポットまで約${Math.round(distance)}mです。\n` +
                    "50m以内に近づくと獲得できます。"
                );

                button.textContent = "GPSでスタンプ獲得";
                button.disabled = false;
                return;
            }

        } catch (error) {
            if (requestVersion !== modeVersion) {
                return;
            }

            alert("位置情報を取得できませんでした。");

            button.textContent = "GPSでスタンプ獲得";
            button.disabled = false;
            return;
        }
    }

    // 条件を満たした場合はスタンプを獲得
collectedStamps.add(index);

saveStamps();
updateProgress();
renderRoute();
showStampToast(index);

    const selectedCategory = document.querySelector(
        ".filter-button.active"
    );

    renderSpots(
        selectedCategory
            ? selectedCategory.dataset.category
            : "すべて"
    );
}

// 利用モードの切り替え
document.getElementById("stamp-mode")
    .addEventListener("change", function () {

        stampMode = this.value;
        modeVersion++;

        const storageKey = stampMode === "demo"
            ? "kyomeguri-demo-stamps"
            : "kyomeguri-gps-stamps";

        const stored = JSON.parse(
            localStorage.getItem(storageKey) || "[]"
        );

        collectedStamps.clear();

        stored.forEach(function (id) {
            collectedStamps.add(id);
        });

        document.getElementById("mode-description")
            .textContent = stampMode === "demo"
                ? "デモモード：現地に行かずに操作を体験できます。"
                : "GPSモード：スポットの50m以内で獲得できます。";

        document.getElementById("reset-button")
            .textContent = stampMode === "demo"
                ? "デモデータをリセット"
                : "GPSデータをリセット";

        document.querySelector(
            '[data-category="すべて"]'
        ).click();

        updateProgress();
        renderRoute();
    });

// リセット前に開始したGPS判定を無効化
document.getElementById("reset-button")
    .addEventListener("click", function () {
        modeVersion++;
    });// ナビゲーションからホームに戻る

document.getElementById("nav-home")
    .addEventListener("click", function () {

        document.getElementById("back-button").click();

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

    });// スタンプ獲得通知を表示する機能

let stampToastTimer;

function showStampToast(index) {

    const toast = document.getElementById("stamp-toast");
    const count = collectedStamps.size;

    let message =
        "✓ スタンプ獲得！\n" +
        spots[index].name + "\n" +
        "獲得スタンプ " + count + " / " + spots.length;

    const reward = rewards.find(function (item) {
        return item.required === count;
    });

    if (reward) {
        message +=
            "\n" + reward.discount +
            "% OFFの模擬特典が解放されました！";
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(stampToastTimer);

    stampToastTimer = setTimeout(function () {
        toast.classList.remove("show");
        toast.textContent = "";
    }, 3000);
}