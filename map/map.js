/**
 * 한양대 ERICA 제휴업체 지도 데이터 및 렌더링 모듈
 * 반영 범위: LIONS칼리지, 경상대학, 글로벌문화통상대학, 디자인대학,
 *           소프트융합대학, 약학대학, 예체능대학, 첨단융합대학,
 *           공학대학, 커뮤니케이션&컬쳐대학, 총학생회
 */

const CODE_ALPHABET = "23456789CFGHJMPQRVWX";

function decodePlusCodeFallback(codeStr) {
  if (!codeStr || typeof codeStr !== "string") return null;
  const cleaned = codeStr.trim().split(/\s+/)[0].toUpperCase();
  const match = cleaned.match(new RegExp(`^[${CODE_ALPHABET}]{2,8}\\+[${CODE_ALPHABET}]{2,3}$`));
  if (!match) return null;

  const noPlus = cleaned.replace("+", "");
  let lat = -90;
  let lng = -180;
  let latRes = 20;
  let lngRes = 20;

  for (let i = 0; i < Math.min(noPlus.length, 10); i += 2) {
    const latIdx = CODE_ALPHABET.indexOf(noPlus[i]);
    const lngIdx = CODE_ALPHABET.indexOf(noPlus[i + 1]);
    if (latIdx < 0 || lngIdx < 0) return null;
    lat += latIdx * latRes;
    lng += lngIdx * lngRes;
    latRes /= 20;
    lngRes /= 20;
  }

  return {
    lat: lat + latRes / 2,
    lng: lng + lngRes / 2,
  };
}

function normalizeWith8Q98(rawCode) {
  const token = rawCode.trim().split(/\s+/)[0].toUpperCase();
  if (!token.includes("+")) return token;
  if (token.startsWith("8Q98")) return token;
  // 예: 8R2Q+PC (7자) -> 8Q98 + 8R2Q+PC 또는 짧은 코드 처리
  const plusIndex = token.indexOf("+");
  const prefix = token.slice(0, plusIndex);
  const suffix = token.slice(plusIndex);
  // 4자리 짧은 코드(예: 2Q+PC)면 8Q98 붙이고, 7자리(예: 8R2Q+PC)면 앞에 8Q98 붙임
  return `8Q98${prefix}${suffix}`;
}

