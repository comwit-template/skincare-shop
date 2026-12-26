/**
 * 견본 상점의 내용. 연결하기 전에는 이 파일을 고치면 화면이 바뀌고, `pnpm seed:catalog` 가 그대로 DB 로 옮긴다.
 * 사진은 `public/sample/` 에 두고 확장자까지 적는다. 카테고리와 상품의 `id` 는 주소로도 쓰므로 영문 소문자, 숫자, 하이픈만 쓴다.
 * 상품의 첫 사진은 흰 바탕에서 찍는다. 화면이 흰색을 지우고 용기만 물에 담근다.
 */
type Option = { name: string; values: string[] };
export type SampleItem = {
  id: string;
  name: string;
  /** 상품명 위에 가늘게 나오는 영어 이름. */
  label?: string;
  category: string;
  price: number;
  description: string;
  images: string[];
  /** 옵션마다 값을 모두 곱해 SKU 를 만든다. 비우면 옵션 없는 상품 하나다. */
  options?: Option[];
  /** 옵션 조합마다 값이 다를 때. 값을 `/` 로 잇고, 싼 것부터 적는다. */
  prices?: Record<string, number>;
  /** 품절로 보일 옵션 조합. 값을 `/` 로 잇는다. */
  soldOut?: string[];
  /** 옵션 값에 붙이는 색과 사진. */
  swatches?: { value: string; color?: string; image?: string }[];
  /** 아래 `concerns` 의 이름. 거르기와 「루틴 만들기」가 이것으로 고른다. 앞에 있는 상품이 먼저 놓인다. */
  concerns?: string[];
  /** 아래 `textures` 의 이름. */
  texture?: string;
  ingredients?: [name: string, text: string][];
  howto?: string[];
  scenes?: { image: string; title: string; text: string }[];
  facts?: [name: string, value: string][];
  table?: { title: string; columns: string[]; rows: string[][] };
};

/** 견본 사진의 크기. 종류는 파일 이름의 끝이나 앞으로 안다. */
export function pictureSize(file: string): [width: number, height: number] {
  if (/^banner.+-m\./.test(file)) return [1080, 1440];
  if (file.startsWith("banner")) return [1900, 828];
  if (file.startsWith("texture")) return [900, 900];
  return [1000, 1250];
}

/** 바르는 순서대로 적는다. 여기 순서가 메뉴와 「루틴 만들기」의 순서다. */
export const categories: { id: string; name: string; image?: string }[] = [
  { id: "cleanser", name: "세안" },
  { id: "toner", name: "토너" },
  { id: "essence", name: "에센스" },
  { id: "serum", name: "세럼" },
  { id: "cream", name: "크림" },
];

/** 몇 단계를 골랐을 때부터 들어가는지. 3단계면 세안, 토너, 크림이다. */
export const routine: { category: string; from: 3 | 4 | 5 }[] = [
  { category: "cleanser", from: 3 },
  { category: "toner", from: 3 },
  { category: "essence", from: 5 },
  { category: "serum", from: 4 },
  { category: "cream", from: 3 },
];

export const concerns = [
  { name: "건조한 날", text: "토너로 수분을 보충한 뒤 크림으로 마무리하세요." },
  { name: "번들거리는 날", text: "세안 후 가벼운 제형을 얇게 펴 바르세요." },
  { name: "예민한 날", text: "문지르지 말고 손바닥으로 가볍게 눌러 바르세요." },
  { name: "푸석한 날", text: "묽은 제품부터 한 겹씩 덧바르세요." },
  {
    name: "거친 날",
    text: "토너 패드로 부드럽게 닦고 거친 부위에는 밤을 덧바르세요.",
  },
];

export const textures = [
  { name: "젤", image: "texture-gel.webp" },
  { name: "폼", image: "texture-foam.webp" },
  { name: "오일", image: "texture-oil.webp" },
  { name: "워터", image: "texture-water.webp" },
  { name: "밀크", image: "texture-milk.webp" },
  { name: "앰플", image: "texture-ampoule.webp" },
  { name: "크림", image: "texture-cream.webp" },
  { name: "밤", image: "texture-balm.webp" },
];

