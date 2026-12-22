/**
 * 人物、文物與合照資料。
 * 內容整理自「彰基文史博物館文史資料庫」，sid 是該資料庫的條目編號，可對照原文。
 */

export type PersonId =
  | "linyc" | "moody" | "lan" | "lian"
  | "douglas" | "maxwell" | "campbell" | "russell"
  | "arthur" | "elliott" | "mumford" | "brooking" | "holmes"
  | "dabi" | "gao"
  | "little" | "cumming" | "chen" | "lin" | "livingston";

/** 外貌特徵，用來挑出容易混淆的名牌 */
type Look = "man" | "woman" | "beard" | "moustache" | "glasses" | "cap" | "young" | "local";

export interface Person {
  id: PersonId;
  name: string;
  latin?: string;
  years?: string;
  role: string;
  /** 說明牌：不透露姓名的線索 */
  clue: string;
  story: string;
  look: Look[];
  /** 第幾關首次登場 */
  since: number;
  sid: number;
}

export const PEOPLE: Person[] = [
  {
    id: "lan", name: "蘭大衛", latin: "David Landsborough III", years: "1870–1957", role: "創院院長",
    clue: "1896 年底到彰化開醫館，一做就是四十年。",
    story: "從愛丁堡大學醫學院畢業就來臺灣，1896 年底在彰化開設醫館，服務四十年。當地人說：「南門媽祖宮，西門蘭醫生。」",
    look: ["man"], since: 1, sid: 773,
  },
  {
    id: "lian", name: "連瑪玉", latin: "Marjorie Landsborough", years: "1884–1984", role: "宣教師、醫師娘",
    clue: "她把自己腿上的四片皮膚，給了一個 13 歲的孩子。",
    story: "1909 年受派來臺，在臺南教音樂，1912 年嫁給蘭大衛。1928 年，她讓丈夫割下自己腿上的四片皮膚，植給病童周金耀。",
    look: ["woman", "young"], since: 1, sid: 808,
  },
  {
    id: "moody", name: "梅監務", latin: "Campbell Naismith Moody", years: "1865–1940", role: "牧師",
    clue: "走到空地就吹響號角，等人圍過來再開始講道。",
    story: "蘇格蘭牧師，1895 年和蘭大衛同船來臺，一起到彰化。他帶著號角走遍中部，建立超過二十間教會。",
    look: ["man", "glasses"], since: 1, sid: 794,
  },
  {
    id: "linyc", name: "林燕臣", role: "臺語老師",
    clue: "臺南府的秀才，教剛上岸的宣教師說臺語。",
    story: "臺南府的秀才。蘭大衛和梅監務剛到臺灣時，臺語就是跟他學的。他 1898 年受洗，後來成為牧師。",
    look: ["man", "moustache", "local"], since: 1, sid: 1333,
  },
  {
    id: "douglas", name: "杜嘉德", latin: "Carstairs Douglas", years: "1830–1877", role: "廈門的牧師",
    clue: "編了一部廈門話辭典，後來的人靠它學臺語。",
    story: "駐在廈門的牧師，1858 年就寫信回英國，建議到臺灣宣教。他在 1873 年出版廈門話辭典，成為後來宣教師學臺語的工具書。",
    look: ["man", "beard"], since: 2, sid: 789,
  },
  {
    id: "maxwell", name: "馬雅各", latin: "James Laidlaw Maxwell", years: "1836–1921", role: "首位醫療宣教師",
    clue: "1865 年上岸，臺灣的基督教醫療從他開始。",
    story: "先和杜嘉德來臺灣考察，1865 年正式到臺灣行醫。臺灣的近代基督教醫療，從這一年算起。",
    look: ["man", "beard", "glasses"], since: 2, sid: 667,
  },
  {
    id: "campbell", name: "甘為霖", latin: "William Campbell", years: "1841–1921", role: "中部教會開拓者",
    clue: "1890 年陪一位年輕醫師到中部，找地方設醫館。",
    story: "1871 年來臺的蘇格蘭牧師。1890 年，他陪盧加閔到中部找地方設醫館；1912 年，又為蘭大衛和連瑪玉主持婚禮。",
    look: ["man", "beard"], since: 2, sid: 790,
  },
  {
    id: "russell", name: "盧加閔", latin: "Gavin Russell", years: "1866–1892", role: "大社醫館醫師",
    clue: "22 歲來臺，在大社開醫館，兩年後病逝。",
    story: "22 歲來臺。1890 年在大社（今臺中神岡）開設醫館，是中部西式醫療的起點，兩年後病逝。蘭大衛就是來接他的工作。",
    look: ["man", "young"], since: 2, sid: 791,
  },
  {
    id: "arthur", name: "洪伯祺", latin: "Margaret Christian Arthur", years: "？–1959", role: "首位專業護士",
    clue: "彰基第一位專業護士，後來嫁給教她臺語的牧師。",
    story: "1919 年到彰化，是彰基第一位專業護士。她跟梅監務牧師學臺語，1921 年兩人在淡水結婚。",
    look: ["woman", "cap", "young"], since: 3, sid: 798,
  },
  {
    id: "elliott", name: "烈以利", latin: "Isabel Elliott", years: "1881–1971", role: "護理訓練創辦人",
    clue: "加拿大籍護士，開辦了彰基的護理訓練班。",
    story: "加拿大籍護士，1912 年來臺，在彰基開辦護理訓練班。1928 年周金耀送到醫院時，最先替他清理傷口的就是她。",
    look: ["woman", "cap", "glasses"], since: 3, sid: 859,
  },
  {
    id: "brooking", name: "巫瑪玉", latin: "Marjorie Amy Brooking", years: "1906–1934", role: "開刀房護士",
    clue: "開刀房護士，服務不到一年就病逝。",
    story: "1933 年 9 月到任，隔年 6 月高燒病逝。父母把為她準備結婚的錢，換成一盞無影手術燈，送給醫院。",
    look: ["woman", "cap", "young"], since: 3, sid: 857,
  },
  {
    id: "mumford", name: "文輔道", latin: "Robert Harold Mumford", role: "醫師",
    clue: "1925 年來臺，蘭醫師等了三十年才等到的醫師同工。",
    story: "1925 年從英國來臺。蘭大衛行醫三十年，第一次有了醫療宣教師同工。周金耀的第一次清創手術就由他執刀。",
    look: ["man", "young"], since: 3, sid: 856,
  },
  {
    id: "holmes", name: "賀恩惠", latin: "Christina Holmes", years: "？–1994", role: "護理長",
    clue: "英國利物浦人，當了二十五年護理長。",
    story: "英國利物浦人，1950 年來臺，在彰基當了二十五年護理長，1976 年退休。",
    look: ["woman", "young"], since: 3, sid: 2208,
  },
  {
    id: "dabi", name: "蘭大弼", latin: "David Landsborough IV", years: "1914–2010", role: "第九任院長",
    clue: "在彰化出生，先會說臺語，後來才學英語。",
    story: "蘭大衛的兒子，在彰化出生，先會說臺語才學英語。1952 年回到彰基，後來接任院長，1980 年退休。",
    look: ["man", "young"], since: 4, sid: 783,
  },
  {
    id: "gao", name: "高仁愛", latin: "Jean Connan Landsborough", years: "1920–1993", role: "婦產科醫師",
    clue: "婦產科醫師，常帶隊到山上和海邊教婦幼衛生。",
    story: "1952 年和丈夫蘭大弼一起到彰化。除了婦產科門診，她也常帶隊到山上和海邊巡迴義診，教婦幼衛生。",
    look: ["woman", "glasses"], since: 4, sid: 1331,
  },
  {
    id: "little", name: "李約翰", latin: "John L. Little", years: "1898–1953", role: "第二任院長",
    clue: "從臺南新樓醫院北上，接下蘭大衛的棒子。",
    story: "原是臺南新樓醫院院長，1936 年蘭大衛退休後北上接任。他買下土地準備擴建，但日本政府沒有核准。",
    look: ["man", "glasses"], since: 5, sid: 774,
  },
  {
    id: "cumming", name: "甘饒理", latin: "George Graham-Cumming", years: "1906–1998", role: "第三任院長",
    clue: "戰時被關進集中營，因為認識蘭醫生而得救。",
    story: "蘇格蘭人。戰時他被關進集中營，一位彰化出身的軍醫得知他曾和蘭醫生共事，暗中幫他逃過苦役。",
    look: ["man", "glasses", "moustache"], since: 5, sid: 775,
  },
  {
    id: "chen", name: "陳宗惠", role: "第四任院長",
    clue: "彰基第一位臺灣籍院長。",
    story: "彰基第一位臺灣籍院長，留學日本的醫學博士。1937 年醫院移交給臺灣教會，不再靠英國資助，由他接手。",
    look: ["man", "glasses", "moustache", "local"], since: 5, sid: 776,
  },
  {
    id: "lin", name: "林朝乾", role: "第六任院長",
    clue: "外籍宣教師被迫離開後，他親自替護理人員上課。",
    story: "1939 年上任。隔年外籍宣教師全被迫離開臺灣，他親自接下護理人員的訓練。",
    look: ["man", "glasses", "young", "local"], since: 5, sid: 780,
  },
  {
    id: "livingston", name: "林安", latin: "Ann Armstrong Livingston", years: "1886–1945", role: "教育宣教師",
    clue: "週末到鄉下的教會，教人讀寫白話字。",
    story: "1913 年加入彰化的工作，週末到鄉下教會教人讀白話字。1940 年被迫離臺，轉往新加坡，1945 年病逝於蘇門答臘的集中營。",
    look: ["woman", "glasses"], since: 5, sid: 861,
  },
];

