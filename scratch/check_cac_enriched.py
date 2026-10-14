from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

q = """
SELECT 
  l.PROCESSO_NR,
  l.PROCESSO_ID,
  l.MODAL as l_modal,
  l.PO_CLIENTE,
  p.pais_destino_nome as p_pais,
  p.importador_nome as p_importador,
  p.importador_apelido as p_importador_apelido,
  p.cliente_razaosocial as p_cliente,
  p.via_transporte as p_via,
  d.pais_destino_nome as due_pais,
  d.importador_nome as due_importador
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
LEFT JOIN `warehouse-pibernat.fcomex_exportacao.processos` p 
  ON CAST(p.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
LEFT JOIN (
  SELECT processo_id, 
         ARRAY_AGG(pais_destino_nome IGNORE NULLS)[SAFE_OFFSET(0)] as pais_destino_nome,
         ARRAY_AGG(importador_nome IGNORE NULLS)[SAFE_OFFSET(0)] as importador_nome
  FROM `warehouse-pibernat.fcomex_exportacao.dues`
  GROUP BY processo_id
) d ON CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
WHERE UPPER(l.PO_CLIENTE) LIKE '%CAC%'
LIMIT 10
"""

for r in client.query(q).result():
    print(dict(r))
