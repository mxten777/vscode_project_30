-- GrantSight — Seed Data (Demo)
-- 샘플 조직 및 과제 데이터

INSERT INTO organizations (id, name, slug, plan, alert_limit)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'Demo Organization', 'demo-org', 'pro', 50);

INSERT INTO grants (source, source_id, title, agency, description, budget, budget_text, category, region, target, start_date, end_date, url, status)
VALUES
  ('ntis', 'NTIS-2026-001', 'AI 기반 스마트팩토리 고도화 기술개발', '산업통상자원부', 'AI·빅데이터 기반 제조혁신 기술 개발 지원', 500000000, '최대 5억원', 'AI/빅데이터', '전국', '중소·중견기업', '2026-03-01', '2026-09-30', 'https://www.ntis.go.kr', 'open'),
  ('bizinfo', 'BIZ-2026-002', '스타트업 혁신기술 사업화 지원', '중소벤처기업부', '기술창업 초기 기업 대상 사업화 자금 지원', 200000000, '최대 2억원', '창업/스타트업', '서울', '창업 3년 이내', '2026-02-15', '2026-07-31', 'https://www.bizinfo.go.kr', 'open'),
  ('iris', 'IRIS-2026-003', '2026 R&D 바우처 지원사업', '과학기술정보통신부', 'R&D 역량 강화를 위한 연구기관 연계 지원', 100000000, '최대 1억원', 'R&D/연구', '전국', '중소기업', '2026-04-01', '2026-10-31', 'https://www.iris.go.kr', 'upcoming'),
  ('ntis', 'NTIS-2026-004', '그린에너지 기술개발 지원', '산업통상자원부', '탄소중립 및 신재생에너지 기술 연구개발 지원', 800000000, '최대 8억원', '에너지/환경', '전국', '기업·대학·연구소', '2026-01-01', '2026-06-30', 'https://www.ntis.go.kr', 'open'),
  ('bizinfo', 'BIZ-2026-005', '지역 중소기업 디지털 전환 지원', '중소벤처기업부', '지역 소재 중소기업 DX 전환 자금 지원', 50000000, '최대 5천만원', '디지털전환', '지방', '지역 중소기업', '2026-03-15', '2026-08-31', 'https://www.bizinfo.go.kr', 'open'),
  ('ntis', 'NTIS-2026-006', '바이오헬스 혁신기술 R&D 지원', '보건복지부', '바이오·헬스 분야 혁신 기술 개발 지원', 1000000000, '최대 10억원', '바이오/의료', '전국', '연구기관·기업', '2026-02-01', '2026-07-15', 'https://www.ntis.go.kr', 'open');