function resolvePlusCode(codeOrLatLng) {
  if (!codeOrLatLng || typeof codeOrLatLng !== "string") return null;
  const trimmed = codeOrLatLng.trim();
  if (!trimmed || trimmed === "없음") return null;

  const latLngMatch = trimmed.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (latLngMatch) {
    return {
      lat: parseFloat(latLngMatch[1]),
      lng: parseFloat(latLngMatch[2]),
      raw: trimmed,
    };
  }

  const codeOnly = trimmed.split(/\s+/)[0];
  const withPrefix = normalizeWith8Q98(codeOnly);

  if (typeof OpenLocationCode !== "undefined") {
    try {
      if (OpenLocationCode.isFull(withPrefix)) {
        const area = OpenLocationCode.decode(withPrefix);
        return {
          lat: area.latitudeCenter,
          lng: area.longitudeCenter,
          raw: trimmed,
        };
      }
      const refLat = 37.2975;
      const refLng = 126.8355;
      const fullCode = OpenLocationCode.recoverNearest(withPrefix, refLat, refLng);
      const area = OpenLocationCode.decode(fullCode);
      return {
        lat: area.latitudeCenter,
        lng: area.longitudeCenter,
        raw: trimmed,
      };
    } catch (e) {
      // fallback으로 진행
    }
  }

  const decoded = decodePlusCodeFallback(withPrefix);
  if (decoded) {
    return { lat: decoded.lat, lng: decoded.lng, raw: trimmed };
  }

  return { lat: null, lng: null, raw: trimmed };
}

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
  { name: "로드락비어", org: "LIONS칼리지", category: "술집", plusCode: resolvePlusCode("8R2Q+95"), benefit: "치킨 메뉴 + 탕 메뉴 동시 주문 시 주류 1병 제공" },
  { name: "달달포차", org: "LIONS칼리지", category: "술집", plusCode: resolvePlusCode("7RXQ+RC"), benefit: "현금/계좌이체 결제 시 10% 할인, 2인 이상 방문 시 캔 음료 1개 제공" },
  { name: "슈퍼스타 코인노래방", org: "LIONS칼리지", category: "여가", plusCode: resolvePlusCode("8R2Q+27"), benefit: "3천원 이상 결제 시 물 한 병 제공, 9곡 결제 시 2곡 서비스 or 30분 결제 시 10분 서비스" },
  { name: "포세이돈 PC", org: "LIONS칼리지", category: "여가", plusCode: resolvePlusCode("7RXQ+X7"), benefit: "만원 이상 충전 시 음료수 s사이즈 1개 제공" },
  { name: "레드버튼 안산고잔점", org: "LIONS칼리지", category: "여가", plusCode: resolvePlusCode("8R9Q+92"), benefit: "식음료 전체 금액의 10% 할인" },
  { name: "한양사 인쇄복사제본", org: "LIONS칼리지", category: "생활", plusCode: resolvePlusCode("8R2Q+37"), benefit: "5000원 이상 현금/계좌이체 결제 시 10% 할인" },

  // [경상대학]
  { name: "코운즈", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+PC"), benefit: "2인 당 탄산 음료 1개 제공" },
  { name: "마라미방", org: "경상대학", category: "식당", plusCode: resolvePlusCode("7RXQ+V8"), benefit: "3인 이상 방문 시 음료수 1개 제공, 10000원 이상 현금 결제 시 500원 할인(중복 적용X), 2인 이상 주문 시 쿠폰 추가 적림" },
  { name: "언니네 화덕핏짜", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CG"), benefit: "3인 이상 방문 시 테이블 당 음료 1캔 제공, 현금/계좌이체 결제 시 메인메뉴 당 천원 할인" },
  { name: "앤의 식탁", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CF"), benefit: "2인 이상 방문 시, 음료 1캔 증정" },
  { name: "동양솥밥", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+79"), benefit: "4인 테이블 당 사이드메뉴 1개" },
  { name: "토핑스온패티스", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+4V"), benefit: "2인 이상 방문 시 감자튀김 제공" },
  { name: "페퍼로니버튼", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+86"), benefit: "피자 1판 당 음료 1개 제공" },
  { name: "탐나는 바지락 손칼국수", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+RJ"), benefit: "현금/계좌이체 시 10% 할인" },
  { name: "이서식당", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2P+GW"), benefit: "2인 당 음료 1캔 제공, 4인 당 음료 2캔 또는 주류 1병 제공" },
  { name: "돼지우리", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+95"), benefit: "현금/계좌이체 시 5% 할인, 냉면 500원 할인(중복 가능)" },
  { name: "토마토 도시락", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+8H"), benefit: "세트 메뉴 주문 시 500원 할인(매장 내 식사 한정)" },
  { name: "젤리팩토리", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+3W"), benefit: "4인 방문시 콜라 1캔, 6인 이상 방문 시 콜라 2캔" },
  { name: "밀숲", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2P+RP"), benefit: "3인 이상 방문 시 테이블당 음료 1캔 제공" },
  { name: "참새방앗간", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+5M"), benefit: "3인 이상 주문 시 사리 1개 or 음료 1캔 제공" },
  { name: "계림원 누룽지 통닭", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+W3"), benefit: "3인 이상 방문 시 음료 1캔 제공" },
  { name: "91콩삼", org: "경상대학", category: "식당", plusCode: resolvePlusCode("7RXQ+XX"), benefit: "4인 테이블 당 우동 or 당면사리 제공" },
  { name: "두루정", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+F6"), benefit: "2인당 음료 한 캔 제공" },
  { name: "유가네닭갈비", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+87"), benefit: "단품 메뉴 주문 시 음료수 1캔 제공(볶음밥 제외)" },
  { name: "버텍스", org: "경상대학", category: "식당", plusCode: resolvePlusCode("8R2Q+MC"), benefit: "추가 메뉴 1회 한정 무료 제공(닭고기, 새우, 야채, 볶음밥 제외)" },
  { name: "신디도넛", org: "경상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+M5"), benefit: "음료 + 도넛 10,000원 이상 주문 시 5% 할인, 음료 + 도넛 50,000원 이상 주문 시 7% 할인(현금/계좌이체 시 적용)" },
  { name: "묵커피바", org: "경상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+MJ"), benefit: "15000원 이상 결제 시 결제 금액의 10% 할인, 주문제작 케이크 2천원 할인" },
  { name: "이스턴문", org: "경상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+7W"), benefit: "12:00~17:30 주문 시 음료 메뉴 500원 할인, 음료 4잔 이상 주문 시 감자칩(소) or 웨지 제공" },
  { name: "썬더커피", org: "경상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+GP"), benefit: "음료 4잔 이상 주문시 아이스 아메리카노 벤티 사이즈 1개 증정(더치페이 가능)" },
  { name: "떼드떼", org: "경상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+M8"), benefit: "음료 주문 시 2인 : 500원 할인, 3인 1000원 할인/아메리카노 사이즈업, 4인 : 1500원 할인/아메리카노 2잔 사이즈업/쿠키 1개" },
  { name: "시저커피", org: "경상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+CQ"), benefit: "음료 주문 시 500원 할인" },
  { name: "오얏리커피", org: "경상대학", category: "카페", plusCode: resolvePlusCode("8R2P+WM"), benefit: "모든 제조 음료 500원 할인" },
  { name: "미쳐버린파닭", org: "경상대학", category: "술집", plusCode: resolvePlusCode("7RXQ+W9"), benefit: "테이블 당 1000원 상당의 서비스 / 테이블 당 7만원 이상 주문 시 떡볶이 1인분" },
  { name: "더술", org: "경상대학", category: "술집", plusCode: resolvePlusCode("8R2R+48"), benefit: "2,3인 테이블당 음료수 1개 or 4인 이상 방문 시 서비스 메뉴 제공, 현금/계좌이체 시 10% 할인" },
  { name: "더치킨", org: "경상대학", category: "술집", plusCode: resolvePlusCode("7RXQ+WM"), benefit: "위풍당닭 or 사계천왕 or 치뽀끼 주문 시 감자튀김 서비스 제공" },
  { name: "달달포차", org: "경상대학", category: "술집", plusCode: resolvePlusCode("7RXQ+RC"), benefit: "계좌이체 결제 시 소주/맥주 병당 500원 할인" },
  { name: "동그라미(써클)", org: "경상대학", category: "술집", plusCode: resolvePlusCode("8R2Q+7W"), benefit: "4인 이상 방문 시 음료 1캔 제공, 테이블당 메인 메뉴 2개 이상 주문 시 감자튀김 서비스" },
  { name: "벗히얼 크로스핏", org: "경상대학", category: "생활", plusCode: resolvePlusCode("8R2Q+7W"), benefit: "친구랑 동시 등록 시 1개월 1만원 할인, 3개월 2만원 할인(인당 할인)" },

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
  { name: "어반플레이스", org: "글로벌문화통상대학", category: "카페", plusCode: resolvePlusCode("8R2Q+2M"), benefit: "매장 이용 시 아메리카노 500원 할인, 테이크 아웃 시 모든 음료 500원 할인" },
  { name: "모모커피", org: "글로벌문화통상대학", category: "카페", plusCode: resolvePlusCode("7RXQ+X7"), benefit: "음료 5잔 이상 동시 주문 시 아메리카노 s사이즈 1잔 or 아이스크림 제공 (2가지 중 택1)" },
  { name: "미쳐버린파닭", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("7RXQ+W9"), benefit: "테이블 당 1000원 상당의 서비스 / 테이블 당 7만원 이상 주문 시 떡볶이 1인분" },
  { name: "더술", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("8R2R+48"), benefit: "2,3인 테이블당 음료수 1개 or 4인 이상 방문 시 서비스 메뉴 제공, 현금/계좌이체 시 10% 할인" },
  { name: "만취", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("8R2Q+FR"), benefit: "4인 테이블 당 샤베트 1회 제공, 2인 테이블 당 음료 1개 제공" },
  { name: "교반육회비빔밥", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("8R2Q+39"), benefit: "4인당 음료 2개 제공, 3만원 이상 주문 시 육회 1개 제공" },
  { name: "더치킨", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("7RXQ+WM"), benefit: "위풍당닭 or 사계천왕 or 치뽀끼 주문 시 감자튀김 서비스 제공" },
  { name: "달달포차", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("7RXQ+RC"), benefit: "계좌이체 결제 시 소주/맥주 병당 500원 할인" },
  { name: "동그라미(써클)", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("8R2Q+7W"), benefit: "4인 이상 방문 시 음료 1캔 제공, 테이블당 메인 메뉴 2개 이상 주문 시 감자튀김 서비스" },
  { name: "로드락비어", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("8R2Q+95"), benefit: "4인 이상 방문 시 음료 1캔 서비스" },
  { name: "락", org: "글로벌문화통상대학", category: "술집", plusCode: resolvePlusCode("8R2Q+9G"), benefit: "9시 주문 시, 소주 천원 할인(병수 제한 없음, 기본 소주만 가능)" },
  { name: "홈즈앤루팡", org: "글로벌문화통상대학", category: "여가", plusCode: resolvePlusCode("8R2Q+87"), benefit: "문자로 학생증 인증 후 시간 30분 추가 지급" },
  { name: "브리드 복싱앤 크로스핏", org: "글로벌문화통상대학", category: "생활", plusCode: resolvePlusCode("7RXQ+X8"), benefit: "3개월 이상 가입 시 이벤트가에서 2만원 추가 할인 + 사물함, 티셔츠 이용권 무료제공 → 총 4만원 상당 할인" },

  // [디자인대학]
  { name: "이서식당", org: "디자인대학", category: "식당", plusCode: resolvePlusCode("8R2P+GW 안산시 경기도"), benefit: "2인 이상 방문 시 음료수 1캔, 4인 이상 방문 시 음료수 2캔 주류 1병" },
  { name: "탕화쿵푸", org: "디자인대학", category: "식당", plusCode: resolvePlusCode("8R2Q+95 안산시 경기도"), benefit: "음료수 1캔 제공(2인 이상 방문 시), 12000원 이상 결제 시 꼬치류 1개 무료" },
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
  { name: "만취", org: "디자인대학", category: "술집", plusCode: resolvePlusCode("8R2Q+FR 안산시 경기도"), benefit: "2인 이상 방문 시 해장 라면 증정, 4인 이상 방문 시 샤베트 증정" },
  { name: "교반육회비빔밥", org: "디자인대학", category: "술집", plusCode: resolvePlusCode("8R2Q+39 안산시 경기도"), benefit: "(주류, 안주 메뉴 한정) 30000원 이상 주문 시 육회 제공, (식사) 4인 이상 방문 시 음료 2캔 제공" },
  { name: "에이플러스", org: "디자인대학", category: "술집", plusCode: resolvePlusCode("8R2Q+F2 안산시 경기도"), benefit: "20시 이전 방문 시 소주 1병 제공, 찌개류 주문 시 라면사리 무한리필, 현금/계좌이체 시 5% 할인" },

  // [소프트융합대학]
  { name: "코운즈", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+PC 안산시 경기도"), benefit: "2인당 탄산음료 1개 제공" },
  { name: "마라미방", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("7RXQ+V8 안산시 경기도"), benefit: "3인 이상 방문 시 음료수 1개 제공, 10,000원 이상 현금 결제 시 500원 할인, 3~4인 테이블당 아이스티 1개 제공" },
  { name: "언니네 화덕핏짜", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CG 안산시 경기도"), benefit: "3인 이상 테이블당 음료 1개 제공, 현금 결제 또는 계좌이체 시 메뉴당 1,000원 할인" },
  { name: "앤의 식탁", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CF 안산시 경기도"), benefit: "2인 이상 방문 시 음료 1캔 제공" },
  { name: "이삭토스트", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+77 안산시 경기도"), benefit: "세트 주문 시 1,000원 할인" },
  { name: "토핑스온패티스", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+4V 안산시 경기도"), benefit: "2인 이상 방문 시 감자튀김 제공" },
  { name: "도야짬뽕", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2P+MR 안산시 경기도"), benefit: "2인 이상 방문 시 만두 제공" },
  { name: "페퍼로니버튼", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+86 안산시 경기도"), benefit: "피자 1판당 음료 1개 제공" },
  { name: "쌈&쌈", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+X5 안산시 경기도"), benefit: "현금/계좌이체 시 10% 할인, 4인 이상 방문 시 음료수 2개 제공" },
  { name: "탐나는 바지락 손칼국수", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+RJ 안산시 경기도"), benefit: "현금/계좌이체 시 10% 할인" },
  { name: "육앤샤", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+C8 안산시 경기도"), benefit: "18시 이후 소주 3,000원, 샤브 4인분 이상 주문 시 육회비빔밥 또는 샤브 1 제공" },
  { name: "일미 닭갈비 파전", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("7RXQ+Q9 안산시 경기도"), benefit: "3인분 이상 주문 시 볶음밥 1인분 제공" },
  { name: "이서식당", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2P+GW 안산시 경기도"), benefit: "2인당 음료 1캔 제공, 4인당 음료 2캔 또는 주류 1병 제공" },
  { name: "돼지우리", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+95 안산시 경기도"), benefit: "현금/계좌이체 시 5% 할인, 냉면 500원 할인" },
  { name: "토마토 도시락", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+8H 안산시 경기도"), benefit: "세트 메뉴 주문 시 500원 할인" },
  { name: "원조 감자탕 일미집", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2R+8H 안산시 경기도"), benefit: "2인 이상 방문하여 1인 식사(백반) 주문 시 펩시 제로 355ml 1캔 제공, 감자탕 중짜 이상 주문 시 볶음밥 또는 사리 중 택 1 제공" },
  { name: "정직유부초밥", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("7RXQ+X8 안산시 경기도"), benefit: "1인 1메뉴 주문 시 음료 또는 디핑소스 제공, 30,000원 이상 주문 시 작은 컵라면 증정, 60,000원 이상 주문 시 우볶이 또는 유부초밥 제공" },
  { name: "젤리팩토리", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+3W 안산시 경기도"), benefit: "4인 방문 시 콜라 1캔, 6인 이상 방문 시 콜라 2캔 제공" },
  { name: "밀숲", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2P+RP 안산시 경기도"), benefit: "3인 이상 방문 시 테이블당 음료 1캔 제공" },
  { name: "행컵", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+GC 안산시 경기도"), benefit: "10,000원 이상 계좌이체 시 원하는 토핑 또는 음료 제공, 100,000원 이상 단체 주문 시 개당 1,000원 할인 및 배달 서비스 제공" },
  { name: "참새방앗간", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+5M 안산시 경기도"), benefit: "3인 이상 주문 시 사리 1개 또는 음료 1캔 제공" },
  { name: "계림원 누룽지 통닭", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+W3 안산시 경기도"), benefit: "3인 이상 방문 시 음료 1캔 제공" },
  { name: "소담골", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2P+FW 안산시 경기도"), benefit: "3인 이상 방문 시 음료 1개 제공" },
  { name: "동아리식당", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+3R 안산시 경기도"), benefit: "3인 이상 방문 시 된장찌개 또는 순두부찌개 제공" },
  { name: "풍차이야기", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+X5 안산시 경기도"), benefit: "현금/계좌이체 시 10% 할인, 4인 이상 방문 시 음료수 2개 제공" },
  { name: "91콩삼", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("7RXQ+XX 안산시 경기도"), benefit: "4인 테이블당 우동 또는 당면사리 제공" },
  { name: "에비수", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+HR 안산시 경기도"), benefit: "2인 테이블당 음료 1개 제공" },
  { name: "파익스피크소다", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+79 안산시 경기도"), benefit: "4인 테이블당 오늘의 음료 1잔 제공(타코/햄버거로 1인 1메뉴 주문 시)" },
  { name: "텐버거", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2P+HV 안산시 경기도"), benefit: "15,000원 이상 주문 시 치즈스틱 2개, 어니언링 3개, 오징어링 2개 중 택 1 제공" },
  { name: "조박사부대찌개", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2R+M3 안산시 경기도"), benefit: "테이블당 음료 1캔 제공" },
  { name: "오타코", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+F8 안산시 경기도"), benefit: "2인당 2,000원 상당의 음료 제공" },
  { name: "유가네닭갈비", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+87 안산시 경기도"), benefit: "단품 메뉴 주문 시 음료수 1캔 제공(볶음밥 제외)" },
  { name: "레이지그라운드", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("7RXQ+X7 안산시 경기도"), benefit: "식사류 주문 시 500원 할인, 2인 이상 3시간 이용권 구매 시 20분 추가 이용 가능" },
  { name: "탕화쿵푸 마라탕", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+95 안산시 경기도"), benefit: "2인 이상 방문 시 음료 1개 제공 또는 주류 1개 2,000원 할인, 12,000원 이상 결제 시 꼬치 1개 제공" },
  { name: "홍당무", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+78 안산시 경기도"), benefit: "3인 이상 방문 시 음료 1캔 무료 제공" },
  { name: "북경반점", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("7RXQ+PC 안산시 경기도"), benefit: "테이블당 음료 1캔 제공" },
  { name: "버텍스", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+MC 안산시 경기도"), benefit: "추가 메뉴 1회 한정 무료 제공(닭고기, 새우, 야채, 볶음밥 제외)" },
  { name: "대홍훠궈 샤브샤브", org: "소프트융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+3C 안산시 경기도"), benefit: "2인 이상 무한리필 주문 시 원하는 음료 1개 제공" },
  { name: "신디도넛", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("8R2Q+M5 안산시 경기도"), benefit: "현금/계좌이체 시 음료와 도넛 10,000원 이상 주문하면 5% 할인, 50,000원 이상 주문하면 7% 할인" },
  { name: "코지홀리데이", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("7RXQ+RC 안산시 경기도"), benefit: "4인 이상 테이크아웃 주문 시 1,000원 할인" },
  { name: "묵커피바", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("8R2Q+MJ 안산시 경기도"), benefit: "15,000원 이상 결제 시 결제 금액의 10% 할인, 주문제작 홀케이크 2,000원 할인" },
  { name: "이스턴문", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("8R2Q+7W 안산시 경기도"), benefit: "12시~17시 인당 500원 할인, 17시 이후 주류 메뉴 4개 이상 주문 시 감자칩 1개 제공" },
  { name: "오쏘커피", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("8R2R+C7 안산시 경기도"), benefit: "테이크아웃 또는 매장 이용 시 음료 1잔당 500원 할인" },
  { name: "어반 플레이스", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("8R2Q+2M 안산시 경기도"), benefit: "매장 이용 시 아메리카노 500원 할인, 테이크아웃 시 모든 음료 500원 할인" },
  { name: "코이노커피", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("8R2Q+RF 안산시 경기도"), benefit: "1인 1음료 주문 시 음료 1잔당 500원 할인" },
  { name: "워터킹 커피 로스터스", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("7RXQ+PC 안산시 경기도"), benefit: "평일 12시~14시를 제외한 시간에 특가 메뉴를 제외한 커피 및 음료 전 메뉴 1잔당 500원 할인" },
  { name: "썬더커피", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("8R2Q+GP 안산시 경기도"), benefit: "음료 4잔 주문 시 아메리카노 1잔 제공" },
  { name: "시저커피", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("7RXQ+WJ 안산시 경기도"), benefit: "음료 주문 시 인당 500원 할인" },
  { name: "삐노누아", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("7RXQ+HH 안산시 경기도"), benefit: "테이크아웃 시 모든 음료 10% 할인, 매장 이용 시 1인 1음료와 디저트 주문 시 디저트 300원 할인" },
  { name: "모모커피", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("7RXQ+X7 안산시 경기도"), benefit: "음료 5개 이상 구매 시 아메리카노 S 사이즈 1개 또는 아이스크림 토핑 제공" },
  { name: "오얏리커피", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("8R2P+WM 안산시 경기도"), benefit: "메뉴당 500원 할인" },
  { name: "아로하", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("8R5H+JH 안산시 경기도"), benefit: "커피 메뉴 10% 할인, 커피 외 음료 메뉴 5% 할인" },
  { name: "트라이뽀티", org: "소프트융합대학", category: "카페", plusCode: resolvePlusCode("7RXQ+MG 안산시 경기도"), benefit: "현금/계좌이체 시 8,000원 이상 구매하면 500원 즉시 할인, 4잔 이상 구매하면 1,000원 즉시 할인" },
  { name: "슈퍼스타 코인노래방", org: "소프트융합대학", category: "여가", plusCode: resolvePlusCode("8R2Q+27 안산시 경기도"), benefit: "3,000원 이상 결제 시 물 1개 제공, 9곡 이용 시 2곡 추가 또는 30분 이용 시 10분 추가" },
  { name: "샛별 코인노래연습장", org: "소프트융합대학", category: "여가", plusCode: resolvePlusCode("8R2Q+5J 안산시 경기도"), benefit: "3,000원 이상 결제 시 물 1병 제공" },
  { name: "레드버튼 안산고잔점", org: "소프트융합대학", category: "여가", plusCode: resolvePlusCode("8R9Q+92 안산시 경기도"), benefit: "식음료 전체 결제 금액의 10% 할인" },
  { name: "큐 당구장", org: "소프트융합대학", category: "여가", plusCode: resolvePlusCode("7RXQ+X7 안산시 경기도"), benefit: "1인당 이용 요금이 10,000원 이상일 경우 5% 할인" },
  { name: "브리드 복싱앤 크로스핏", org: "소프트융합대학", category: "생활", plusCode: resolvePlusCode("7RXQ+X8 안산시 경기도"), benefit: "3개월 이상 가입 시 이벤트 가격에서 20,000원 추가 할인, 사물함 및 티셔츠 이용권 무료 제공(총 40,000원 상당의 혜택)" },
  { name: "동그라미(써클)", org: "소프트융합대학", category: "생활", plusCode: resolvePlusCode("8R2Q+7W 안산시 경기도"), benefit: "4인 이상 테이블당 음료 1캔 제공, 50,000원 이상 현금/계좌이체 시 5% 할인" },
  { name: "미쳐버린파닭", org: "소프트융합대학", category: "술집", plusCode: resolvePlusCode("7RXQ+W9 안산시 경기도"), benefit: "테이블당 1,000원 상당의 서비스 제공, 테이블당 70,000원 이상 주문 시 떡볶이 1인분 제공" },
  { name: "더술", org: "소프트융합대학", category: "술집", plusCode: resolvePlusCode("8R2R+48 안산시 경기도"), benefit: "2~3인 테이블당 음료수 1개 제공 또는 4인 이상 방문 시 서비스 메뉴 제공, 현금/계좌이체 시 10% 할인" },
  { name: "만취", org: "소프트융합대학", category: "술집", plusCode: resolvePlusCode("8R2Q+FR 안산시 경기도"), benefit: "4인 테이블당 샤베트 1회 제공, 2인 테이블당 음료 1개 제공" },
  { name: "교반육회비빔밥", org: "소프트융합대학", category: "술집", plusCode: resolvePlusCode("8R2Q+F2 안산시 경기도"), benefit: "4인당 음료 2개 제공, 30,000원 이상 주문 시 육회 1개 제공" },
  { name: "더치킨", org: "소프트융합대학", category: "술집", plusCode: resolvePlusCode("7RXQ+WM 안산시 경기도"), benefit: "위풍당닭, 사계천왕 또는 치뽀끼 주문 시 감자튀김 제공" },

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
  { name: "만취", org: "예체능대학", category: "술집", plusCode: resolvePlusCode("8R2Q+FR 안산시 경기도"), benefit: "2인 이상 방문 시 해장 라면 증정, 4인 이상 방문 시 샤베트 증정" },
  { name: "에이플러스", org: "예체능대학", category: "술집", plusCode: resolvePlusCode("8R2Q+F2 안산시 경기도"), benefit: "20시 이전 방문 시 소주 1병 제공, 찌개류 주문 시 라면사리 무한리필, 아이스크림 무료 제공" },
  { name: "슈퍼스타 코인노래방", org: "예체능대학", category: "여가", plusCode: resolvePlusCode("8R2Q+27 안산시 경기도"), benefit: "3천원 이상 결제 시 물 한 병 제공, 9곡 결제 시 2곡 서비스 or 30분 결제 시 10분 서비스" },

  // [첨단융합대학]
  { name: "기찬고기", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+Q8"), benefit: "4인 이상 방문 시 냉국수, 찌개, 버섯 중 택 1 제공" },
  { name: "이서식당", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2P+GW"), benefit: "2인 이상 방문 시 음료수 1캔 제공 / 4인 이상 방문 시 음료수 2캔 or 주류 1병 제공" },
  { name: "교반", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+39"), benefit: "(주류, 안주 메뉴 한정) 30,000원 이상 주문 시 육회 한 접시 제공 / 4인 이상 테이블 음료수 2개 제공" },
  { name: "보배반점", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2P+FX"), benefit: "4인 이상 테이블에 마라 만두 4p 제공" },
  { name: "도야짬뽕", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2P+MR"), benefit: "2인 이상 방문 시 음료수 1캔 제공" },
  { name: "페퍼로니 버튼", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+86"), benefit: "캔 음료 1캔 제공 (학생증 지참, 피자 사이즈 상관X)" },
  { name: "참새 방앗간", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+5M"), benefit: "3인 이상 방문 시 음료수 or 사리 1인분 제공" },
  { name: "육앤샤", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+C8"), benefit: "4인분 이상 주문 시 육회비빔밥 제공 or 소주 3,000원 (두 가지 모두 오후 6시 이후 방문 시 적용)" },
  { name: "유가네 닭갈비", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+87"), benefit: "2인 이상 방문 시 또는 단품(고기)메뉴 주문 시 음료수 1캔 제공" },
  { name: "이삭 토스트", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+77"), benefit: "토스트&음료 구매 시 1,000원 할인" },
  { name: "양식당", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CC"), benefit: "2인 이상 방문 시 빅갈릭바게트 or 음료수 1캔 제공" },
  { name: "앤의식탁", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CF"), benefit: "2인 이상 방문 시 음료수 1캔 제공" },
  { name: "언니네 화덕핏짜", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CG"), benefit: "3인 이상 테이블 음료수 하나 제공 / 현금 및 계좌이체 시 메뉴 하나 당 1,000원 할인" },
  { name: "버텍스", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+MC"), benefit: "추가 메뉴 1회 무료 제공 (닭고기, 새우, 야채 볶음밥 제외) / 4인 이상 주문 시 음료수 1캔 제공 (포장 시 동일 적용)" },
  { name: "예산닭갈비 감자탕", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2R+H3"), benefit: "테이블당 음료수 1캔 제공" },
  { name: "신선샤브 &칼국수", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+J9"), benefit: "서비스 (야채, 버섯, 칼국수, 물만두, 볶음밥, 탄산음료) 중 택 1 (네이버 영수증과 중복 가능, 학생증 지참)" },
  { name: "미쳐버린 파닭", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("7RXQ+W9"), benefit: "테이블 당 1,000원 상당의 서비스 제공 / 7만원 이상 주문 시 떡볶이 1인분 제공" },
  { name: "정직유부", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+37"), benefit: "1인분 구매 시 팩 음료 제공" },
  { name: "더치킨", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("7RXQ+WM"), benefit: "사계천왕 or 치뽀끼 주문 시 감자튀김 추가" },
  { name: "핵밥", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+39"), benefit: "4인 이상 테이블에 카라아게 5p 제공 or 인당 음료 1캔 제공 (중복 불가, 네이버 리뷰 작성 필요)" },
  { name: "헤브론 카페", org: "첨단융합대학", category: "카페", plusCode: resolvePlusCode("8R2P+QQ"), benefit: "음료 주문 시 500원 할인 / 만원의 행복 메뉴 1,000원 할인" },
  { name: "신디도넛", org: "첨단융합대학", category: "카페", plusCode: resolvePlusCode("8R2Q+M5"), benefit: "음료 + 도넛 10,000원 이상 주문 시 5% 할인 / 50,000원 이상 주문 시 7% 할인 (계좌이체 or 현금결제 시 적용)" },
  { name: "코이노 커피", org: "첨단융합대학", category: "카페", plusCode: resolvePlusCode("8R2Q+RF"), benefit: "방문 인원 수 만큼 500원 할인 (테이크 아웃, 매장 이용 둘 다 가능)" },
  { name: "시저커피", org: "첨단융합대학", category: "카페", plusCode: resolvePlusCode("8R2Q+CQ"), benefit: "음료 한 잔당 500원 할인" },
  { name: "묵커피바", org: "첨단융합대학", category: "카페", plusCode: resolvePlusCode("8R2Q+MJ"), benefit: "15,000원 이상 결제 시 결제 금액의 10% 할인 / 주문제작 케이크 2,000원 할인 (주말 제외 적용)" },
  { name: "썬더커피", org: "첨단융합대학", category: "카페", plusCode: resolvePlusCode("8R2Q+GP"), benefit: "음료 4잔 주문 시 venti size 아메리카노 1잔 제공 (더치페이 가능, 테이크 아웃 시 가능)" },
  { name: "오멜트", org: "첨단융합대학", category: "카페", plusCode: resolvePlusCode("8R2R+PF"), benefit: "음료 구매 시 매장 취식 500원, 테이크 아웃 1000원 할인 / 음료와 디저트 구매 시 매장 취식 1000원, 테이크 아웃 1500원 할인" },
  { name: "UP플레이스", org: "첨단융합대학", category: "카페", plusCode: resolvePlusCode("8R2Q+2M"), benefit: "테이크 아웃 음료 전체 500원 할인 or 홀 내에서 아메리카노 (사이즈 무관) 500원 할인 (중복 가능)" },
  { name: "이스턴문", org: "첨단융합대학", category: "카페", plusCode: resolvePlusCode("8R2Q+7W"), benefit: "12~17시 인당 500원 할인 / 17시 이후 주류 메뉴 4개 이상 주문 시 감자칩 1개 제공 (스토리 태그 후 공유 or 영수증 리뷰 시)" },
  { name: "카페 디캔바스", org: "첨단융합대학", category: "카페", plusCode: resolvePlusCode("8R3W+C6"), benefit: "아메리카노 주문 시 500원 할인" },
  { name: "로드락비어", org: "첨단융합대학", category: "주류", plusCode: resolvePlusCode("8R2Q+95"), benefit: "18시 이전 방문 시 음료 2캔 or 생맥주 1잔 제공" },
  { name: "만취", org: "첨단융합대학", category: "주류", plusCode: resolvePlusCode("8R2Q+FR"), benefit: "3인 이상 테이블 (1인 1병) 라면 또는 우동 제공 / 4인 이상 테이블 파인애플 샤베트 1개 제공" },
  { name: "역전 할머니맥주", org: "첨단융합대학", category: "주류", plusCode: resolvePlusCode("8R2Q+FR"), benefit: "3인 이상 방문 시 테이블 당 음료 1캔 제공" },
  { name: "달달포차", org: "첨단융합대학", category: "주류", plusCode: resolvePlusCode("7RXQ+RC"), benefit: "계좌이체 시 소주 / 맥주 병당 500원 할인 (다른 이벤트와 중복 불가)" },
  { name: "써클", org: "첨단융합대학", category: "주류", plusCode: resolvePlusCode("8R2Q+7W"), benefit: "5만원 이상 현금 또는 계좌이체 시 5% 할인 / 4인 이상 테이블 음료수 하나 제공 / 메인 메뉴 3개 이상 주문 시 소주 한 병 제공" },
  { name: "더술", org: "첨단융합대학", category: "주류", plusCode: resolvePlusCode("8R2R+48"), benefit: "2~3인 방문 시 음료 1캔 제공 / 4인 이상 방문 시 서비스 메뉴 제공 / 현금 및 계좌이체 시 10% 할인" },
  { name: "에이플러스", org: "첨단융합대학", category: "주류", plusCode: resolvePlusCode("8R2Q+F2"), benefit: "찌개류 주문 시 라면사리 무한 / 10인 이하 테이블 쭈쭈바 제공 / 스토리 업로드 시 기본안주로 라면 제공 (심야타임 1시~5시 해당)" },
  { name: "레드버튼", org: "첨단융합대학", category: "주류", plusCode: resolvePlusCode("8R9Q+92"), benefit: "식음료 결제 금액 10% 할인 / 첨융대 재학생 4인 이상 방문 시 1시간 쿠폰(1인 1매) 증정" },
  { name: "한양사", org: "첨단융합대학", category: "기타", plusCode: resolvePlusCode("8R2Q+37"), benefit: "5,000원 이상 현금 결제 시 10% 할인" },
  { name: "슈퍼스타 코인노래연습장", org: "첨단융합대학", category: "기타", plusCode: resolvePlusCode("8R2Q+27"), benefit: "3,000원 이상 결제 시 물 1병 서비스 / 9곡 결제 시 2곡 서비스 / 30분 이상 결제 시 10분 서비스" },
  { name: "샛별 코인노래연습장", org: "첨단융합대학", category: "기타", plusCode: resolvePlusCode("8R2Q+5J"), benefit: "3,000원 이상 결제 시 물 1병 서비스" },
  { name: "원조감자탕 일미집", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("7RXQ+VH"), benefit: "2인당 음료 1캔 or 감자탕 주문 시 사리 제공" },
  { name: "일미닭갈비 파전", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("7RXQ+Q9"), benefit: "닭갈비 3인분 주문 시 볶음밥 1인분 제공 (테이블에 첨단융합대학 학생들로만 구성 시)" },
  { name: "동아리 식당", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+3R"), benefit: "3인 이상 방문 시 된장 or 순두부 찌개 제공 (1인분 메뉴)" },
  { name: "탕화쿵푸", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+95"), benefit: "2인 이상 방문 시 음료 제공 (탄산, 중국음료) or 주류 한 병 2,000원 할인 / 마라탕 12,000원 이상 주문 시 꼬치 1개 서비스 (중복 적용 불가)" },
  { name: "동양솥밥", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("8R2Q+79"), benefit: "4인 이상 방문 시 계절에 맞는 사이드 메뉴 제공 (학생증 지참, 카카오톡 채널 추가)" },
  { name: "홍성 마라미방", org: "첨단융합대학", category: "식당", plusCode: resolvePlusCode("7RXQ+V8"), benefit: "3인 이상 테이블에 음료수 하나 제공 or 10,000원 이상 현금 결제 시 5% 할인" },

  // [공학대학]
  { name: "담결", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+39 안산시 경기도"), benefit: "리뷰 작성 시 음료 2인당 1개 제공 (자체 리뷰 이벤트와 중복 가능)" },
  { name: "빈틈", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8RHV+8M 안산시 경기도"), benefit: "음료 + 디저트 주문 시 500원 할인" },
  { name: "스튜디오 지금 필라테스", org: "공학대학", category: "기타", plusCode: resolvePlusCode("8R2P+WV 안산시 경기도"), benefit: "등록 5% 할인 (재등록 2회까지, 총 3회 적용)" },
  { name: "쓰리파스타", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CC 안산시 경기도"), benefit: "2인 이상 방문시 음료 1개 무료, 현금 결제 시 인당 금액 일부 할인 (중복 가능)" },
  { name: "91콩삼", org: "공학대학", category: "식당", plusCode: resolvePlusCode("7RXQ+XX 안산시 경기도"), benefit: "4인 이상 테이블 당 우동/당면사리 중 택1 제공" },
  { name: "청학칡냉면", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2R+G2 안산시 경기도"), benefit: "1. 25000원 이상 결제 시 음료 1캔 제공 2. 4인 이상 방문&만두 주문 시 만두 추가 제공 3. 5만원 이상 결제 시 만두&사리 or 음료 1캔 제공" },
  { name: "트라이뽀티", org: "공학대학", category: "카페", plusCode: resolvePlusCode("7RXQ+PG 안산시 경기도"), benefit: "8천원 이상 구매 시 500원 할인" },
  { name: "레드버튼 고잔점", org: "공학대학", category: "기타", plusCode: resolvePlusCode("8R9Q+92 안산시 경기도"), benefit: "음식&음료 10% 할인" },
  { name: "인더비엣", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+95 안산시 경기도"), benefit: "3인 이상 방문 시 음료 1캔 or 튀김(고구마롤,새우롤,꽃게롤,샤오마이 중 택1) 제공 (네이버 리뷰 중복 가능)" },
  { name: "탐나는 바지락 손칼국수", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+RJ 안산시 경기도"), benefit: "현금/계좌이체 시 10% 할인" },
  { name: "밤새", org: "공학대학", category: "술집", plusCode: resolvePlusCode("8R2Q+3F 안산시 경기도"), benefit: "1. 2~4인 방문 시 라면사리/음료수/셀프주먹밥 중 택1 제공 2. 5~8인 방문 시 감자튀김/국물계란찜 중 택1 제공 or 생맥주 1700cc 주문 시 2700cc 사이즈업 (9인 이상 테이블 미적용/제휴 내용 중복 불가/테이블 당 1회 제공)" },
  { name: "브리쓰 복싱 앤 크로스핏", org: "공학대학", category: "기타", plusCode: resolvePlusCode("7RXQ+X8 안산시 경기도"), benefit: "3개월 이상 가입 시 2만원 할인 (이벤트 가에서 2만원 추가 할인) + 사물함 티셔츠 이용권 무료 제공 (단, 최초 가입자에 한해 적용)" },
  { name: "샛별 코인노래연습장", org: "공학대학", category: "기타", plusCode: resolvePlusCode("8R2Q+5J 안산시 경기도"), benefit: "3000원 이상 결제 시 물1병 제공" },
  { name: "슈퍼스타 코인노래연습장", org: "공학대학", category: "기타", plusCode: resolvePlusCode("8R2Q+27 안산시 경기도"), benefit: "1. 3000원 이상 결제 시 물 1병 제공 2. 9곡 이상 결제 시 2곡 추가 or 30분 이상 결제 시 10분 추가 (1,2번 중복 가능)" },
  { name: "큐 당구장", org: "공학대학", category: "기타", plusCode: resolvePlusCode("7RXQ+X7 안산시 경기도"), benefit: "만원 이상 이용 시 5% 할인" },
  { name: "트윈스 당구클럽", org: "공학대학", category: "기타", plusCode: resolvePlusCode("8R2Q+F6 안산시 경기도"), benefit: "기본 시간 초과 시 10분당 100원 할인" },
  { name: "포세이돈 PC 카페", org: "공학대학", category: "기타", plusCode: resolvePlusCode("7RXQ+X7 안산시 경기도"), benefit: "만원 이상 충전 시 음료 S사이즈 제공,2만원 이상 충전 시 음료 L사이즈 제공" },
  { name: "달달포차", org: "공학대학", category: "술집", plusCode: resolvePlusCode("7RXQ+RC 안산시 경기도"), benefit: "계좌이체 시 10% 할인 or 주류 1병 500원 할인 (중복 불가)" },
  { name: "더술", org: "공학대학", category: "술집", plusCode: resolvePlusCode("8R2R+48 안산시 경기도"), benefit: "생일자 동반 4인 이상 방문 시 서비스 안주 뽑기 (생일 날짜 기준 하루 전,후 가능, 인스타그램 스톨에 더술 태그 후 게시, 서비스 안주 외 안주 주문 필수)" },
  { name: "동그라미(써클)", org: "공학대학", category: "술집", plusCode: resolvePlusCode("8R2Q+7W 안산시 경기도"), benefit: "4인 이상 음료수 1개 제공, 현금 or 계좌이체 시 5% 할인" },
  { name: "락", org: "공학대학", category: "술집", plusCode: resolvePlusCode("8R2Q+CG 안산시 경기도"), benefit: "9시 전까지 소주 무제한 4000원" },
  { name: "로드락비어", org: "공학대학", category: "술집", plusCode: resolvePlusCode("8R2Q+95 안산시 경기도"), benefit: "탕 세트 주문 시 음료 또는 주류 1병 제공, 20인 이상 방문 시 테이블당 주류 1병 제공(중복 불가)" },
  { name: "만취", org: "공학대학", category: "술집", plusCode: resolvePlusCode("8R2Q+FR 안산시 경기도"), benefit: "4인 이상 파인애플 샤베트 or 주류 병당 500원 할인 or 계좌/현금 결제 시 5% 할인 or 시험기간 3인 이상 주류 반값 (중복 불가)" },
  { name: "밤새", org: "공학대학", category: "술집", plusCode: resolvePlusCode("8R2Q+3F 안산시 경기도"), benefit: "4인 이하 방문 시 사리추가/음료수/주먹밥 중 택1 제공, 5인 이상 방문 시 감자튀김 제공 (중복 불가/테이블 당 1회 제공)" },
  { name: "에이플러스", org: "공학대학", category: "술집", plusCode: resolvePlusCode("8R2Q+F2 안산시 경기도"), benefit: "찌개류 : 라면사리 추가 무한리필, 10인 이하 방문 시 쭈쭈바 인당 1개, 8시 이전 방문 시 소주 1병 무료 (중복 가능/스토리 태그 필요)" },
  { name: "연적할머니맥주", org: "공학대학", category: "술집", plusCode: resolvePlusCode("8R2Q+FR 안산시 경기도"), benefit: "테이블당 음료 1개 제공" },
  { name: "이스턴문", org: "공학대학", category: "술집", plusCode: resolvePlusCode("8R2Q+7W 안산시 경기도"), benefit: "1. 12시~17시 인당 음료 500원 할인" },
  { name: "떼드뗴", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R2Q+M8 안산시 경기도"), benefit: "음료 주문 시 2인 : 500원 할인, 3인 1000원 할인/아메리카노 사이즈업, 4인 : 1500원 할인/아메리카노 2잔 사이즈업/원쿠키 1개 (일행 중 1명만 있어도 가능, 인쇄복사 10장 이벤트와 별개, 쿠폰 중복 불가)" },
  { name: "모모커피", org: "공학대학", category: "카페", plusCode: resolvePlusCode("7RXQ+X7 안산시 경기도"), benefit: "메뉴 5개 이상 동시 주문시 아메리카노 s 사이즈 1잔 제공 (12:00-14:00 제외) (아메리카노 s 사이즈 & 뚱카롱 제외)" },
  { name: "묵커피바", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R2Q+MJ 안산시 경기도"), benefit: "15000원 이상 주문 시 10% 할인 (테이크아웃 시 테이크아웃 할인 적용된 가격이 15000원 이상일 경우)" },
  { name: "삐노누아", org: "공학대학", category: "카페", plusCode: resolvePlusCode("7RXQ+HH 안산시 경기도"), benefit: "테이크 아웃 시 음료 10% 할인, 디저트 5% 할인 (쿠폰 적립 불가)" },
  { name: "시저커피", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R2Q+CQ 안산시 경기도"), benefit: "전 메뉴 500원 할인 ( 타 이벤트 중복 불가 )" },
  { name: "신디도넛", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R2Q+M5 안산시 경기도"), benefit: "음료 + 도넛 10000원 이상 주문 시 5% 할인 음료 + 도넛 50000원 이상 주문 시 7% 할인" },
  { name: "썬더커피", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R2Q+GP 안산시 경기도"), benefit: "음료 4잔 이상 주문 시 아이스 아메리카노 벤티 사이즈 1개 증정( 더치페이 가능)" },
  { name: "아로하", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R3P+5P 안산시 경기도"), benefit: "커피 메뉴 10% 할인, 그 외 메뉴 5% 할인" },
  { name: "어반플레이스", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R2Q+2M 안산시 경기도"), benefit: "테이크아웃 시 전 음료 500원 할인, 홀 이용 시 아메리카노 500원 할인" },
  { name: "오멜트", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R2R+PF 안산시 경기도"), benefit: "1. 음료 매장 취식 시 500원 할인 2. 음료 테이크 아웃 시 1000원 할인 3. 디저트 + 음료 매장 취식 시 1000원 할인 4. 음료 + 디저트 테이크 아웃 시 1500원 할인" },
  { name: "오쏘커피", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R2R+C7 안산시 경기도"), benefit: "테이크아웃 시 500원 할인" },
  { name: "오얏리커피", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R2P+WM 안산시 경기도"), benefit: "음료 500원 할인 (인원 무관)" },
  { name: "워터킹 커피 로스터스", org: "공학대학", category: "카페", plusCode: resolvePlusCode("7RXQ+PC 안산시 경기도"), benefit: "음료(병음료 제외) 500원 할인 (점심시간 12:00- 14:00 제외) (중복할인 및 포인트 적립 불가)" },
  { name: "이스턴문", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R2Q+7W 안산시 경기도"), benefit: "1. 12시~17시 인당 음료 500원 할인 2. 17시 이후 주류 메뉴 4잔 이상 주문 시 감자칩 1개 제공 (중복불가)" },
  { name: "카페미올루", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R2R+RM 안산시 경기도"), benefit: "음료 전 메뉴 500원 할인" },
  { name: "코이노커피", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R2Q+RF 안산시 경기도"), benefit: "학생증 제시 시 인당 500원 할인" },
  { name: "코지홀리데이", org: "공학대학", category: "카페", plusCode: resolvePlusCode("7RXQ+RC 안산시 경기도"), benefit: "4인 이상 테이크아웃 주문 시 1000원 추가 할인, 음료/베이커리 구매 시 현금(계좌) 결제 시 음료 10% 할인" },
  { name: "투썸플레이스", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R3P+5G 안산시 경기도"), benefit: "15000원 이상 주문 시 10% 할인" },
  { name: "헤브론", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R2P+QQ 안산시 경기도"), benefit: "만원의 행복 세트 1000원 할인 or 음료 500원 할인" },
  { name: "후식집", org: "공학대학", category: "카페", plusCode: resolvePlusCode("8R2R+M7 안산시 경기도"), benefit: "현금 or 계좌이체 시 5% 할인" },
  { name: "올리바샌드위치", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+GM 안산시 경기도"), benefit: "8천원 이상 구매 시 탄산 1캔 제공" },
  { name: "원조감자탕 일미집", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2R+8H 안산시 경기도"), benefit: "2인 이상 방문 시, 1인 1식사 (백반) 주문 시 펩시제로 355ml 한 캔 제공, 감자탕 (중) 이상 주문 시 볶음밥 or 사리 중 택1 제공 (중복 불가)" },
  { name: "유가네닭갈비", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+87 안산시 경기도"), benefit: "단품메뉴 (고기메뉴) 주문 시 음료 1캔 제공 (인원 무관)" },
  { name: "육앤샤", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+C8 안산시 경기도"), benefit: "메뉴 4개 이상 주문 시 육회비빔밥 1개 제공, 오후 6시 이후 방무 시 소주 3천원" },
  { name: "이삭토스트", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+77 안산시 경기도"), benefit: "토스트& 음료 구매 시 음료 1천원 할인" },
  { name: "이서식당", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2P+GW 안산시 경기도"), benefit: "2인 당 음료 1캔 제공, 4인 당 음료 2캔/주류 1병 제공" },
  { name: "인더비엣", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+95 안산시 경기도"), benefit: "4인 이상 방문 시 음료 1캔 제공 ( 네이버 리뷰 중복 가능 )" },
  { name: "일미닭갈비파전", org: "공학대학", category: "식당", plusCode: resolvePlusCode("7RXQ+Q9 안산시 경기도"), benefit: "3인분 이상 주문 시 추가볶음밥 1인분 or 사리 추가 무료 ( 주문 시 미리 안내 필수 )" },
  { name: "자이카 인도요리", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+4F 안산시 경기도"), benefit: "테이블 당음료 1개 제공, 5인 이상 방문 시 믹스샐러드 1개 제공 ( 중복불가 )" },
  { name: "정직유뷰초밥", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+28 안산시 경기도"), benefit: "1인분 이상 주문 시 음료 1개 무료 제공, 6만원 이상 주문 시 우볶이 or 유부초밥 제공 (반반 제외, 원하는 맛 1가지)" },
  { name: "젤리팩토리", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+3W 안산시 경기도"), benefit: "2~5인 방문 시 음료 1개 무료제공, 6인 이상 방문 시 음료 2개 제공" },
  { name: "조박사부대찌개", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2R+M3 안산시 경기도"), benefit: "2인 이상 방문 시 음료 1캔 제공" },
  { name: "참새방앗간", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+5M 안산시 경기도"), benefit: "3인 이상 주문 시 사리 1개 or 음료 1캔 제공" },
  { name: "코운즈", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+PC 안산시 경기도"), benefit: "2인 당 탄산 음료 1개 제공" },
  { name: "큰맘할매순대국", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2R+M8 안산시 경기도"), benefit: "현금 or 계좌이체 시 500원 할인" },
  { name: "탐나는 바지락 손칼국수", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+RJ 안산시 경기도"), benefit: "현금 or 계좌이체 시 500원 할인" },
  { name: "탕화쿵푸마라탕", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+95 안산시 경기도"), benefit: "12000원 이상 주문 시 꼬치 1개 무료" },
  { name: "텐버거", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2P+HV 안산시 경기도"), benefit: "15000원 이상주문 시 치즈스틱 (2개)/어니언링 (3개)/오징어링(2개) 중 택1 (11:00 -13:00 제휴 불가) (텐버거 자페 이벤트와 중복 불가)" },
  { name: "토마토도시락", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+8H 안산시 경기도"), benefit: "세트 메뉴 주문 시 500원 할인 (매장 내 식사 한정)" },
  { name: "토핑스온패티스", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+4V 안산시 경기도"), benefit: "2인 이상 방문 시 감자튀김 제공" },
  { name: "파익스피크소다", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+79 안산시 경기도"), benefit: "4인 이상 방문 시 이달의 음료 1개 제공" },
  { name: "페퍼로니버튼", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+86 안산시 경기도"), benefit: "피자 1판 당 음료 1개 제공" },
  { name: "한양솥밥", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2V+Q6 안산시 경기도"), benefit: "2인 이상 방문 시 음료 1캔 제공" },
  { name: "행컵", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+GC 안산시 경기도"), benefit: "현금 or 계좌이체 시 500원 할인" },
  { name: "홍당무", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+78 안산시 경기도"), benefit: "3인 이상 방문 시 음료 1캔 무료 제공" },
  { name: "계림원 누룽지 통닭", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+W3 안산시 경기도"), benefit: "3인 이상 방문 시 음료 1개 제공" },
  { name: "교반육회비빔밥", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+39 안산시 경기도"), benefit: "(식사) 4인 이상 방문 시 음료 2개 제공, (포차) 3만원 이상 이용 시 육회 1개 제공" },
  { name: "기찬고기", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+Q8 안산시 경기도"), benefit: "4인 이상 방문 시 냉국수, 버섯, 된장찌개 중 택1 제공" },
  { name: "김밥큐", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CQ 안산시 경기도"), benefit: "3인 이상 방문 시 음료 1개 제공" },
  { name: "대학통닭", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2R+M8 안산시 경기도"), benefit: "3인 이상 홀 방문 시 음료(소) 1개 제공, 4만원 이상 주문 시 감자튀김 1개 제공" },
  { name: "대홍훠궈 샤브샤브", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+3C 안산시 경기도"), benefit: "2인 이상 무한리필 주문 시 음료 1개 제공" },
  { name: "더치킨", org: "공학대학", category: "식당", plusCode: resolvePlusCode("7RXQ+WM 안산시 경기도"), benefit: "사계천왕 혹은 치뽀끼 주문 시 감자튀김 제공" },
  { name: "도야짬뽕", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2P+MR 안산시 경기도"), benefit: "인원 수만큼 군만두 제공" },
  { name: "동아리식당", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+3R 안산시 경기도"), benefit: "3인 이상 방문 시 된장 or 순두부찌개 제공 (1인 1메뉴 주문 필수)" },
  { name: "동양솥밥", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+79 안산시 경기도"), benefit: "4인 이상 방문 시 사이드(랜덤) 1개 제공 (방학 기간 4인 중 1명만 공대여도 제휴 가능 )" },
  { name: "돼지우리", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+79 안산시 경기도"), benefit: "1. 현금 or 계좌이체 시 5% 할인 2. 냉면 주문 시 500원 할인 3. 소주 500원 할인 (중복 가능)" },
  { name: "마라미방", org: "공학대학", category: "식당", plusCode: resolvePlusCode("7RXQ+V8 안산시 경기도"), benefit: "1만원 이상 현금 결제 시 500원 할인, 3인 이상 방문 시 테이블 당 음료 1개 제공 (중복 불가)" },
  { name: "마티아스김밥", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2V+G6 안산시 경기도"), benefit: "현금 or 계좌이체 시 500원 할인, 카드결제 시 붕어빵 1개 제공 (겨울한정 )" },
  { name: "미쳐버린 파닭", org: "공학대학", category: "식당", plusCode: resolvePlusCode("7RXQ+W9 안산시 경기도"), benefit: "테이블 당 1천원 상당의 서비스 제공, 테이블당 7만원 이상 주문 시 떡볶이 제공" },
  { name: "밀숲", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2P+RP 안산시 경기도"), benefit: "3인 이상 주문 시 만두 1천원 할인 or 음료 1개 제공 (중복 불가)" },
  { name: "버텍스", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+MC 안산시 경기도"), benefit: "추가 메뉴 1회 한정 무료 제공 (닭고기, 새우, 야채, 볶음밥 추가 제외) or 4인 이상 주문 시 음료 1캔 제공(중복 불가, 포장 시 동일 적용)" },
  { name: "보배반점", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2P+FX 안산시 경기도"), benefit: "3인 이상 방문 시 테이블 당 음료 1캔 제공" },
  { name: "소담골 오리마을", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2P+FW 안산시 경기도"), benefit: "2인 이상 방문 시 테이블 당음료 1캔 제공" },
  { name: "소확행피자", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2R+PC 안산시 경기도"), benefit: "피자 주문 시 한판 당 음료 500ml 1개 제공 (전화 포장 주문 시)" },
  { name: "순뼈감", org: "공학대학", category: "식당", plusCode: resolvePlusCode("7RXQ+W8 안산시 경기도"), benefit: "2인 이상 방문 시 음료 1개 제공 or 전골류 주문시 사리 1개 제공" },
  { name: "신선샤브앤 칼국수", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+J9 안산시 경기도"), benefit: "사리 (야채/버섯/칼국수/물만두 중 택1), 볶음밥, 탄산음료 중 1가지 제공 (테이블 당, 인원 수 무관) (네이버 리뷰 이벤트와 중복 가능)" },
  { name: "양식당", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CC 안산시 경기도"), benefit: "3인 이상 방문 시 에이드 or 갈릭바게트 제공" },
  { name: "언니네화덕핏짜", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CG 안산시 경기도"), benefit: "3인 이상 방문 시 테이블 당 음료 1캔 제공 or 현금결제/계좌이체 시 메인 메뉴 당 1천원 할인 (중복 불가)" },
  { name: "에비수", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+HR 안산시 경기도"), benefit: "3인 이상 방문 시 음료 1캔 제공" },
  { name: "신전떡볶이", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+HR 안산시 경기도"), benefit: "테이블 당 15,000원 이상 주문 시 기본 튀김류 1개 (오뎅, 김말이, 잡채, 만두) or 쿨피스 제공 (택1)" },
  { name: "쌈&쌈", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+X5 안산시 경기도"), benefit: "4인 이상 방문 시 음료 1개 무료 제공" },
  { name: "앤의 식탁", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+CF 안산시 경기도"), benefit: "2인 당 음료 1캔 제공" },
  { name: "예산 닭갈비감자탕", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2R+H3 안산시 경기도"), benefit: "테이블 1개 당 음료 1개 제공" },
  { name: "오늘도 부찌", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+PV 안산시 경기도"), benefit: "3인 이상 방문 시 음료 or 당면 or 포두부 사리 중 1개 무료 제공" },
  { name: "오타코", org: "공학대학", category: "식당", plusCode: resolvePlusCode("8R2Q+F8 안산시 경기도"), benefit: "2인 당 음료수 1개 제공" },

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
  { name: "홍당무", org: "커뮤니케이션&컬쳐대학", category: "식당", plusCode: resolvePlusCode("8R2Q+79 안산시 경기도"), benefit: "3인 이상 방문 시 음료 1캔 제공" },
  { name: "떼드떼", org: "커뮤니케이션&컬쳐대학", category: "카페", plusCode: resolvePlusCode("8R2Q+M8 안산시 경기도"), benefit: "음료 주문 시 2인 : 500원 할인, 3인 1000원 할인/아메리카노 사이즈업, 4인 : 1500원 할인/아메리카노 2잔 사이즈업/쿠키 1개" },
  { name: "시저커피", org: "커뮤니케이션&컬쳐대학", category: "카페", plusCode: resolvePlusCode("8R2Q+CQ 안산시 경기도"), benefit: "음료 주문 시 500원 할인" },
  { name: "오얏리커피", org: "커뮤니케이션&컬쳐대학", category: "카페", plusCode: resolvePlusCode("8R2P+WM 안산시 경기도"), benefit: "모든 제조 음료 500원 할인" },
  { name: "더술", org: "커뮤니케이션&컬쳐대학", category: "술집", plusCode: resolvePlusCode("8R2R+48 안산시 경기도"), benefit: "2,3인 테이블당 음료수 1개 or 4인 이상 방문 시 서비스 메뉴 제공, 현금/계좌이체 시 10% 할인" },
  { name: "더치킨", org: "커뮤니케이션&컬쳐대학", category: "술집", plusCode: resolvePlusCode("7RXQ+WM 안산시 경기도"), benefit: "위풍당닭 or 사계천왕 or 치뽀끼 주문 시 감자튀김 서비스 제공" },
  { name: "슈퍼스타 코인노래방", org: "커뮤니케이션&컬쳐대학", category: "여가", plusCode: resolvePlusCode("8R2Q+27 안산시 경기도"), benefit: "3천원 이상 결제 시 물 한 병 제공, 9곡 결제 시 2곡 서비스 or 30분 결제 시 10분 서비스" },

  // [총학생회]
  { name: "YBM", org: "총학생회", category: "교육", plusCode: null, benefit: "토익 수강료 90% 장학지원 / 토플 프로모션 : YBM 토플 프리미엄 플랜 (248,000원), 목표 달성 시 수강료 100% 전액 환급 (미션 1 : 토플 5.0 이상 달성, 미션 2: 출석률 80% 달성)" },
  { name: "뮤지컬 [콰이어 오브 맨]", org: "총학생회", category: "여가", plusCode: null, benefit: "전석 50% 할인, 1인 1매(본인만), 티켓 수령 시 증빙 확인 필요(현장수령), 인증번호 : univ_26man@" },
  { name: "롯데 렌터카", org: "총학생회", category: "생활", plusCode: null, benefit: "대여료 65% 할인, 첫 주행 완료하면 G car 패스 50% 할인" },
  { name: "두찜 한대앞역점", org: "총학생회", category: "식당", plusCode: resolvePlusCode("37.306500, 126.850417"), benefit: "1. 전화 주문 시(3마리 이상) : 주문한 마리 수에 맞춰 음료 또는 튀김류 제공, 배달비 무료 2. 홀 이용 및 포장 주문 시 : 리뷰 작성 없이 주문한 마리 수에 맞춰 음료 또는 튀김류 제공, 배달앱을 통한 주문은 제휴 혜택 적용 불가" },
  { name: "딥무드 파티룸", org: "총학생회", category: "여가", plusCode: resolvePlusCode("8R9M+34 안산시 경기도"), benefit: "평일 주간 : 90,000원 → 72,000원 , 평일 저녁 : 120,000원 → 96,000원 , 평일 All Night : 150,000원 → 120,000원 , 월요일~목요일 20% 할인 (리뷰 작성 필수)" },
  { name: "캣툰", org: "총학생회", category: "여가", plusCode: resolvePlusCode("8R9Q+9C 안산시 경기도"), benefit: "공휴일 제외 평일 이용 시, 이용요금 전체의 10% 할인" },
  { name: "술찌", org: "총학생회", category: "술집", plusCode: resolvePlusCode("37.318263, 126.840937"), benefit: "1인당 술 1병 혹은 메인안주 1개 서비스 제공" },
  { name: "용가회전훠궈 안산점", org: "총학생회", category: "식당", plusCode: resolvePlusCode("8R9M+FM 안산시 경기도"), benefit: "기본 결제 금액(탕 주문 금액)의 10% 할인, 리뷰 이벤트 참여 시 새우완자 제공" },
  { name: "서울베스트의료의원", org: "총학생회", category: "의료", plusCode: resolvePlusCode("H288+PR 서울특별시"), benefit: "2학기재학생 무료 국가건강검진" },
  { name: "청베스트내과의원", org: "총학생회", category: "의료", plusCode: resolvePlusCode("G28Q+RX 서울특별시"), benefit: "2학기재학생 무료 국가건강검진" },
  { name: "렛유인", org: "총학생회", category: "교육", plusCode: null, benefit: "취업 강의&기업분석자료 무료이용(온라인 취업 강의, 자소서&면접 관련 강의, 취업기업분석자료, 직무&기업 분석 콘텐츠), 이용기간 → 강의 : 수령일로부터 30일, 기업분석자료 : 수령일로부터 14일" },
  { name: "에이톤헤어 상록수점", org: "총학생회", category: "뷰티", plusCode: resolvePlusCode("8R2R+H3 안산시 경기도"), benefit: "현금, 계좌 결제+네이버리뷰 작성 시 10% 할인" },
  { name: "마인드로직", org: "총학생회", category: "교육", plusCode: null, benefit: "생성형 AI 50% 할인" },
  { name: "이마트 안산고잔점", org: "총학생회", category: "복지", plusCode: resolvePlusCode("8R37+66 안산시 경기도"), benefit: "1. 무료배송 서비스(영수증 기준 최종 결제 금액 10만원 이상 시 무료 배송 지원, 17시 이후 배송 및 접수 불가, 배송 대상은 한양대학교 ERICA 캠퍼스 내로 한정, 해당 서비스는 학과행사, MT 등 학교 공식 행사 목적에 한하여 제공, 개인 주소 배송 불가) 2. 이마티콘 증정 이벤트(5만원당 5,000원 지급, 1층 고객만족센터 방문, 영수증 및 학생증 확인 후 즉시 지급 3. 배송 운영 기준(영업일 10:00~17:00 배송 및 접수 가능, 신선식품→ 당일배송, 일반상품 → 날짜지정(1주일 내)" },
  { name: "고려스파랜드", org: "총학생회", category: "여가", plusCode: resolvePlusCode("8RGW+PQ 안산시 경기도"), benefit: "입욕료 결제 시 찜질복 3,000원 상당 무료 제공, ERICA 전용 네이버 예약 시 1,000원 추가 할인 적용, 연중 상시 혜택 제공(단, 야간 할증 할인 적용 X), 두 혜택 중복 적용 가능(총 4,000원 상당 혜택)" },
  { name: "형제들감자탕 한대앞역점", org: "총학생회", category: "식당", plusCode: resolvePlusCode("37.307051, 126.846805"), benefit: "감자탕 2인, 3인 주문 시 라면, 수제비 선택제공, 4인 이상 주문 시 라면, 수제비 모두 제공" },
  { name: "데드레빗 안산고잔점", org: "총학생회", category: "식당", plusCode: resolvePlusCode("8R7H+67 안산시 경기도"), benefit: "칵테일 2잔 이상 주문 시, 시그니처 디저트 무료 제공, 위스키 입문 패키지 25% 할인, 캠퍼스 라운지 대관 : 시간당 35,000원 > 학생 우대가 20,000원(4인 기준)" },
  { name: "준오헤어 안상중앙 2호점", org: "총학생회", category: "뷰티", plusCode: resolvePlusCode("8R9P+F6 안산시 경기도"), benefit: "전체 시술 시 20% 할인, 트리트먼트 서비스제공(부분시술, 드라이, 커트 제외), 커트, 드라이, 부분시술 포토리뷰작성&페이 결제시 5000원 할인, 위 사항 모두 네이버 예약 시 할인 가능" },
  { name: "백금당", org: "총학생회", category: "카페", plusCode: resolvePlusCode("8R7W+6F 안산시 경기도"), benefit: "결제 금액의 10% 할인" },
  { name: "봄날의 서재 안산중앙역점", org: "총학생회", category: "스터디카페", plusCode: resolvePlusCode("8R9P+57 안산시 경기도"), benefit: "4,8주 정기권 구매 시, 각 5, 10일 기간 연장, 30/50/100시간 정기권 구매 시, 시간 10% 연장, 제휴 이용 방법 : 키오스크로 이용권 구매, 사장님께 메시지로 학생증과 영수증 사진 전송, 키오스크 위 cctv 3초간 쳐다보기(신원 확인용)" },
  { name: "젠젠 안산중앙점", org: "총학생회", category: "카페", plusCode: resolvePlusCode("8R9Q+FC 안산시 경기도"), benefit: "결제 금액의 20% 할인, 젠젠 안산중앙점 인스타그램 계정을 태그한 스토리 업로드 후 크림 팬케이크류 주문 시, 아이스아메리카노 1잔 제공(차액 지불 시 다른 음료로 변경 가능)" },
  { name: "한양베이커리", org: "총학생회", category: "카페", plusCode: resolvePlusCode("7RWP+7V 안산시 경기도"), benefit: "행사 상품 제외 빵 2개 이상 구매 시, 결제 금액의 10% 할인" },
  { name: "딥다이브", org: "총학생회", category: "카페", plusCode: resolvePlusCode("8R9Q+FJ 안산시 경기도"), benefit: "결제 금액의 10% 할인" },
  { name: "멜커피 안산중앙점", org: "총학생회", category: "카페", plusCode: resolvePlusCode("8R9Q+5C 안산시 경기도"), benefit: "드로잉 체험 및 음료 결제 금액 10% 할인" },
  { name: "파스타리안", org: "총학생회", category: "식당", plusCode: resolvePlusCode("37.318664, 126.839113"), benefit: "결제 금액의 10% 할인" },
  { name: "대동집 안산 고잔점", org: "총학생회", category: "식당", plusCode: resolvePlusCode("8R6J+6P 안산시 경기도"), benefit: "결제 금액의 10% 할인" },
  { name: "카사 데 타코", org: "총학생회", category: "식당", plusCode: resolvePlusCode("8R6H+5J 안산시 경기도"), benefit: "결제 금액의 10% 할인" },
  { name: "오복당", org: "총학생회", category: "식당", plusCode: null, benefit: "결제 금액의 10% 할인 (원문 표기 번호: 07082508345)" },
  { name: "뽁식당", org: "총학생회", category: "식당", plusCode: resolvePlusCode("8R6H+2H 안산시 경기도"), benefit: "결제 금액의 10% 할인" },
  { name: "통영상회", org: "총학생회", category: "식당", plusCode: resolvePlusCode("37.301863, 126.841213"), benefit: "결제 금액의 10% 할인" },
  { name: "숲속네일", org: "총학생회", category: "뷰티", plusCode: resolvePlusCode("37.303597, 126.839721"), benefit: "원컬러 디자인 시술 시 3천원 할인, 손발 동시 시술 시 10% 할인, 이달의 아트 시술 시 10% 할인, 속눈썹펌 시술 시 히팅펌 1만 5천원/블랙컬펌 5천원 할인, 속눈썹 연장 시술 시 5천원 할인" },
  { name: "브로우텐 속눈썹펌연장 눈썹 안산고잔점", org: "총학생회", category: "뷰티", plusCode: resolvePlusCode("8R9Q+C6 안산시 경기도"), benefit: "첫 방문 시 결제 금액의 1만원 할인 제공, 첫 방문 이후 모든 시술 5천원 금액 할인 제공" },
  { name: "다비치안경 안산 중앙역 사거리점", org: "총학생회", category: "뷰티", plusCode: resolvePlusCode("8R8P+RJ 안산시 경기도"), benefit: "안경 또는 선글라스 구매 시 10% 할인, 병렌즈 2만원 이상 구매 시 10% 할인" },
  { name: "피트니스 톤", org: "총학생회", category: "스포츠", plusCode: resolvePlusCode("8R4R+M4 안산시 경기도"), benefit: "헬스/필라테스 이용 시 결제 금액의 10% 할인 및 운동복 제공, 1:1 PT 2회+3개월 헬스 +운동복 패키지 250,000원 신설, 필라테스 이용 시 헬스장 이용 가능" },
  { name: "오렌지 골프존 GDR 아카데미", org: "총학생회", category: "스포츠", plusCode: resolvePlusCode("8X2M+7J 수원시 경기도"), benefit: "결제 금액의 10% 할인" },
  { name: "안산 베이스캠프 클라이밍", org: "총학생회", category: "스포츠", plusCode: resolvePlusCode("8R6J+MJ 안산시 경기도"), benefit: "암장이용시 암벽화 무료대여" },
  { name: "건강해짐 안산점", org: "총학생회", category: "스포츠", plusCode: resolvePlusCode("7RMH+MM 안산시 경기도"), benefit: "헬스 회원권 등록시 할인하여 PT 1회와 운동복 제공(1개원 50,000원/2개월 90,000원/3개월 110,000원 제공), 헬스 회원권 2인 이상 동반 등록시 3개월권 인당 100,000원 제공, PT 수강등록시 다음과 같이 할인하여 회원권 제공(1회 49,500원/10회 495,000원/20회 990.000원)" },
  { name: "펌프아케이드 안산점", org: "총학생회", category: "여가", plusCode: resolvePlusCode("8R9Q+82 안산시 경기도"), benefit: "평일 방문 시, 인당 7,000원 → 5,000원 가격 인하" },
  { name: "도어이스케이프 안산점", org: "총학생회", category: "여가", plusCode: resolvePlusCode("8R9Q+3C 안산시 경기도"), benefit: "1인당 15,000원의 가격으로 이용(중복할인불가, 새롭게 리뉴얼 되는 테마는 오픈 후 할인 가격이 변동될 수 있음)" },
  { name: "레드버튼 안산점", org: "총학생회", category: "여가", plusCode: resolvePlusCode("8R9Q+92 안산시 경기도"), benefit: "식음료 결제 금액 20% 할인" },
  { name: "버스트헤드", org: "총학생회", category: "여가", plusCode: resolvePlusCode("37.318020, 126.835185"), benefit: "평일방문시 원데이 반지 클래스 결제 금액의 10% 할인" },
  { name: "삼성미라클안과", org: "총학생회", category: "의료", plusCode: resolvePlusCode("F2XH+JX 서울특별시"), benefit: "시력교정술 할인, 안정밀검사 비용 무료 지원" },
];

function filterStores({ org = "전체", category = "전체", keyword = "" } = {}) {
  const q = keyword.trim().toLowerCase();
  return stores.filter((item) => {
    const matchOrg = org === "전체" || item.org === org;
    const matchCategory = category === "전체" || item.category === category;
    const matchKeyword =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.benefit.toLowerCase().includes(q) ||
      item.org.toLowerCase().includes(q);
    return matchOrg && matchCategory && matchKeyword;
  });
}

function getMappableStores(list = stores) {
  return list.filter(
    (item) =>
      item.plusCode &&
      typeof item.plusCode.lat === "number" &&
      typeof item.plusCode.lng === "number" &&
      !Number.isNaN(item.plusCode.lat) &&
      !Number.isNaN(item.plusCode.lng)
  );
}

let googleMapInstance = null;
let googleMarkers = [];
let sharedInfoWindow = null;

function initGoogleMap(elementId = "map", list = stores, onSelectStore) {
  const mapEl = document.getElementById(elementId);
  if (!mapEl || typeof google === "undefined" || !google.maps) {
    return null;
  }

  if (!googleMapInstance) {
    googleMapInstance = new google.maps.Map(mapEl, {
      center: { lat: 37.2975, lng: 126.8355 },
      zoom: 16,
    });
    sharedInfoWindow = new google.maps.InfoWindow();
  }

  renderStoreMarkers(googleMapInstance, list, onSelectStore);
  return googleMapInstance;
}

function initMap() {
  initGoogleMap("map", stores);
}

if (typeof window !== "undefined") {
  window.initMap = initMap;
  window.initGoogleMap = initGoogleMap;
}

function groupStoresByPosition(list = stores) {
  const mappable = getMappableStores(list);
  const groupsMap = new Map();

  mappable.forEach((store) => {
    const lat = store.plusCode.lat;
    const lng = store.plusCode.lng;
    const key = `${lat.toFixed(6)},${lng.toFixed(6)}`;

    if (!groupsMap.has(key)) {
      groupsMap.set(key, {
        key,
        basePosition: { lat, lng },
        stores: [],
      });
    }
    groupsMap.get(key).stores.push(store);
  });

  return {
    groups: Array.from(groupsMap.values()),
    skippedCount: list.length - mappable.length,
  };
}

function buildGroupInfoHtml(groupStores) {
  const itemsHtml = groupStores
    .map(
      (s) => `
        <div style="padding:6px 0;border-bottom:1px solid #eee;">
          <div><strong>${s.name}</strong> <span style="color:#666;font-size:12px;">(${s.org} · ${s.category})</span></div>
          <div style="font-size:12px;margin-top:2px;">${s.benefit}</div>
        </div>
      `
    )
    .join("");

  return `
    <div style="max-width:280px;max-height:220px;overflow-y:auto;padding:2px 4px;">
      <div style="font-size:12px;font-weight:bold;margin-bottom:4px;">
        이 위치 제휴업체 (${groupStores.length}건)
      </div>
      ${itemsHtml}
    </div>
  `;
}

function buildGroupTitle(groupStores) {
  const byStoreName = new Map();

  groupStores.forEach((s) => {
    const cleanName = s.name.trim();
    if (!byStoreName.has(cleanName)) {
      byStoreName.set(cleanName, new Set());
    }
    if (s.org) {
      byStoreName.get(cleanName).add(s.org.trim());
    }
  });

  return Array.from(byStoreName.entries())
    .map(([name, orgSet]) => {
      const orgs = Array.from(orgSet);
      return orgs.length > 0 ? `${name} (${orgs.join(", ")})` : name;
    })
    .join(" / ");
}

function normalizeForMerge(text = "") {
  return String(text)
    .toLowerCase()
    .replace(/take\s*out/g, "테이크아웃")
    .replace(/(\d+)만\s*원/g, (_, num) => `${Number(num) * 10000}원`)
    .replace(/(\d+),(\d+)/g, "$1$2")
    .replace(/(제공|테이블당|테이블\s*당|이상\s*주문\s*시)/g, "")
    .replace(/[^가-힣a-z0-9]/g, "");
}

function buildGroupInfoHtml(groupStores) {
  const mergedMap = new Map();

  groupStores.forEach((s) => {
    const cleanName = (s.name || "").trim();
    const cleanBenefit = (s.benefit || "").trim();
    const cleanCategory = (s.category || "").trim();
    const cleanOrg = (s.org || "").trim();
    const key = `${cleanName}__${cleanBenefit}`;

    if (!mergedMap.has(key)) {
      mergedMap.set(key, {
        name: cleanName,
        benefit: cleanBenefit,
        category: cleanCategory,
        orgs: [],
      });
    }

    const entry = mergedMap.get(key);
    if (cleanOrg && !entry.orgs.includes(cleanOrg)) {
      entry.orgs.push(cleanOrg);
    }
    if (!entry.category && cleanCategory) {
      entry.category = cleanCategory;
    }
  });

  const mergedList = Array.from(mergedMap.values());

  const itemsHtml = mergedList
    .map((item) => {
      const orgText = item.orgs.join(", ");
      const metaText = [orgText, item.category].filter(Boolean).join(" · ");
      return `
        <div style="padding:6px 0;border-bottom:1px solid #eee;">
          <div>
            <strong>${item.name}</strong>
            ${metaText ? `<span style="color:#666;font-size:12px;">(${metaText})</span>` : ""}
          </div>
          <div style="font-size:12px;margin-top:2px;">${item.benefit}</div>
        </div>
      `;
    })
    .join("");

  return `
    <div style="max-width:280px;max-height:220px;overflow-y:auto;padding:2px 4px;">
      <div style="font-size:12px;font-weight:bold;margin-bottom:4px;">
        이 위치 제휴업체 (${mergedList.length}건)
      </div>
      ${itemsHtml}
    </div>
  `;
}

function renderStoreMarkers(mapInstance, list = stores, onSelectStore) {
  const { groups, skippedCount } = groupStoresByPosition(list);

  if (typeof googleMarkers !== "undefined" && googleMarkers.length > 0) {
    googleMarkers.forEach((m) => m.setMap(null));
    googleMarkers = [];
  }

  const markers = [];

  groups.forEach((group) => {
    const position = { ...group.basePosition };
    const primaryStore = group.stores[0];
    const fullTitle = buildGroupTitle(group.stores);

    const markerData = {
      store: primaryStore,
      stores: group.stores,
      position,
    };

    if (mapInstance && typeof google !== "undefined" && google.maps) {
      const gMarker = new google.maps.Marker({
        position,
        map: mapInstance,
        title: fullTitle,
      });

      gMarker.addListener("click", () => {
        if (typeof sharedInfoWindow !== "undefined" && sharedInfoWindow) {
          sharedInfoWindow.setContent(buildGroupInfoHtml(group.stores));
          sharedInfoWindow.open(mapInstance, gMarker);
        }
        if (typeof onSelectStore === "function") {
          onSelectStore(primaryStore, group.stores);
        }
      });

      googleMarkers.push(gMarker);
      markerData.marker = gMarker;
    }

    if (typeof onSelectStore === "function") {
      markerData.onClick = () => onSelectStore(primaryStore, group.stores);
    }

    markers.push(markerData);
  });

  return {
    count: markers.length,
    groupCount: groups.length,
    markers,
    skippedCount,
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    stores,
    resolvePlusCode,
    filterStores,
    getMappableStores,
    initGoogleMap,
    initMap,
    renderStoreMarkers,
  };
}
