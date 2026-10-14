from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

q = """
SELECT 
  p.via_transporte,
  p.via_transporte_id,
  l.MODAL as l_modal,
  COUNT(*) as cnt
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
LEFT JOIN `warehouse-pibernat.fcomex_exportacao.processos` p 
  ON CAST(p.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
GROUP BY 1, 2, 3
ORDER BY cnt DESC
"""

for r in client.query(q).result():
    print(dict(r))