export const personOf = Object.fromEntries(PEOPLE.map((p) => [p.id, p])) as Record<PersonId, Person>;

/** 第 6 關起使用：同一個人的另一張照片 */
export interface OtherPhoto {
  id: string;
  who: PersonId;
  caption: string;
  sid: number;
}

export const OTHER_PHOTOS: OtherPhoto[] = [
  { id: "lan-1895", who: "lan", caption: "1895 年，剛從愛丁堡大學醫學院畢業。這一年他就上船來臺灣了。", sid: 804 },
  { id: "lan-1912", who: "lan", caption: "1912 年，42 歲。剛和連瑪玉結婚，兩人到照相館合照。", sid: 820 },
  { id: "lian-1909", who: "lian", caption: "1909 年前後，在愛丁堡受宣教師訓練，準備出發到臺灣。", sid: 811 },
  { id: "lian-1912", who: "lian", caption: "1912 年，28 歲，剛和蘭大衛結婚。", sid: 820 },
  { id: "lian-1984", who: "lian", caption: "1984 年，100 歲生日。她手上拿的是英國女王寄來的祝賀卡。", sid: 835 },
  { id: "dabi-1921", who: "dabi", caption: "大約 7 歲。平常愛打赤腳，拍全家福這天難得穿了鞋。", sid: 821 },
  { id: "dabi-1980", who: "dabi", caption: "1980 年退休返英前，在彰化的照相館，特地穿上布扣夏衫。", sid: 846 },
  { id: "gao-class", who: "gao", caption: "在彰化教會教主日學，正在頒獎給表現好的孩子。", sid: 1194 },
  { id: "gao-1947", who: "gao", caption: "1947 年 6 月 14 日，在倫敦和蘭大弼結婚。", sid: 826 },
  { id: "elliott-plain", who: "elliott", caption: "脫下護士帽、穿著便服，站在好友安義理身旁。", sid: 862 },
];

