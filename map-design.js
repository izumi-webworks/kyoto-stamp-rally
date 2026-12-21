// Kyomeguri D map appearance (from map-test.html)
function applyKyomeguriMapDesign(map) {
map.on("load", function () {

            const layers = map.getStyle().layers;

            layers.forEach(function (layer) {

                const id = layer.id;
                const type = layer.type;
                const sourceLayer = layer["source-layer"];// 国道・府道などの路線番号を非表示

if (type === "symbol" &&
    sourceLayer === "transportation_name") {

    const roadLabel = JSON.stringify(
        layer.layout || {}
    );

    if (/\bref\b/i.test(roadLabel) ||
        /shield/i.test(id)) {

        map.setLayoutProperty(
            id, "visibility", "none"
        );

        return;
    }
}// 地名・施設名を日本語優先で表示

if (type === "symbol" &&
    layer.layout &&
    layer.layout["text-field"]) {

    const textField = JSON.stringify(
        layer.layout["text-field"]
    );

    if (textField.includes("name") &&
        !textField.includes('"ref"')) {

        map.setLayoutProperty(
            id,
            "text-field",
            [
                "coalesce",
                ["get", "name:ja"],
                ["get", "name:nonlatin"],
                ["get", "name"],
                ""
            ]
        );

    }
}

                // 細かな地域名を非表示にする

if (type === "symbol" &&
    sourceLayer === "place" &&
    layer.layout &&
    layer.layout["text-field"]) {

    map.setLayoutProperty(
        id,
        "text-field",
        [
            "case",
            [
                "in",
                ["get", "class"],
                ["literal", [
                    "suburb",
                    "neighbourhood",
                    "quarter",
                    "hamlet",
                    "locality",
                    "isolated_dwelling"
                ]]
            ],
            "",
            [
                "coalesce",
                ["get", "name:ja"],
                ["get", "name:nonlatin"],
                ["get", "name"],
                ""
            ]
        ]
    );
}// 地面
                if (type === "background") {
                    map.setPaintProperty(
                        id, "background-color", "#F8F5EE"
                    );
                }

                // 建物
                if (type === "fill" &&
                    sourceLayer === "building") {

                    map.setPaintProperty(
                        id, "fill-color", "#E5DFD5"
                    );
                }

                // 川・水域
                if (type === "fill" &&
                    sourceLayer === "water") {

                    map.setPaintProperty(
                        id, "fill-color", "#B5CBD1"
                    );
                }

                // 緑地・公園
                if (type === "fill" &&
                    (sourceLayer === "park" ||
                     /park|grass|wood|forest|garden/.test(id))) {

                    map.setPaintProperty(
                        id, "fill-color", "#D5DFCD"
                    );
                }

              
        // 鉄道路線の色と表示範囲を変更
if (type === "line" &&
    sourceLayer === "transportation" &&
    /rail|transit|tram|subway/.test(id)) {

    map.setPaintProperty(
        id,
        "line-color",
        /dash/.test(id) ? "#707070" : "#A0A0A0"
    );

    map.setLayerZoomRange(id, 0, layer.maxzoom ?? 24);

    map.setPaintProperty(id, "line-opacity", 1);

    map.setPaintProperty(id, "line-width", [
        "interpolate", ["linear"], ["zoom"],
        8, 1.2,
        12, 1.5,
        16, 2,
        20, 3
    ]);

    return;
} // 道路の種類に応じて色を変更

if (type === "line" &&
    sourceLayer === "transportation" &&
    /road|street|highway|bridge|tunnel/.test(id) &&
    !/rail|path|footway|cycleway/.test(id)) {

    const isCasing = /casing|outline/.test(id);

    map.setPaintProperty(
        id,
        "line-color",
        [
            "match",
            ["get", "class"],

           // 主要幹線道路
["motorway", "trunk", "primary"],
isCasing ? "#B68E88" : "#D8B0AC",

// 比較的大きな道路
["secondary", "tertiary"],
isCasing ? "#CDBB96" : "#E8D7B1",

            // その他の道路
            isCasing ? "#D8D2C4" : "#FFFFFF"
        ]
    );

}
            });

        });
map.on("load", function () {

    const sources = map.getStyle().sources;

    const vectorSource = Object.keys(sources).find(
        function (key) {
            return sources[key].type === "vector";
        }
    );

    if (!vectorSource) {
        return;
    }

    // 縮小時から表示する主要施設

    const majorCategories = [
    "university",
    "college",
    "park",
    "garden"
];

    // 拡大したときに表示する施設

    const detailCategories = [
        "school",
        "restaurant",
        "cafe",
        "fast_food",
        "food_court",
        "bakery",
        "ice_cream",
        "bar",
        "pub",
        "shop",
        "convenience",
        "grocery",
        "supermarket",
        "department_store",
        "mall",
        "clothing_store",
        "clothes",
        "gift",
        "books",
        "bookshop",
        "chemist",
        "pharmacy",
        "florist",
        "hardware",
        "electronics"
    ];

    // 施設名を表示する共通処理

    function addPoiLabels(
        layerId, categories, minZoom, textSize, textColor
    ) {

        map.addLayer({

            id: layerId,

            type: "symbol",

            source: vectorSource,

            "source-layer": "poi",

            minzoom: minZoom,

            filter: [
                "any",
                [
                    "in",
                    ["get", "class"],
                    ["literal", categories]
                ],
                [
                    "in",
                    ["get", "subclass"],
                    ["literal", categories]
                ]
            ],

            layout: {

                "text-field": [
                    "coalesce",
                    ["get", "name:ja"],
                    ["get", "name:nonlatin"],
                    ["get", "name"],
                    ""
                ],

                "text-font": ["Noto Sans Regular"],

                "text-size": textSize,

                "text-anchor": "center",

                "text-padding": 5,

                "text-allow-overlap": false

            },

            paint: {

                "text-color": textColor,

                "text-halo-color": "#F8F5EE",

                "text-halo-width": 1.5

            }

        });

    }

    // 主要観光地・大学・駅など

    addPoiLabels(
        "kyomeguri-major-poi",
        majorCategories,
        12,
        13,
        "#315C48"
    );

    // 飲食店・コンビニ・学校など

    addPoiLabels(
        "kyomeguri-detail-poi",
        detailCategories,
        16,
        11,
        "#777777"
    );// バス停のアイコンを作成
const busCanvas = document.createElement("canvas");
busCanvas.width = 48;
busCanvas.height = 48;

const ctx = busCanvas.getContext("2d");
ctx.scale(2, 2);

// 背景
ctx.fillStyle = "#546C82";
ctx.beginPath();
ctx.roundRect(1, 1, 22, 22, 5);
ctx.fill();

// バスの車体
ctx.fillStyle = "#FFFFFF";
ctx.beginPath();
ctx.roundRect(5, 4, 14, 15, 3);
ctx.fill();

// フロントガラス
ctx.fillStyle = "#546C82";
ctx.fillRect(7, 7, 10, 6);

// ヘッドライト
ctx.beginPath();
ctx.arc(8, 16, 1.3, 0, Math.PI * 2);
ctx.arc(16, 16, 1.3, 0, Math.PI * 2);
ctx.fill();

// タイヤ
ctx.fillStyle = "#FFFFFF";
ctx.fillRect(6, 18, 3, 3);
ctx.fillRect(15, 18, 3, 3);

// アイコンを地図に登録
map.addImage(
    "kyomeguri-bus-icon",
    ctx.getImageData(0, 0, 48, 48),
    { pixelRatio: 2 }
);

// バス停のアイコンを表示
map.addLayer({
    id: "kyomeguri-bus-symbol",
    type: "symbol",
    source: vectorSource,
    "source-layer": "poi",
    minzoom: 17,

    filter: [
        "any",
        ["in", ["get", "class"],
            ["literal", ["bus", "bus_stop", "bus_station"]]],
        ["in", ["get", "subclass"],
            ["literal", ["bus", "bus_stop", "bus_station"]]]
    ],

    layout: {
        "icon-image": "kyomeguri-bus-icon",
        "icon-size": 0.8,
        "icon-allow-overlap": true
    }
});

// バス停の名称を表示
addPoiLabels(
    "kyomeguri-bus-poi",
    ["bus", "bus_stop", "bus_station"],
    17,
    11,
    "#555555"
);

map.setLayoutProperty(
    "kyomeguri-bus-poi", "text-allow-overlap", true
);

map.setLayoutProperty(
    "kyomeguri-bus-poi", "text-anchor", "top"
);

map.setLayoutProperty(
    "kyomeguri-bus-poi", "text-offset", [0, 1.2]
);

// 鉄道駅のアイコンを作成
const trainCanvas = document.createElement("canvas");
trainCanvas.width = 48;
trainCanvas.height = 48;

const trainCtx = trainCanvas.getContext("2d");
trainCtx.scale(2, 2);

// 背景
trainCtx.fillStyle = "#315C48";
trainCtx.beginPath();
trainCtx.roundRect(1, 1, 22, 22, 5);
trainCtx.fill();

// 電車の車体
trainCtx.fillStyle = "#FFFFFF";
trainCtx.beginPath();
trainCtx.roundRect(5, 3, 14, 15, 4);
trainCtx.fill();

// フロントガラス
trainCtx.fillStyle = "#315C48";
trainCtx.fillRect(7, 6, 4, 6);
trainCtx.fillRect(13, 6, 4, 6);

// ヘッドライト
trainCtx.beginPath();
trainCtx.arc(8, 15, 1.2, 0, Math.PI * 2);
trainCtx.arc(16, 15, 1.2, 0, Math.PI * 2);
trainCtx.fill();

// 線路
trainCtx.strokeStyle = "#FFFFFF";
trainCtx.lineWidth = 1.5;
trainCtx.lineCap = "round";

trainCtx.beginPath();
trainCtx.moveTo(9, 18);
trainCtx.lineTo(6, 21);
trainCtx.moveTo(15, 18);
trainCtx.lineTo(18, 21);
trainCtx.moveTo(8, 20);
trainCtx.lineTo(16, 20);
trainCtx.stroke();

// アイコンを地図に登録
map.addImage(
    "kyomeguri-train-icon",
    trainCtx.getImageData(0, 0, 48, 48),
    { pixelRatio: 2 }
);

// 鉄道駅の名称を表示
addPoiLabels(
    "kyomeguri-station-poi",
    ["railway", "station", "halt"],
    12,
    12,
    "#315C48"
);

// 鉄道駅のアイコンを表示
map.setLayoutProperty(
    "kyomeguri-station-poi", "icon-image",
    "kyomeguri-train-icon"
);

map.setLayoutProperty(
    "kyomeguri-station-poi", "icon-size", 0.9
);

map.setLayoutProperty(
    "kyomeguri-station-poi", "text-anchor", "top"
);

map.setLayoutProperty(
    "kyomeguri-station-poi", "text-offset", [0, 1.2]
);

map.setLayoutProperty(
    "kyomeguri-station-poi", "text-optional", true
);

// 観光地・寺社のアイコンを作成する共通処理
function createSightIcon(id, color, kind) {
    const canvas = document.createElement("canvas");
    canvas.width = 48;
    canvas.height = 48;

    const c = canvas.getContext("2d");
    c.scale(2, 2);

    // 背景
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(1, 1, 22, 22, 5);
    c.fill();

    c.fillStyle = "#FFFFFF";

    if (kind === "temple") {

        // 和風建築の屋根
        c.beginPath();
        c.moveTo(3, 10);
        c.lineTo(12, 4);
        c.lineTo(21, 10);
        c.closePath();
        c.fill();

        // 建物
        c.fillRect(6, 11, 12, 8);

        // 入口
        c.fillStyle = color;
        c.fillRect(10, 14, 4, 5);

        // 土台
        c.fillStyle = "#FFFFFF";
        c.fillRect(4, 19, 16, 2);

    } else {

        // カメラ本体
        c.beginPath();
        c.roundRect(4, 8, 16, 12, 2);
        c.fill();

        // カメラ上部
        c.fillRect(9, 5, 6, 4);

        // レンズ
        c.fillStyle = color;
        c.beginPath();
        c.arc(12, 14, 4, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = "#FFFFFF";
        c.beginPath();
        c.arc(12, 14, 2, 0, Math.PI * 2);
        c.fill();
    }

    map.addImage(
        id,
        c.getImageData(0, 0, 48, 48),
        { pixelRatio: 2 }
    );
}

// 寺社のアイコン
createSightIcon(
    "kyomeguri-temple-icon",
    "#A56C60",
    "temple"
);

// 観光地のアイコン
createSightIcon(
    "kyomeguri-sight-icon",
    "#A28A58",
    "camera"
);

// 寺社の名称を表示
addPoiLabels(
    "kyomeguri-temple-poi",
    ["place_of_worship", "buddhist", "shinto"],
    12,
    12,
    "#805349"
);

// その他の観光地の名称を表示
addPoiLabels(
    "kyomeguri-sight-poi",
    [
        "attraction",
        "museum",
        "gallery",
        "castle",
        "monument",
        "memorial",
        "historic",
        "ruins",
        "viewpoint",
        "art_gallery",
        "zoo",
        "aquarium",
        "theme_park"
    ],
    12,
    12,
    "#806C45"
);

// アイコンと名称の表示設定
[
    ["kyomeguri-temple-poi", "kyomeguri-temple-icon"]
].forEach(function (item) {

    map.setLayoutProperty(
        item[0], "icon-image", item[1]
    );

    map.setLayoutProperty(
        item[0], "icon-size", 0.8
    );

    map.setLayoutProperty(
        item[0], "text-anchor", "top"
    );

    map.setLayoutProperty(
        item[0], "text-offset", [0, 1.1]
    );

    map.setLayoutProperty(
        item[0], "text-optional", true
    );

    map.setLayoutProperty(
        item[0], "icon-optional", true
    );
});});
}
