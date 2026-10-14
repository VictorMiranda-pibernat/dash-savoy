from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

q = """
SELECT 
  MODAL,
  COUNT(*) as cnt,
  COUNTIF(PROCESSO_NR LIKE 'FZIE%') as fzie_cnt,
  COUNTIF(PROCESSO_NR LIKE 'RGDE%') as rgde_cnt,
  COUNTIF(DEADLINE_VGM IS NOT NULL) as with_vgm,
  COUNTIF(CE_MERCANTE_DATA IS NOT NULL) as with_ce
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO`
GROUP BY MODAL
"""

for r in client.query(q).result():
    print(dict(r))