/** 第 4 關：用文物認人 */
export interface Thing {
  id: string;
  who: PersonId;
  title: string;
  clue: string;
  story: string;
  sid: number;
}

export const THINGS: Thing[] = [
  {
    id: "horn", who: "moody", title: "傳教用號角", sid: 1371,
    clue: "他吹響它之後，會大喊：「上帝走失小孩，我是來找小孩！」",
    story: "1895 年隨身帶來臺灣的青銅軍號，至今仍吹得響。他在空地吹響它，大喊：「上帝走失小孩，我是來找小孩！」",
  },
  {
    id: "bell", who: "lian", title: "手搖鐘", sid: 1372,
    clue: "上課或開飯時，用它把在外面玩的孩子叫回來。",
    story: "孩子們在宿舍前的廣場玩，上課或開飯時間到了，她就搖這個鐘叫大家回來。",
  },
  {
    id: "scope", who: "lan", title: "顯微鏡", sid: 653,
    clue: "愛丁堡的同學合資買來，送給要去臺灣的他。",
    story: "醫學院的同學知道他要去臺灣，合資買下這臺顯微鏡送他。館方記載，這是全臺灣第一臺。",
  },
  {
    id: "lamp", who: "brooking", title: "無影手術燈", sid: 1419,
    clue: "一對父母用女兒的結婚基金買下它，紀念早逝的女兒。",
    story: "父母用為她準備的結婚基金，從日本訂購這盞燈送給醫院。燈在改建時遺失了，只留下這張照片。",
  },
  {
    id: "bike", who: "dabi", title: "腳踏車", sid: 1375,
    clue: "同仁常說：「院長又撿病人回來了。」",
    story: "他騎車在街上遇到生病無助的人，就停下來問候，帶回醫院。同仁常說：「院長又撿病人回來了。」",
  },
  {
    id: "board", who: "gao", title: "廚房黑板", sid: 1378,
    clue: "她病重時抄下一段詩篇，丈夫一直捨不得擦掉。",
    story: "1993 年病重時，她用粉筆抄下詩篇第 46 篇的經文。她過世後，丈夫一直捨不得擦掉。",
  },
];

