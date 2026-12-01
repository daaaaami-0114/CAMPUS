// Plus Code(Open Location Code)를 { lat, lng } 좌표로 변환하는 함수
function decodePlusCode(plusCode) {
  const ALPHABET = "23456789CFGHJMPQRVWX";
  const SEPARATOR = "+";

  if (!plusCode || typeof plusCode !== "string") return null;

  let clean = plusCode.trim().toUpperCase();
  if (clean.includes(" ")) {
    clean = clean.split(" ")[0];
  }

  const sepIdx = clean.indexOf(SEPARATOR);
  if (sepIdx === -1) return null;

  const digits = clean.replace(SEPARATOR, "");
  if (digits.length < 8) {
    console.warn("짧은 Plus Code는 기준 지역 정보가 필요합니다:", plusCode);
    return null;
  }

  let latVal = -90.0;
  let lngVal = -180.0;
  let latRes = 20.0;
  let lngRes = 20.0;

  const pairPart = digits.slice(0, Math.min(digits.length, 10));
  for (let i = 0; i < pairPart.length - 1; i += 2) {
    const latDigit = ALPHABET.indexOf(pairPart[i]);
    const lngDigit = ALPHABET.indexOf(pairPart[i + 1]);
    if (latDigit === -1 || lngDigit === -1) return null;

    latVal += latDigit * latRes;
    lngVal += lngDigit * lngRes;

    if (i < 8) {
      latRes /= 20.0;
      lngRes /= 20.0;
    }
  }

  if (digits.length > 10) {
    const extraPart = digits.slice(10);
    for (let i = 0; i < extraPart.length; i++) {
      const idx = ALPHABET.indexOf(extraPart[i]);
      if (idx === -1) return null;

      const row = Math.floor(idx / 4);
      const col = idx % 4;
      latRes /= 5.0;
      lngRes /= 4.0;
      latVal += row * latRes;
      lngVal += col * lngRes;
    }
  }

  return {
    lat: latVal + latRes / 2.0,
    lng: lngVal + lngRes / 2.0,
  };
}

// 6자리 짧은 Plus Code(예: "8R2Q+PC")가 들어오면 안산 ERICA 일대 지역 코드("8Q98")를 붙여 전체 코드로 보정
function resolvePlusCode(rawCode, areaCode = "8Q98") {
  if (!rawCode || typeof rawCode !== "string") return null;

  let clean = rawCode.trim().toUpperCase();
  if (clean.includes(" ")) {
    clean = clean.split(" ")[0];
  }

  const withoutPlus = clean.replace("+", "");
  if (withoutPlus.length >= 8) {
    return clean;
  }

  if (withoutPlus.length === 6 && clean.includes("+")) {
    return `${areaCode}${clean}`;
  }

  return null;
}