const shots = (id: string) => [`${id}.webp`, `${id}-scene.webp`];
const sizes = (prices: Record<string, number>) => ({
  price: Object.values(prices)[0],
  options: [{ name: "용량", values: Object.keys(prices) }],
  prices,
});

export const items: SampleItem[] = [
  {
    id: "first-drop",
    label: "first drop",
    name: "퍼스트 드롭 젤 클렌저",
    category: "cleanser",
    ...sizes({ "150ml": 18000, "300ml": 29000 }),
    description:
      "거품이 적은 투명 젤 클렌저입니다. 아침에 가볍게 세안할 때 쓰기 좋습니다.",
    images: shots("first-drop"),
    concerns: ["건조한 날", "예민한 날", "번들거리는 날"],
    texture: "젤",
    ingredients: [
      ["글리세린", "씻는 동안에도 촉촉한 느낌을 남겨요."],
      ["베타인", "사탕무에서 얻은 보습 성분이에요."],
      ["알란토인", "부드러운 사용감을 더해요."],
    ],
    howto: [
      "젖은 손에 1~2회 펌핑해 주세요.",
      "얼굴에 원을 그리듯 문지른 뒤 미지근한 물로 헹궈 주세요.",
    ],
    scenes: [
      {
        image: "texture-gel.webp",
        title: "거품이 적은 투명한 젤",
        text: "손에서 물과 섞이면 얇은 막처럼 펴져요.",
      },
    ],
  },
  {
    id: "still-water",
    label: "still water",
    name: "스틸 워터 토너",
    category: "toner",
    ...sizes({ "200ml": 22000, "400ml": 36000 }),
    description:
      "물처럼 묽은 토너입니다. 세안 후 물기가 마르기 전에 손바닥으로 눌러 바르세요.",
    images: shots("still-water"),
    concerns: ["건조한 날", "번들거리는 날", "예민한 날"],
    texture: "워터",
    ingredients: [
      ["히알루론산", "수분을 머금는 보습 성분이에요."],
      ["판테놀", "촉촉함이 오래 남게 도와요."],
      ["글리세린", "피부에 수분감을 더해요."],
    ],
    howto: [
      "손바닥에 동전 크기만큼 덜어 주세요.",
      "얼굴을 감싸듯 눌러 바르고 건조한 곳에는 한 번 더 덧바르세요.",
    ],
    scenes: [
      {
        image: "texture-water.webp",
        title: "맑고 묽은 워터",
        text: "끈적임이 남지 않아 여러 번 겹쳐 바르기 좋아요.",
      },
    ],
  },
  {
    id: "clear-drop",
    label: "clear drop",
    name: "클리어 드롭 세럼",
    category: "serum",
    ...sizes({ "30ml": 32000, "50ml": 46000 }),
    description: "얼굴 전체에 얇게 펴 바르는 투명한 수분 세럼입니다.",
    images: shots("clear-drop"),
    concerns: ["건조한 날", "번들거리는 날"],
    texture: "앰플",
    ingredients: [
      ["히알루론산", "수분을 머금는 보습 성분이에요."],
      ["베타인", "산뜻하게 마무리돼요."],
      ["녹차추출물", "산뜻한 사용감을 더해요."],
    ],
    howto: [
      "토너를 바른 뒤 스포이트로 2~3방울 덜어 주세요.",
      "볼에서 바깥쪽으로 펴 바르고 남은 세럼은 목에 발라 주세요.",
    ],
    scenes: [
      {
        image: "texture-ampoule.webp",
        title: "또르르 맺히는 앰플",
        text: "살짝 도톰해서 잘 흘러내리지 않아요.",
      },
    ],
  },
  {
    id: "water-cream",
    label: "water cream",
    name: "워터 크림",
    category: "cream",
    ...sizes({ "50ml": 34000, "100ml": 56000 }),
    description: "가볍고 보송한 마무리를 원할 때 쓰기 좋은 젤 크림입니다.",
    images: shots("water-cream"),
    concerns: ["번들거리는 날", "푸석한 날"],
    texture: "젤",
    ingredients: [
      ["스쿠알란", "가볍게 덮어 촉촉함을 지켜요."],
      ["판테놀", "바르고 난 뒤가 편안해요."],
      ["히알루론산", "산뜻한 수분감을 더해요."],
    ],
    howto: [
      "마지막 단계에 진주알 크기만큼 덜어 주세요.",
      "얼굴 전체에 펴 바른 뒤 손바닥으로 가볍게 눌러 주세요.",
    ],
    scenes: [
      {
        image: "texture-gel.webp",
        title: "물방울이 맺히는 젤 크림",
        text: "문지르면 금세 투명해지고 겉은 보송해요.",
      },
    ],
  },
  {
    id: "soft-foam",
    label: "soft foam",
    name: "소프트 폼 클렌저",
    category: "cleanser",
    ...sizes({ "150ml": 17000 }),
    description: "펌프를 누르면 바로 거품이 나오는 폼 클렌저입니다.",
    images: shots("soft-foam"),
    concerns: ["푸석한 날", "예민한 날"],
    texture: "폼",
    ingredients: [
      ["쌀추출물", "부드럽게 씻기도록 도와요."],
      ["글리세린", "세안 후 촉촉한 느낌을 남겨요."],
    ],
    howto: [
      "2회 펌핑한 거품을 물기 있는 얼굴에 올려 주세요.",
      "손끝으로 거품을 부드럽게 문지른 뒤 충분히 헹궈 주세요.",
    ],
    scenes: [
      {
        image: "texture-foam.webp",
        title: "촘촘하고 작은 거품",
        text: "손으로 따로 거품을 낼 필요가 없어요.",
      },
    ],
  },
  {
    id: "rain-oil",
    label: "rain oil",
    name: "레인 클렌징 오일",
    category: "cleanser",
    ...sizes({ "200ml": 26000 }),
    description:
      "메이크업을 지울 때 마른 얼굴에 먼저 바르는 클렌징 오일입니다.",
    images: shots("rain-oil"),
    concerns: ["거친 날", "푸석한 날"],
    texture: "오일",
    ingredients: [
      ["해바라기씨오일", "가볍게 미끄러지는 식물성 오일이에요."],
      ["호호바오일", "부드럽게 문질러져요."],
    ],
    howto: [
      "마른 손에 2~3회 펌핑한 뒤 물기 없는 얼굴에 부드럽게 문질러 주세요.",
      "물을 조금씩 섞어 오일이 우윳빛으로 변하면 헹궈 주세요.",
    ],
    scenes: [
      {
        image: "texture-oil.webp",
        title: "맑고 가벼운 오일",
        text: "묵직하지 않아 씻고 난 뒤 미끈거림이 적어요.",
      },
    ],
  },
  {
    id: "milk-rain",
    label: "milk rain",
    name: "밀크 레인 토너",
    category: "toner",
    ...sizes({ "200ml": 26000 }),
    description: "로션처럼 부드러운 사용감의 우윳빛 토너입니다.",
    images: shots("milk-rain"),
    concerns: ["푸석한 날", "건조한 날"],
    texture: "밀크",
    ingredients: [
      ["세라마이드", "촉촉함을 유지하는 보습 성분이에요."],
      ["쌀추출물", "부드러운 우윳빛을 내요."],
      ["스쿠알란", "가볍게 감싸요."],
    ],
    howto: [
      "용기를 흔든 뒤 손에 덜어 주세요.",
      "볼과 이마부터 천천히 눌러 바르세요.",
    ],
    scenes: [
      {
        image: "texture-milk.webp",
        title: "묽은 우윳빛 밀크",
        text: "바르면 하얗게 남지 않고 투명해져요.",
      },
    ],
  },
  {
    id: "wet-pad",
    label: "wet pad",
    name: "웻 패드 토너",
    category: "toner",
    ...sizes({ "60매": 24000 }),
    description:
      "토너를 적신 순면 패드입니다. 세안 후 피부를 닦거나 볼에 잠깐 올려 두세요.",
    images: shots("wet-pad"),
    concerns: ["거친 날"],
    texture: "워터",
    ingredients: [
      ["판테놀", "닦은 자리가 편안해요."],
      ["베타인", "촉촉함을 남겨요."],
    ],
    howto: [
      "세안 후 도톰한 면으로 얼굴을 한 번 닦아 주세요.",
      "패드를 뒤집어 건조한 곳에 약 3분간 올려 두세요.",
    ],
    scenes: [
      {
        image: "texture-water.webp",
        title: "토너를 넉넉히 머금은 순면",
        text: "토너를 바닥에 고일 만큼 담았어요.",
      },
    ],
  },
  {
    id: "mist-layer",
    label: "mist layer",
    name: "미스트 레이어 에센스",
    category: "essence",
    ...sizes({ "100ml": 21000 }),
    description:
      "얼굴에 손을 대지 않고 덧바를 수 있는 미스트 타입 에센스입니다.",
    images: shots("mist-layer"),
    concerns: ["푸석한 날", "예민한 날", "번들거리는 날"],
    texture: "워터",
    ingredients: [
      ["글리세린", "미스트에 촉촉한 사용감을 더해요."],
      ["알란토인", "순한 사용감을 더해요."],
    ],
    howto: [
      "얼굴에서 한 뼘 떨어진 곳에서 2~3회 뿌려 주세요.",
      "미스트가 마르기 전에 다음 제품을 바르세요.",
    ],
    scenes: [
      {
        image: "texture-water.webp",
        title: "아주 고운 물 입자",
        text: "메이크업 위에 뿌려도 물방울이 크게 맺히지 않아요.",
      },
    ],
  },
  {
    id: "deep-puddle",
    label: "deep puddle",
    name: "딥 퍼들 에센스",
    category: "essence",
    ...sizes({ "100ml": 28000, "150ml": 38000 }),
    description:
      "토너 다음에 바르는 수분 에센스입니다. 묽은 미스트보다 도톰한 제형입니다.",
    images: shots("deep-puddle"),
    concerns: ["건조한 날", "거친 날"],
    texture: "앰플",
    ingredients: [
      ["히알루론산", "수분을 머금는 보습 성분이에요."],
      ["글리세린", "촉촉함이 이어져요."],
      ["병풀추출물", "병풀에서 얻은 식물성 성분이에요."],
    ],
    howto: [
      "손바닥에 덜어 양손에 넓게 펴 주세요.",
      "양손으로 얼굴을 감싸 천천히 눌러 주세요.",
    ],
    scenes: [
      {
        image: "texture-ampoule.webp",
        title: "도톰하게 고이는 에센스",
        text: "손바닥으로 감싸듯 눌러 바르기 좋아요.",
      },
    ],
  },
  {
    id: "calm-drop",
    label: "calm drop",
    name: "캄 드롭 세럼",
    category: "serum",
    ...sizes({ "30ml": 34000 }),
    description: "토너 다음에 가볍게 덧바르는 우윳빛 세럼입니다.",
    images: shots("calm-drop"),
    concerns: ["예민한 날", "푸석한 날"],
    texture: "밀크",
    ingredients: [
      ["병풀추출물", "순한 사용감으로 매일 쓰기 좋아요."],
      ["판테놀", "편안하고 촉촉하게 마무리돼요."],
      ["세라마이드", "부드럽게 감싸요."],
    ],
    howto: [
      "토너를 바른 뒤 3~4방울 덜어 주세요.",
      "문지르지 말고 손끝으로 눌러 바르세요.",
    ],
    scenes: [
      {
        image: "texture-milk.webp",
        title: "묽은 우윳빛 세럼",
        text: "한 겹씩 얇게 덧바르기 좋아요.",
      },
    ],
  },
  {
    id: "dew-drop",
    label: "dew drop",
    name: "듀 드롭 세럼",
    category: "serum",
    ...sizes({ "40ml": 38000 }),
    description: "메이크업 전에 은은한 윤기를 더하는 크림 타입 세럼입니다.",
    images: shots("dew-drop"),
    concerns: ["거친 날"],
    texture: "크림",
    ingredients: [
      ["스쿠알란", "매끈하게 펴 발려요."],
      ["쌀추출물", "결이 부드럽게 느껴져요."],
    ],
    howto: [
      "1회 펌핑해 볼, 이마, 턱에 나눠 찍어 주세요.",
      "피부 결을 따라 바깥쪽으로 펴 바르세요.",
    ],
    scenes: [
      {
        image: "texture-cream.webp",
        title: "은은하게 빛나는 크림 세럼",
        text: "펄 없이 물기만으로 윤이 나요.",
      },
    ],
  },
  {
    id: "cloud-cream",
    label: "cloud cream",
    name: "클라우드 크림",
    category: "cream",
    ...sizes({ "50ml": 38000, "80ml": 54000 }),
    description: "건조한 볼과 입가에 눌러 바르는 진한 보습 크림입니다.",
    images: shots("cloud-cream"),
    concerns: ["건조한 날", "예민한 날"],
    texture: "크림",
    ingredients: [
      ["시어버터", "진하게 감싸는 보습 성분이에요."],
      ["세라마이드", "촉촉함이 오래 남아요."],
      ["스쿠알란", "무겁지 않게 펴 발려요."],
    ],
    howto: [
      "손등에 덜어 체온으로 살짝 녹여 주세요.",
      "건조한 볼과 입가부터 눌러 바르세요.",
    ],
    scenes: [
      {
        image: "texture-cream.webp",
        title: "모양이 살아 있는 진한 크림",
        text: "보기보다 가볍게 녹아 끈적임이 적어요.",
      },
    ],
  },
  {
    id: "night-balm",
    label: "night balm",
    name: "나이트 레인 밤",
    category: "cream",
    ...sizes({ "40g": 42000 }),
    description: "잠들기 전 입가와 팔꿈치처럼 거친 부위에 덧바르는 밤입니다.",
    images: shots("night-balm"),
    concerns: ["거친 날"],
    texture: "밤",
    ingredients: [
      ["시어버터", "단단했다가 손끝에서 녹아요."],
      ["호호바오일", "매끈한 막을 만들어요."],
    ],
    howto: [
      "콩알만큼 덜어 손끝으로 녹여 주세요.",
      "마지막 단계에 거친 곳부터 얇게 펴 바르세요.",
    ],
    scenes: [
      {
        image: "texture-balm.webp",
        title: "손끝에서 녹는 반투명 밤",
        text: "녹으면 오일처럼 얇아져요.",
      },
    ],
  },
];