/** 第 7 關：在合照裡找人。x、y 是臉部中心佔照片寬高的比例，r 是可接受範圍佔照片寬度的比例 */
export interface Crowd {
  id: string;
  ratio: number;
  caption: string;
  sid: number;
  spots: { who: PersonId; x: number; y: number; r: number; clue: string; note: string }[];
}

export const CROWDS: Crowd[] = [
  {
    id: "family-1921", ratio: 768 / 980, sid: 821, caption: "約 1921 年，照相館裡的全家福。",
    spots: [
      { who: "lian", x: 0.62, y: 0.346, r: 0.1, clue: "她坐著。", note: "坐著的是媽媽連瑪玉，身旁抱娃娃的是妹妹蘭仁愛。" },
      { who: "dabi", x: 0.278, y: 0.357, r: 0.1, clue: "那一年他大約 7 歲。", note: "穿毛衣的男孩就是他，大約 7 歲。" },
      { who: "lan", x: 0.365, y: 0.114, r: 0.1, clue: "站在最後面。", note: "站在後面的是蘭大衛，這年約 50 歲。" },
    ],
  },
  {
    id: "family-1915", ratio: 696 / 980, sid: 814, caption: "1915 年，照相館裡的一家三口。",
    spots: [
      { who: "dabi", x: 0.784, y: 0.615, r: 0.11, clue: "這時他才六個月大。", note: "爸爸媽媽中間那個寶寶就是他，出生約六個月，還帶了泰迪熊。" },
      { who: "lian", x: 0.279, y: 0.321, r: 0.11, clue: "她低頭看著寶寶。", note: "穿白衣、低頭看寶寶的就是她。" },
    ],
  },
  {
    id: "wedding-1947", ratio: 980 / 693, sid: 826, caption: "1947 年 6 月 14 日，蘭大弼和高仁愛在倫敦結婚。",
    spots: [
      { who: "gao", x: 0.506, y: 0.183, r: 0.055, clue: "這天是她的婚禮。", note: "捧著花的新娘就是高仁愛。" },
      { who: "dabi", x: 0.396, y: 0.136, r: 0.055, clue: "這天是他的婚禮。", note: "站在新娘旁邊的新郎就是蘭大弼。" },
      { who: "lian", x: 0.324, y: 0.243, r: 0.055, clue: "新郎的媽媽，在照片左邊。", note: "戴眼鏡和帽子的是新郎的媽媽連瑪玉。" },
      { who: "lan", x: 0.247, y: 0.156, r: 0.055, clue: "新郎的爸爸，在照片左邊。", note: "後排白髮的是新郎的爸爸蘭大衛，這年 76 歲。" },
    ],
  },
  {
    id: "ward", ratio: 973 / 581, sid: 967, caption: "病房裡的巡床教學，中間看 X 光片的是魏克思醫師。",
    spots: [
      { who: "gao", x: 0.687, y: 0.289, r: 0.06, clue: "她在聽，手托著下巴。", note: "右邊戴眼鏡、手托下巴的是高仁愛。" },
    ],
  },
  {
    id: "wedding-1912", ratio: 849 / 588, sid: 819, caption: "1912 年 11 月 22 日，蘭大衛和連瑪玉在淡水的英國領事館結婚。",
    spots: [
      { who: "campbell", x: 0.274, y: 0.221, r: 0.06, clue: "他是主持婚禮的牧師，站在新郎那一側。", note: "新郎旁邊的白鬍子牧師就是甘為霖，由他主持婚禮。" },
      { who: "lan", x: 0.419, y: 0.172, r: 0.06, clue: "這天是他的婚禮，他還留著鬍子。", note: "留著鬍子的新郎就是蘭大衛，這年 42 歲。" },
      { who: "lian", x: 0.553, y: 0.216, r: 0.06, clue: "這天是她的婚禮。", note: "披著頭紗的新娘就是連瑪玉，這年 28 歲。" },
    ],
  },
  {
    id: "wedding-1921", ratio: 763 / 697, sid: 818, caption: "1921 年 11 月 29 日，梅監務和洪伯祺在淡水結婚。",
    spots: [
      { who: "moody", x: 0.422, y: 0.444, r: 0.055, clue: "這天是他的婚禮，他沒戴眼鏡。", note: "站在新娘旁邊的新郎就是梅監務。" },
      { who: "arthur", x: 0.547, y: 0.468, r: 0.055, clue: "這天是她的婚禮，她沒戴護士帽。", note: "披著頭紗的新娘就是洪伯祺。" },
    ],
  },
  {
    id: "waiting", ratio: 980 / 572, sid: 972, caption: "擠滿病患的候診室。醫館一天的門診常超過四百人次。",
    spots: [
      { who: "lan", x: 0.361, y: 0.082, r: 0.04, clue: "他站在最後一排，打著深色領帶。", note: "最後一排穿白西裝、打領帶的就是蘭大衛。" },
      { who: "lian", x: 0.417, y: 0.101, r: 0.04, clue: "她站在最後一排，就在丈夫旁邊。", note: "最後一排、照片裡蘭大衛右邊的白衣女士就是連瑪玉。" },
    ],
  },
  {
    id: "courtyard", ratio: 980 / 571, sid: 958, caption: "1908 到 1910 年間，剛落成的醫院中庭。",
    spots: [
      { who: "lan", x: 0.38, y: 0.111, r: 0.042, clue: "他和助手站在後排，這時留著大鬍子。", note: "後排穿白衣、留鬍子的就是蘭大衛，這年大約 40 歲。" },
    ],
  },
];