function initMap() {
  const schoolCenter = { lat: 37.2975, lng: 126.8375 };

  const map = new google.maps.Map(document.getElementById("map"), {
    zoom: 15,
    center: schoolCenter,
  });

  const infoWindow = new google.maps.InfoWindow();

  const stores = [
    // [LIONS칼리지]
    { name: "코운즈", org: "LIONS칼리지", category: "식당", plusCode: resolvePlusCode("8R2Q+PC"), benefit: "2인 당 탄산 음료 1개 제공" },
    { name: "마라미방", org: "LIONS칼리지", category: "식당", plusCode: resolvePlusCode("7RXQ+V8"), benefit: "3인 이상 방문 시 음료수 1개 제공, 만원 이상 현금 결제 시 500원 할인" },
    { name: "앤의 식탁", org: "LIONS칼리지", category: "식당", plusCode: resolvePlusCode("8R2Q+CF"), benefit: "2인 이상 방문 시, 음료 1캔 제공" },
    { name: "이삭토스트", org: "LIONS칼리지", category: "식당", plusCode: resolvePlusCode("8R2Q+77"), benefit: "세트 주문 시 천원 할인" },
    { name: "도야짬뽕", org: "LIONS칼리지", category: "식당", plusCode: resolvePlusCode("8R2P+MR"), benefit: "2인 이상 방문 시 만두 제공" },
    { name: "육앤샤", org: "LIONS칼리지", category: "식당", plusCode: resolvePlusCode("8R2Q+C8"), benefit: "18시 이후 소주 3000원/샤브 4인분 이상 주문 시 육회비빔밥 or 샤브 1 제공" },
    { name: "일미 닭갈비 파전", org: "LIONS칼리지", category: "식당", plusCode: resolvePlusCode("7RXQ+Q9"), benefit: "3인분 주문 시 볶음밥 1인분 제공" },
    { name: "토마토 도시락", org: "LIONS칼리지", category: "식당", plusCode: resolvePlusCode("8R2Q+8H"), benefit: "세트 메뉴 주문 시 500원 할인(매장 내 식사 한정)" },
    { name: "원조 감자탕 일미집", org: "LIONS칼리지", category: "식당", plusCode: resolvePlusCode("7RXQ+VJ"), benefit: "2인 이상 주문 시 음료 1개 제공, 감자탕(중) 이상 주문 시 볶음밥/사리 중 택 1 제공" },
    { name: "젤리팩토리", org: "LIONS칼리지", category: "식당", plusCode: resolvePlusCode("8R2Q+3W"), benefit: "4인 방문시 콜라 1캔, 6인 이상 방문 시 콜라 2캔" },
    { name: "동아리식당", org: "LIONS칼리지", category: "식당", plusCode: resolvePlusCode("8R2Q+3R"), benefit: "4인 이상 방문 시 된장찌개/순두부찌개 중 택1 제공" },
    { name: "91콩삼", org: "LIONS칼리지", category: "식당", plusCode: resolvePlusCode("7RXQ+XX"), benefit: "4인 테이블 당 우동 or 당면사리 제공" },
    { name: "기찬고기", org: "LIONS칼리지", category: "식당", plusCode: resolvePlusCode("8R2Q+Q8"), benefit: "4인 이상 테이블당 서비스 택 2 제공(된장찌개, 냉국수, 버섯 중 택 2)" },
    { name: "탕화쿵푸 마라탕", org: "LIONS칼리지", category: "식당", plusCode: resolvePlusCode("8R2Q+95"), benefit: "2인 이상 주문 시 음료 1개/주류 2천원 할인 중 택 1" },
    { name: "어반플레이스", org: "LIONS칼리지", category: "카페", plusCode: resolvePlusCode("8R2Q+2M"), benefit: "매장 이용 시 아메리카노 500원 할인, 테이크아웃 시 모든 음료 500원 할인" },
    { name: "떼드떼", org: "LIONS칼리지", category: "카페", plusCode: resolvePlusCode("8R2Q+M8"), benefit: "음료 주문 시 2인 : 500원 할인, 3인 1000원 할인/아메리카노 사이즈업, 4인 : 1500원 할인/아메리카노 2잔 사이즈업/쿠키 1개" },
    { name: "모모커피", org: "LIONS칼리지", category: "카페", plusCode: resolvePlusCode("7RXQ+X7"), benefit: "음료 5잔 이상 동시 주문 시 아메리카노 s사이즈 1잔 or 아이스크림 제공 (2가지 중 택1)" },
    { name: "오얏리커피", org: "LIONS칼리지", category: "카페", plusCode: resolvePlusCode("8R2P+JV"), benefit: "모든 제조 음료 500원 할인" },
    { name: "미쳐버린파닭", org: "LIONS칼리지", category: "술집", plusCode: resolvePlusCode("7RXQ+W9"), benefit: "테이블 당 1000원 상당의 서비스 / 테이블 당 7만원 이상 주문 시 떡볶이 1인분" },
    { name: "더술", org: "LIONS칼리지", category: "술집", plusCode: resolvePlusCode("8R2R+48"), benefit: "2,3인 테이블당 음료수 1개 or 4인 이상 방문 시 서비스 메뉴 제공, 현금/계좌이체 시 10% 할인" },
    { name: "만취", org: "LIONS칼리지", category: "술집", plusCode: resolvePlusCode("8R2Q+FR"), benefit: "4인 테이블 당 샤베트 1회 제공, 2인 테이블 당 음료 1개 제공" },
    { name: "더치킨", org: "LIONS칼리지", category: "술집", plusCode: resolvePlusCode("7RXQ+WM"), benefit: "위풍당닭 or 사계천왕 or 치뽀끼 주문 시 감자튀김 서비스 제공" },
    { name: "에이플러스", org: "LIONS칼리지", category: "술집", plusCode: resolvePlusCode("8R2Q+F2"), benefit: "찌개 주문 시 라면사리 1개 제공, 현금/계좌이체 결제 시 미니 쮸쮸바 제공" },
    { name: "역전할머니맥주", org: "LIONS칼리지", category: "술집", plusCode: resolvePlusCode("8R2Q+FR"), benefit: "3인 이상 방문 시 탄산음료 1개 제공" },
    { name: "달달포차", org: "LIONS칼리지", category: "술집", plusCode: resolvePlusCode("7RXQ+RC"), benefit: "현금/계좌이체 결제 시 10% 할인, 2인 이상 방문 시 캔 음료 1개 제공" },
    { name: "슈퍼스타 코인노래방", org: "LIONS칼리지", category: "여가", plusCode: resolvePlusCode("8R2Q+27"), benefit: "3천원 이상 결제 시 물 한 병 제공, 9곡 결제 시 2곡 서비스 or 30분 결제 시 10분 서비스" },
    { name: "포세이돈 PC", org: "LIONS칼리지", category: "여가", plusCode: resolvePlusCode("7RXQ+X7"), benefit: "만원 이상 충전 시 음료수 s사이즈 1개 제공" },
    { name: "레드버튼 안산고잔점", org: "LIONS칼리지", category: "여가", plusCode: resolvePlusCode("8R9Q+92"), benefit: "식음료 전체 금액의 10% 할인" },

    // [글로벌문화통상대학]
    { name: "코운즈", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+PC"), benefit: "2인 당 탄산 음료 1개 제공" },
    { name: "앤의 식탁", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CF"), benefit: "2인 이상 방문 시, 음료 1캔 제공" },
    { name: "이삭토스트", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+77"), benefit: "세트 주문 시 1000원 할인" },
    { name: "토핑스온패티스", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+4V"), benefit: "2인 이상 방문 시 감자튀김 제공" },
    { name: "도야짬뽕", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2P+MR"), benefit: "2인 이상 방문 시 만두 제공" },
    { name: "탐나는 바지락 손칼국수", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+RJ"), benefit: "현금/계좌이체 시 10% 할인" },
    { name: "육앤샤", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+C8"), benefit: "18시 이후 소주 3000원/샤브 4인분 이상 주문 시 육회비빔밥 or 샤브 1 제공" },
    { name: "이서식당", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2P+GW"), benefit: "2인 당 음료 1캔 제공, 4인 당 음료 2캔 또는 주류 1병 제공" },
    { name: "신선샤브앤칼국수", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+J9"), benefit: "테이블 당 음료 1캔 or 사리종류 제공" },
    { name: "돼지우리", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+95"), benefit: "현금/계좌이체 시 5% 할인, 냉면 500원 할인" },
    { name: "밀숲", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2P+RP"), benefit: "3인 이상 방문 시 테이블당 음료 1캔 제공" },
    { name: "참새방앗간", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+5M"), benefit: "3인 이상 주문 시 사리 1개 or 음료 1캔 제공" },
    { name: "계림원 누룽지 통닭", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+W3"), benefit: "3인 이상 방문 시 음료 1개 제공" },
    { name: "91콩삼", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("7RXQ+XX"), benefit: "4인 테이블 당 우동 or 당면사리 제공" },
    { name: "에비수", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+HR"), benefit: "2인 테이블 당 음료 1개 제공" },
    { name: "조박사부대찌개", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2R+M3"), benefit: "테이블 당 음료 1캔 제공" },
    { name: "오타코", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+F8"), benefit: "2인당 2000원 음료 증정" },
    { name: "기찬고기", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+Q8"), benefit: "4인 이상 테이블당 서비스 택 2 제공(된장찌개, 냉국수, 버섯 중 택 2)" },
    { name: "유가네닭갈비", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+87"), benefit: "단품 메뉴 주문 시 음료수 1캔 제공" },
    { name: "버텍스", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+MC"), benefit: "추가 메뉴 1회 한정 무료 제공(닭고기, 새우, 야채, 볶음밥 제외)" },
    { name: "올리바 샌드위치", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+GM"), benefit: "테이블 당 구매금액 8000원 단위마다 탄산음료 1잔씩 제공" },
    { name: "R샐러드카페", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+Q8"), benefit: "샐러드 + 음료 주문 시 5% 할인(포장 시, 사전 전화)" },
    { name: "신전 떡볶이", org: "글로벌문화통상대학", category: "식당", plusCode: resolvePlusCode("8R2R+R6"), benefit: "테이블 당 15000원 주문 시 기본 튀김 4종 중 택1 or 쿨피스 한 개" },
    { name: "신디도넛", org: "글로벌문화통상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+M5"), benefit: "음료 + 도넛 10,000원 이상 주문 시 5% 할인, 음료 + 도넛 50,000원 이상 주문 시 7% 할인(현금/계좌이체 시 적용)" },
    { name: "코지홀리데이", org: "글로벌문화통상대학", category: "카페", plusCode: resolvePlusCode("7RXQ+RC"), benefit: "4인 이상 테이크 아웃 주문 시 1000원 할인, 음료 현금 결제 시 10% 할인" },
    { name: "묵커피바", org: "글로벌문화통상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+MJ"), benefit: "15000원 이상 결제 시 결제 금액의 10% 할인, 주문제작 케이크 2천원 할인" },
    { name: "이스턴문", org: "글로벌문화통상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+7W"), benefit: "12:00~17:30 주문 시 음료 메뉴 500원 할인, 음료 4잔 이상 주문 시 감자칩(소) or 웨지 제공" },
    { name: "어반플레이스", org: "글로벌문화통상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+2M"), benefit: "매장 이용 시 아메리카노 500원 할인, 테이크아웃 시 모든 음료 500원 할인" },
    { name: "모모커피", org: "글로벌문화통상대학", category: "카페", plusCode: resolvePlusCode("7RXQ+X7"), benefit: "음료 5잔 이상 동시 주문 시 아메리카노 s사이즈 1잔 or 아이스크림 제공 (2가지 중 택1)" },
    { name: "미쳐버린파닭", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("7RXQ+W9"), benefit: "테이블 당 1000원 상당의 서비스 / 테이블 당 7만원 이상 주문 시 떡볶이 1인분" },
    { name: "더술", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("8R2R+48"), benefit: "2,3인 테이블당 음료수 1개 or 4인 이상 방문 시 서비스 메뉴 제공, 현금/계좌이체 시 10% 할인" },
    { name: "만취", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("8R2Q+FR"), benefit: "4인 테이블 당 샤베트 1회 제공, 2인 테이블 당 음료 1개 제공" },
    { name: "교반육회비빔밥", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("8R2Q+39"), benefit: "4인당 음료 2개 제공, 3만원 이상 주문 시 육회 1개 제공" },
    { name: "더치킨", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("7RXQ+WM"), benefit: "위풍당닭 or 사계천왕 or 치뽀끼 주문 시 감자튀김 서비스 제공" },
    { name: "달달포차", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("7RXQ+RC"), benefit: "계좌이체 결제 시 소주/맥주 병당 500원 할인" },
    { name: "동그라미(써클)", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("8R2Q+7W"), benefit: "4인 이상 방문 시 음료 1캔 제공, 테이블당 메인 메뉴 2개 이상 주문 시 감자튀김 서비스" },
    { name: "락", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("8R2Q+9G"), benefit: "9시 주문 시, 소주 천원 할인(병수 제한 없음, 기본 소주만 가능)" },
    { name: "홈즈앤루팡", org: "글로벌문화통상대학", category: "여가", plusCode: resolvePlusCode("8R2Q+87"), benefit: "문자로 학생증 인증 후 시간 30분 추가 지급" },
    { name: "브리드 복싱앤 크로스핏", org: "글로벌문화통상대학", category: "생활", plusCode: resolvePlusCode("7RXQ+X8"), benefit: "3개월 이상 가입 시 이벤트가에서 2만원 추가 할인 + 사물함, 티셔츠 이용권 무료제공 → 총 4만원 상당 할인" },

    // [디자인대학]
    { name: "이서식당", org: "디자인대학", category: "식당", plusCode: resolvePlusCode("8R2P+GW 안산시 경기도"), benefit: "2인 이상 방문 시 음료수 1캔, 4인 이상 방문 시 음료수 2캔 주류 1병" },
    { name: "이삭토스트", org: "디자인대학", category: "식당", plusCode: resolvePlusCode("8R2Q+77 안산시 경기도"), benefit: "토스트와 음료 구매 시 1000원 할인" },
    { name: "기찬고기", org: "디자인대학", category: "식당", plusCode: resolvePlusCode("8R2Q+Q8 안산시 경기도"), benefit: "4인 이상 방문 시 찌개, 냉국수, 버섯 중 택 1 서비스" },
    { name: "원조청학칡냉면", org: "디자인대학", category: "식당", plusCode: resolvePlusCode("8R2R+G2 안산시 경기도"), benefit: "3인 이상 주문 시 음료 1캔 제공, 4인 방문 후 만두 주문 시 만두 1개 제공" },
    { name: "역전할머니맥주", org: "디자인대학", category: "술집", plusCode: resolvePlusCode("8R2Q+FR 안산시 경기도"), benefit: "3인 이상 방문 시 테이블 당 음료 1병 제공" },
    { name: "묵 커피바", org: "디자인대학", category: "카페", plusCode: resolvePlusCode("8R2Q+MJ 안산시 경기도"), benefit: "15000원 이상 주문 시 10% 할인" },
    { name: "신디도넛", org: "디자인대학", category: "카페", plusCode: resolvePlusCode("8R2Q+M5 안산시 경기도"), benefit: "현금/계좌이체 시 음료 + 도넛 10000원 이상 주문 시 5% 할인, 5만원 이상 주문 시 7% 할인" },
    { name: "오얏리커피", org: "디자인대학", category: "카페", plusCode: resolvePlusCode("8R2P+WM 안산시 경기도"), benefit: "음료 500원 할인" },
    { name: "마라미방", org: "디자인대학", category: "식당", plusCode: resolvePlusCode("7RXQ+V8 안산시 경기도"), benefit: "3인 이상 방문 시 음료수 1개 제공, 만원 이상 현금 결제 시 500원 할인" },
    { name: "페퍼로니버튼", org: "디자인대학", category: "식당", plusCode: resolvePlusCode("8R2Q+86 안산시 경기도"), benefit: "피자 1판 당 음료 1개 제공" },
    { name: "더술", org: "디자인대학", category: "술집", plusCode: resolvePlusCode("8R2R+48 안산시 경기도"), benefit: "2,3인 테이블당 음료수 1개 or 4인 이상 방문 시 서비스 메뉴 제공, 현금/계좌이체 시 10% 할인" },
    { name: "에이플러스", org: "디자인대학", category: "술집", plusCode: resolvePlusCode("8R2Q+F2 안산시 경기도"), benefit: "20시 이전 방문 시 소주 1병 제공, 찌개류 주문 시 라면사리 무한리필, 현금/계좌이체 시 5% 할인" },

    // [약학대학]
    { name: "코운즈", org: "약학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+PC"), benefit: "2인 당 탄산 음료 1개 제공" },
    { name: "언니네 화덕핏짜", org: "약학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CG"), benefit: "3인 이상 방문 시 테이블당 음료수 1개 제공" },
    { name: "앤의 식탁", org: "약학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CF"), benefit: "2인 이상 방문 시, 음료 1캔 증정" },
    { name: "이삭토스트", org: "약학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+77"), benefit: "세트 주문 시 1000원 할인" },
    { name: "육앤사", org: "약학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+C8"), benefit: "18시 이후 소주 3000원, 샤브 4인분 이상 주문 시 육회비빔밥 or 샤브 1 제공" },
    { name: "일미 닭갈비 파전", org: "약학대학", category: "식당", plusCode: resolvePlusCode("7RXQ+Q9"), benefit: "3인분 이상 주문 시 볶음밥 1인분 제공" },
    { name: "이서식당", org: "약학대학", category: "식당", plusCode: resolvePlusCode("8R2P+GW"), benefit: "2인 당 음료 1캔 제공 4인 당 음료 2캔 또는 주류 1병 제공" },
    { name: "신선샤브앤칼국수", org: "약학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+J9"), benefit: "테이블 당 음료 1캔 or 사리종류 제공" },
    { name: "돼지우리", org: "약학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+95"), benefit: "현금/계좌이체 시 5% 할인, 냉면 500원 할인" },
    { name: "계림원 누룽지 통닭", org: "약학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+W3"), benefit: "3인 이상 방문 시 1개 제공" },
    { name: "소담골", org: "약학대학", category: "식당", plusCode: resolvePlusCode("8R2P+FW"), benefit: "3인 이상 방문 시 음료 1개 제공" },
    { name: "91콩삼", org: "약학대학", category: "식당", plusCode: resolvePlusCode("7RXQ+XX"), benefit: "4인 테이블 당 우동 or 당면사리 제공" },
    { name: "인더비엔", org: "약학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+95"), benefit: "4인 이상 방문 시 음료 1개 제공" },
    { name: "미쳐버린파닭", org: "약학대학", category: "술집", plusCode: resolvePlusCode("7RXQ+W9"), benefit: "테이블 당 1000원 상당의 서비스 / 테이블 당 7만원 이상 주문 시 떡볶이 1인분" },
    { name: "더술", org: "약학대학", category: "술집", plusCode: resolvePlusCode("8R2R+48"), benefit: "2,3인 테이블당 음료수 1개 or 4인 이상 방문 시 서비스 메뉴 제공, 현금/계좌이체 시 10% 할인" },
    { name: "만취", org: "약학대학", category: "술집", plusCode: resolvePlusCode("8R2Q+FR"), benefit: "4인 테이블 당 샤베트 1회 제공, 2인 테이블 당 음료 1개 제공" },
    { name: "교반육회비빔밥", org: "약학대학", category: "술집", plusCode: resolvePlusCode("8R2Q+39"), benefit: "4인당 음료 2개 제공, 3만원 이상 주문 시 육회 1개 제공" },
    { name: "더치킨", org: "약학대학", category: "술집", plusCode: resolvePlusCode("7RXQ+WM"), benefit: "위풍당닭 or 사계천왕 or 치뽀끼 주문 시 감자튀김 서비스 제공" },
    { name: "달달포차", org: "약학대학", category: "술집", plusCode: resolvePlusCode("7RXQ+RC"), benefit: "계좌이체 결제 시 소주/맥주 병당 500원 할인" },
    { name: "코지홀리데이", org: "약학대학", category: "카페", plusCode: resolvePlusCode("7RXQ+RC"), benefit: "4인 이상 테이크 아웃 주문 시 1000원 할인 음료 현금 결제 시 10% 할인" },
    { name: "묵커피바", org: "약학대학", category: "카페", plusCode: resolvePlusCode("8R2Q+MJ"), benefit: "15000원 이상 결제 시 결제 금액의 10% 할인, 주문제작 케이크 2천원 할인" },
    { name: "어반플레이스", org: "약학대학", category: "카페", plusCode: resolvePlusCode("8R2Q+2M"), benefit: "매장 이용 시 아메리카노 500원 할인, take out 시 모든 음료 500원 할인" },
    { name: "코이노커피", org: "약학대학", category: "카페", plusCode: resolvePlusCode("8R2Q+RF"), benefit: "학생증을 제시한 인원 대상으로 전 메뉴 500원 할인" },
    { name: "모모커피", org: "약학대학", category: "카페", plusCode: resolvePlusCode("7RXQ+X7"), benefit: "음료 5잔 이상 구매 시 아메리카노 s 사이즈 1잔 증정 or 아이스크림 토핑 제공" },
    { name: "오얏리커피", org: "약학대학", category: "카페", plusCode: resolvePlusCode("8R2P+JV"), benefit: "모든 제조 음료 500원 할인" },
    { name: "슈퍼스타 코인노래방", org: "약학대학", category: "여가", plusCode: resolvePlusCode("8R2Q+27"), benefit: "3천원 이상 결제 시 물 한 병 제공, 9곡 결제 시 2곡 서비스 or 30분 결제 시 10분 서비스" },
    { name: "포세이돈 PC", org: "약학대학", category: "여가", plusCode: resolvePlusCode("7RXQ+X7"), benefit: "1만원 이상 충전 시 음료수 s 사이즈 1개 제공" },
    { name: "어반스터디카페", org: "약학대학", category: "생활", plusCode: resolvePlusCode("8R2Q+JQ"), benefit: "기간권이나 정액권 구매 시 10% 할인, 기간권의 경우 1개월간 사물함 무료 제공" },

    // [예체능대학]
    { name: "조박사부대찌개", org: "예체능대학", category: "식당", plusCode: resolvePlusCode("8R2R+M3 안산시 경기도"), benefit: "테이블 당 음료 1캔 제공" },
    { name: "코지홀리데이", org: "예체능대학", category: "카페", plusCode: resolvePlusCode("7RXQ+RC 안산시 경기도"), benefit: "4인 이상 테이크 아웃 주문 시 천원 할인, 음료 현금/계좌이체 결제 시 10% 할인" },
    { name: "어반플레이스", org: "예체능대학", category: "카페", plusCode: resolvePlusCode("8R2Q+2M 안산시 경기도"), benefit: "매장 이용 시 아메리카노 500원 할인, 테이크아웃 시 모든 음료 500원 할인" },
    { name: "에이플러스", org: "예체능대학", category: "술집", plusCode: resolvePlusCode("8R2Q+F2 안산시 경기도"), benefit: "20시 이전 방문 시 소주 1병 제공, 찌개류 주문 시 라면사리 무한리필, 아이스크림 무료 제공" },

    // [총학생회]
    { name: "딥무드 파티룸", org: "총학생회", category: "여가", plusCode: resolvePlusCode("8R9M+34 안산시 경기도"), benefit: "평일 주간 : 90,000원 → 72,000원 , 평일 저녁 : 120,000원 → 96,000원 , 평일 All Night : 150,000원 → 120,000원 , 월요일~목요일 20% 할인 (리뷰 작성 필수)" },
    { name: "캣툰", org: "총학생회", category: "여가", plusCode: resolvePlusCode("8R9Q+9C 안산시 경기도"), benefit: "공휴일 제외 평일 이용 시, 이용요금 전체의 10% 할인" },
    { name: "용가회전훠궈 안산점", org: "총학생회", category: "식당", plusCode: resolvePlusCode("8R9M+FM 안산시 경기도"), benefit: "기본 결제 금액(탕 주문 금액)의 10% 할인, 리뷰 이벤트 참여 시 새우완자 제공" },
    { name: "서울베스트의료의원", org: "총학생회", category: "의료", plusCode: resolvePlusCode("8Q98H288+PR"), benefit: "2학기재학생 무료 국가건강검진" },
    { name: "청담베스트내과의원", org: "총학생회", category: "의료", plusCode: resolvePlusCode("8Q98G28Q+RX"), benefit: "2학기재학생 무료 국가건강검진" },
    { name: "에이톤헤어 상록수점", org: "총학생회", category: "뷰티", plusCode: resolvePlusCode("8R2R+H3 안산시 경기도"), benefit: "현금, 계좌 결제+네이버리뷰 작성 시 10% 할인" },
    { name: "이마트 안산고잔점", org: "총학생회", category: "복지", plusCode: resolvePlusCode("8R37+66 안산시 경기도"), benefit: "무료배송(캠퍼스 내 공식 행사 10만원 이상, 10:00~17:00), 이마티콘 5만원당 5,000원 증정" },
    { name: "고려스파랜드", org: "총학생회", category: "여가", plusCode: resolvePlusCode("8RGW+PQ 안산시 경기도"), benefit: "입욕료 결제 시 찜질복 3,000원 상당 무료 제공, ERICA 전용 네이버 예약 시 1,000원 추가 할인(중복 가능)" },
    { name: "데드레빗 안산고잔점", org: "총학생회", category: "식당", plusCode: resolvePlusCode("8R7H+67 안산시 경기도"), benefit: "칵테일 2잔 이상 주문 시 시그니처 디저트 무료 제공, 위스키 입문 패키지 25% 할인, 캠퍼스 라운지 대관 시간당 20,000원(4인 기준)" },
    { name: "준오헤어 안상중앙 2호점", org: "총학생회", category: "뷰티", plusCode: resolvePlusCode("8R9P+F6 안산시 경기도"), benefit: "전체 시술 시 20% 할인 및 트리트먼트 제공, 커트·드라이·부분시술 포토리뷰&페이 결제 시 5,000원 할인(네이버 예약 시)" },
    { name: "백금당", org: "총학생회", category: "카페", plusCode: resolvePlusCode("8R7W+6F 안산시 경기도"), benefit: "결제 금액의 10% 할인" },
    { name: "봄날의 서재 안산중앙역점", org: "총학생회", category: "스터디카페", plusCode: resolvePlusCode("8R9P+57 안산시 경기도"), benefit: "4,8주 정기권 구매 시 각 5, 10일 기간 연장, 30/50/100시간 정기권 구매 시 시간 10% 연장(학생증·영수증 전송 및 CCTV 확인)" },
    { name: "젠젠 안산중앙점", org: "총학생회", category: "카페", plusCode: resolvePlusCode("8R9Q+FC 안산시 경기도"), benefit: "결제 금액의 20% 할인, 인스타그램 스토리 태그 후 크림 팬케이크류 주문 시 아이스아메리카노 1잔 제공" },
    { name: "한양베이커리", org: "총학생회", category: "카페", plusCode: resolvePlusCode("7RWP+7V 안산시 경기도"), benefit: "행사 상품 제외 빵 2개 이상 구매 시 결제 금액 10% 할인" },
    { name: "딥다이브", org: "총학생회", category: "카페", plusCode: resolvePlusCode("8R9Q+FJ 안산시 경기도"), benefit: "결제 금액의 10% 할인" },
    { name: "멜커피 안산중앙점", org: "총학생회", category: "카페", plusCode: resolvePlusCode("8R9Q+5C 안산시 경기도"), benefit: "드로잉 체험 및 음료 결제 금액 10% 할인" },
    { name: "대동집 안산 고잔점", org: "총학생회", category: "식당", plusCode: resolvePlusCode("8R6J+6P 안산시 경기도"), benefit: "결제 금액의 10% 할인" },
    { name: "카사 데 타코", org: "총학생회", category: "식당", plusCode: resolvePlusCode("8R6H+5J 안산시 경기도"), benefit: "결제 금액의 10% 할인" },
    { name: "뽁식당", org: "총학생회", category: "식당", plusCode: resolvePlusCode("8R6H+2H 안산시 경기도"), benefit: "결제 금액의 10% 할인" },
    { name: "브로우텐 속눈썹펌연장 눈썹 안산고잔점", org: "총학생회", category: "뷰티", plusCode: resolvePlusCode("8R9Q+C6 안산시 경기도"), benefit: "첫 방문 시 결제 금액의 1만원 할인 제공, 첫 방문 이후 모든 시술 5천원 금액 할인 제공" },
    { name: "다비치안경 안산 중앙역 사거리점", org: "총학생회", category: "뷰티", plusCode: resolvePlusCode("8R8P+RJ 안산시 경기도"), benefit: "안경 또는 선글라스 구매 시 10% 할인, 병렌즈 2만원 이상 구매 시 10% 할인" },
    { name: "피트니스 톤", org: "총학생회", category: "스포츠", plusCode: resolvePlusCode("8R4R+M4 안산시 경기도"), benefit: "헬스/필라테스 이용 시 결제 금액의 10% 할인 및 운동복 제공, 1:1 PT 2회+3개월 헬스 +운동복 패키지 250,000원, 필라테스 이용 시 헬스장 이용 가능" },
    { name: "오렌지 골프존 GDR 아카데미", org: "총학생회", category: "스포츠", plusCode: resolvePlusCode("8X2M+7J 수원시 경기도"), benefit: "결제 금액의 10% 할인" },
    { name: "안산 베이스캠프 클라이밍", org: "총학생회", category: "스포츠", plusCode: resolvePlusCode("8R6J+MJ 안산시 경기도"), benefit: "암장이용시 암벽화 무료대여" },
    { name: "건강해짐 안산점", org: "총학생회", category: "스포츠", plusCode: resolvePlusCode("7RMH+MM 안산시 경기도"), benefit: "헬스 회원권 등록시 할인하여 PT 1회와 운동복 제공, 동반 등록 할인 및 PT 수강등록 할인" },
    { name: "펌프아케이드 안산점", org: "총학생회", category: "여가", plusCode: resolvePlusCode("8R9Q+82 안산시 경기도"), benefit: "평일 방문 시, 인당 7,000원 → 5,000원 가격 인하" },
    { name: "도어이스케이프 안산점", org: "총학생회", category: "여가", plusCode: resolvePlusCode("8R9Q+3C 안산시 경기도"), benefit: "1인당 15,000원의 가격으로 이용(중복할인불가, 테마별 변동 가능)" },
    { name: "레드버튼 안산점", org: "총학생회", category: "여가", plusCode: resolvePlusCode("8R9Q+92 안산시 경기도"), benefit: "식음료 결제 금액 20% 할인" },
    { name: "삼성미라클안과", org: "총학생회", category: "의료", plusCode: resolvePlusCode("8Q98F2XH+JX"), benefit: "시력교정술 할인, 안정밀검사 비용 무료 지원" },

    // [커뮤니케이션&컬쳐대학]
    { name: "마라미방", org: "커뮤니케이션&컬쳐대학", category: "식당", plusCode: resolvePlusCode("7RXQ+V8 안산시 경기도"), benefit: "3인 이상 방문 시 음료수 1캔 제공" },
    { name: "언니네 화덕핏짜", org: "커뮤니케이션&컬쳐대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CG 안산시 경기도"), benefit: "3인 이상 방문 시 테이블 당 음료 1캔 제공, 현금/계좌이체 결제 시 메인메뉴 당 천원 할인" },
    { name: "앤의 식탁", org: "커뮤니케이션&컬쳐대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CF 안산시 경기도"), benefit: "2인 이상 방문 시, 음료 1캔 증정" },
    { name: "이삭토스트", org: "커뮤니케이션&컬쳐대학", category: "식당", plusCode: resolvePlusCode("8R2Q+77 안산시 경기도"), benefit: "세트 주문 시 천원 할인" },
    { name: "도야짬뽕", org: "커뮤니케이션&컬쳐대학", category: "식당", plusCode: resolvePlusCode("8R2P+MR 안산시 경기도"), benefit: "2인 이상 방문 시 만두 제공" },
    { name: "페퍼로니버튼", org: "커뮤니케이션&컬쳐대학", category: "식당", plusCode: resolvePlusCode("8R2Q+86 안산시 경기도"), benefit: "피자 1판 당 음료 1개 제공" },
    { name: "밀숲", org: "커뮤니케이션&컬쳐대학", category: "식당", plusCode: resolvePlusCode("8R2P+RP 안산시 경기도"), benefit: "3인 이상 방문 시 테이블 당 음료 1캔 제공" },
    { name: "청학칡냉면", org: "커뮤니케이션&컬쳐대학", category: "식당", plusCode: resolvePlusCode("8R2R+G2 안산시 경기도"), benefit: "4인 이상 방문 시 만두 추가, 25000원 이상 주문 시 음료수 1캔 제공, 50000원 이상 주문 시 만두 추가 및 사리 or 음료수 택 1 제공" },
    { name: "텐버거", org: "커뮤니케이션&컬쳐대학", category: "식당", plusCode: resolvePlusCode("8R2P+HV 안산시 경기도"), benefit: "15000원 이상 주문 시 택 1 (치즈스틱(2개) or 어니언링(3개) or 오징어링(2개))" },
    { name: "조박사부대찌개", org: "커뮤니케이션&컬쳐대학", category: "식당", plusCode: resolvePlusCode("8R2R+M3 안산시 경기도"), benefit: "테이블 당 음료 1캔 제공" },
    { name: "기찬고기", org: "커뮤니케이션&컬쳐대학", category: "식당", plusCode: resolvePlusCode("8R2Q+Q8 안산시 경기도"), benefit: "4인 이상 테이블당 서비스 택 2 제공(된장찌개, 냉국수, 버섯 중 택 2)" },
    { name: "유가네닭갈비", org: "커뮤니케이션&컬쳐대학", category: "식당", plusCode: resolvePlusCode("8R2Q+87 안산시 경기도"), benefit: "단품 메뉴 주문 시 음료수 1캔 제공(볶음밥 제외)" },
    { name: "떼드떼", org: "커뮤니케이션&컬쳐대학", category: "카페", plusCode: resolvePlusCode("8R2Q+M8 안산시 경기도"), benefit: "음료 주문 시 2인 : 500원 할인, 3인 1000원 할인/아메리카노 사이즈업, 4인 : 1500원 할인/아메리카노 2잔 사이즈업/쿠키 1개" },
    { name: "시저커피", org: "커뮤니케이션&컬쳐대학", category: "카페", plusCode: resolvePlusCode("8R2Q+CQ 안산시 경기도"), benefit: "음료 주문 시 500원 할인" },
    { name: "오얏리커피", org: "커뮤니케이션&컬쳐대학", category: "카페", plusCode: resolvePlusCode("8R2P+WM 안산시 경기도"), benefit: "모든 제조 음료 500원 할인" },
    { name: "더술", org: "커뮤니케이션&컬쳐대학", category: "술집", plusCode: resolvePlusCode("8R2R+48 안산시 경기도"), benefit: "2,3인 테이블당 음료수 1개 or 4인 이상 방문 시 서비스 메뉴 제공, 현금/계좌이체 시 10% 할인" },
    { name: "더치킨", org: "커뮤니케이션&컬쳐대학", category: "술집", plusCode: resolvePlusCode("7RXQ+WM 안산시 경기도"), benefit: "위풍당닭 or 사계천왕 or 치뽀끼 주문 시 감자튀김 서비스 제공" },

    // [경상대학]
    { name: "코운즈", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+PC 안산시 경기도"), benefit: "2인 당 탄산 음료 1개 제공" },
    { name: "마라미방", org: "경상대학", category: "식당", plusCode: resolvePlusCode("7RXQ+V8 안산시 경기도"), benefit: "3인 이상 방문 시 음료수 1개 제공, 10000원 이상 현금 결제 시 500원 할인(중복 적용X), 2인 이상 주문 시 쿠폰 추가 적림" },
    { name: "언니네 화덕핏짜", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CG 안산시 경기도"), benefit: "3인 이상 방문 시 테이블 당 음료 1캔 제공, 현금/계좌이체 결제 시 메인메뉴 당 천원 할인" },
    { name: "앤의 식탁", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CF 안산시 경기도"), benefit: "2인 이상 방문 시, 음료 1캔 증정" },
    { name: "동양솥밥", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+79 안산시 경기도"), benefit: "4인 테이블 당 사이드메뉴 1개" },
    { name: "토핑스온패티스", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+4V 안산시 경기도"), benefit: "2인 이상 방문 시 감자튀김 제공" },
    { name: "페퍼로니버튼", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+86 안산시 경기도"), benefit: "피자 1판 당 음료 1개 제공" },
    { name: "탐나는 바지락 손칼국수", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+RJ 안산시 경기도"), benefit: "현금/계좌이체 시 10% 할인" },
    { name: "이서식당", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2P+GW 안산시 경기도"), benefit: "2인 당 음료 1캔 제공, 4인 당 음료 2캔 또는 주류 1병 제공" },
    { name: "돼지우리", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+95 안산시 경기도"), benefit: "현금/계좌이체 시 5% 할인, 냉면 500원 할인(중복 가능)" },
    { name: "토마토 도시락", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+8H 안산시 경기도"), benefit: "세트 메뉴 주문 시 500원 할인(매장 내 식사 한정)" },
    { name: "젤리팩토리", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+3W 안산시 경기도"), benefit: "4인 방문시 콜라 1캔, 6인 이상 방문 시 콜라 2캔" },
    { name: "밀숲", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2P+RP 안산시 경기도"), benefit: "3인 이상 방문 시 테이블당 음료 1캔 제공" },
    { name: "참새방앗간", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+5M 안산시 경기도"), benefit: "3인 이상 주문 시 사리 1개 or 음료 1캔 제공" },
    { name: "계림원 누룽지 통닭", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+W3 안산시 경기도"), benefit: "3인 이상 방문 시 음료 1캔 제공" },
    { name: "91콩삼", org: "경상대학", category: "식당", plusCode: resolvePlusCode("7RXQ+XX 안산시 경기도"), benefit: "4인 테이블 당 우동 or 당면사리 제공" },
    { name: "두루정", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+F6 안산시 경기도"), benefit: "2인당 음료 한 캔 제공" },
    { name: "유가네닭갈비", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+87 안산시 경기도"), benefit: "단품 메뉴 주문 시 음료수 1캔 제공(볶음밥 제외)" },
    { name: "버텍스", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+MC 안산시 경기도"), benefit: "추가 메뉴 1회 한정 무료 제공(닭고기, 새우, 야채, 볶음밥 제외)" },
    { name: "신디도넛", org: "경상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+M5 안산시 경기도"), benefit: "음료 + 도넛 10,000원 이상 주문 시 5% 할인, 음료 + 도넛 50,000원 이상 주문 시 7% 할인(현금/계좌이체 시 적용)" },
    { name: "묵커피바", org: "경상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+MJ 안산시 경기도"), benefit: "15000원 이상 결제 시 결제 금액의 10% 할인, 주문제작 케이크 2천원 할인" },
    { name: "이스턴문", org: "경상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+7W 안산시 경기도"), benefit: "12:00~17:30 주문 시 음료 메뉴 500원 할인, 음료 4잔 이상 주문 시 감자칩(소) or 웨지 제공" },
    { name: "떼드떼", org: "경상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+M8 안산시 경기도"), benefit: "음료 주문 시 2인 : 500원 할인, 3인 1000원 할인/아메리카노 사이즈업, 4인 : 1500원 할인/아메리카노 2잔 사이즈업/쿠키 1개" },
    { name: "시저커피", org: "경상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+CQ 안산시 경기도"), benefit: "음료 주문 시 500원 할인" },
    { name: "오얏리커피", org: "경상대학", category: "카페", plusCode: resolvePlusCode("8R2P+WM 안산시 경기도"), benefit: "모든 제조 음료 500원 할인" },
    { name: "미쳐버린파닭", org: "경상대학", category: "술집", plusCode: resolvePlusCode("7RXQ+W9 안산시 경기도"), benefit: "테이블 당 1000원 상당의 서비스 / 테이블 당 7만원 이상 주문 시 떡볶이 1인분" },
    { name: "더술", org: "경상대학", category: "술집", plusCode: resolvePlusCode("8R2R+48 안산시 경기도"), benefit: "2,3인 테이블당 음료수 1개 or 4인 이상 방문 시 서비스 메뉴 제공, 현금/계좌이체 시 10% 할인" },
    { name: "더치킨", org: "경상대학", category: "술집", plusCode: resolvePlusCode("7RXQ+WM 안산시 경기도"), benefit: "위풍당닭 or 사계천왕 or 치뽀끼 주문 시 감자튀김 서비스 제공" },
  ];
  // 3. 같은 좌표(Plus Code 변환 위치)의 제휴업체들을 그룹화해 마커 표시
  const groupedByPosition = new Map();

  stores.forEach((store) => {
    const position = decodePlusCode(store.plusCode);
    if (!position) return;

    const key = `${position.lat.toFixed(6)},${position.lng.toFixed(6)}`;
    if (!groupedByPosition.has(key)) {
      groupedByPosition.set(key, {
        position,
        items: [],
      });
    }
    groupedByPosition.get(key).items.push(store);
  });

  const hoverWindow = new google.maps.InfoWindow({
    disableAutoPan: true,
  });

  groupedByPosition.forEach(({ position, items }) => {
    const mergedByName = new Map();
    items.forEach((store) => {
      if (!mergedByName.has(store.name)) {
        mergedByName.set(store.name, {
          name: store.name,
          category: store.category,
          orgs: [],
          entries: [],
        });
      }
      const group = mergedByName.get(store.name);
      if (!group.orgs.includes(store.org)) {
        group.orgs.push(store.org);
      }
      group.entries.push({
        org: store.org,
        benefit: store.benefit,
      });
    });

    const uniqueStores = Array.from(mergedByName.values());

    const marker = new google.maps.Marker({
      map: map,
      position: position,
    });

    const hoverHtml = `
      <div style="padding:4px 6px; max-width:260px; line-height:1.45; font-family:sans-serif;">
        ${uniqueStores
          .map(
            (s) => `
          <div style="margin-bottom:6px;">
            <div style="font-weight:700; font-size:13px; color:#111;">${s.name}</div>
            <div style="font-size:11px; color:#1a73e8;">제휴 단과대: ${s.orgs.join(", ")}</div>
          </div>
        `
          )
          .join("")}
      </div>
    `;

    marker.addListener("mouseover", () => {
      hoverWindow.setContent(hoverHtml);
      hoverWindow.open(map, marker);
    });

    marker.addListener("mouseout", () => {
      hoverWindow.close();
    });

    marker.addListener("click", () => {
      hoverWindow.close();
      const listHtml = uniqueStores
        .map((store) => {
          const benefitHtml = store.entries
            .map(
              (entry) => `
              <div style="margin-top:4px; font-size:12px; color:#222;">
                <span style="font-weight:600; color:#444;">[${entry.org}]</span> ${entry.benefit}
              </div>
            `
            )
            .join("");

          return `
            <div style="padding:7px 0; border-bottom:1px solid #eee;">
              <div style="font-size:11px; color:#666;">${store.category}</div>
              <div style="font-weight:700; font-size:14px; margin:2px 0;">${store.name}</div>
              <div style="font-size:12px; color:#1a73e8; margin:2px 0;">
                제휴 단과대: ${store.orgs.join(", ")}
              </div>
              ${benefitHtml}
            </div>
          `;
        })
        .join("");

      infoWindow.setContent(`
        <div style="padding:6px 8px; max-width:320px; max-height:280px; overflow-y:auto; line-height:1.45;">
          ${listHtml}
        </div>
      `);
      infoWindow.open(map, marker);
    });
  });

  // 4. 접속자 실시간 현위치 표시
  if (navigator.geolocation) {
    const userMarker = new google.maps.Marker({
      map: map,
      title: "내 현재 위치",
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 8,
        fillColor: "#4285F4",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 2,
      },
    });

    navigator.geolocation.watchPosition(
      (position) => {
        userMarker.setPosition({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => console.warn("위치 정보 오류:", error),
      { enableHighAccuracy: true }
    );
  }
}