/** 짧은 영어 제목은 화면 폭만큼 크게, 한글 제목은 읽기 좋은 크기로 나온다. `category` 나 `product`, `href` 하나를 고른다. */
export const banners: {
  /** 가로 2.3:1. 상품이나 얼굴은 오른쪽 위에, 아래 4분의 1은 비워 둔다. */
  image: string;
  /** 휴대폰용 세로 3:4. 아래 3분의 1은 비워 둔다. 비우면 가로 사진을 쓴다. */
  mobileImage?: string;
  color: string;
  title: string;
  text: string;
  category?: string;
  product?: string;
  href?: string;
}[] = [
  {
    image: "banner-1.webp",
    mobileImage: "banner-1-m.webp",
    color: "#dbe4e8",
    title: "soft rain",
    text: "피부 고민별 루틴 만들기",
    href: "/routine",
  },
  {
    image: "banner-2.webp",
    mobileImage: "banner-2-m.webp",
    color: "#e1e8eb",
    title: "still water",
    text: "세안 후 첫 단계, 토너 고르기",
    category: "toner",
  },
  {
    image: "banner-3.webp",
    mobileImage: "banner-3-m.webp",
    color: "#dfe5e8",
    title: "bare day",
    text: "젤·폼·오일 클렌저 비교하기",
    category: "cleanser",
  },
  {
    image: "banner-4.webp",
    mobileImage: "banner-4-m.webp",
    color: "#e4eaec",
    title: "clear drop",
    text: "2~3방울로 얇게 펴 바르는 수분 세럼",
    product: "clear-drop",
  },
];

/** 첫 번째 진열은 배너 아래 끝에 네 개까지 걸쳐 놓인다. */
export const sections: { title: string; image?: string; items: string[] }[] = [
  {
    title: "비 갠 아침의 네 가지",
    items: ["still-water", "first-drop", "clear-drop", "water-cream"],
  },
  {
    title: "아침은 짧게",
    image: "section-man.webp",
    items: ["soft-foam", "mist-layer", "calm-drop", "water-cream"],
  },
  {
    title: "밤에는 한 겹 더",
    image: "section-hand.webp",
    items: ["rain-oil", "milk-rain", "dew-drop", "night-balm"],
  },
];

/** 판매 전 포장과 대조한 전성분, 기능성 심사 내용, 사용기한, 책임판매업자, 제조국, 주의사항은 상품별 facts에 입력한다. */
export const legalFacts: [name: string, value: string][] = [];
export const detailNotice = "";
