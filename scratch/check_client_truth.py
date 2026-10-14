from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

q = """
SELECT 
  l.PROCESSO_NR,
  l.PO_CLIENTE,
  l.CLIENTE as l_cliente,
  l.IMPORTADOR_NOME as l_importador,
  p.importador_nome as p_importador,
  p.importador_apelido as p_importador_apelido,
  p.cliente_razaosocial as p_cliente_razao,
  d.importador_nome as due_importador
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
LEFT JOIN `warehouse-pibernat.fcomex_exportacao.processos` p 
  ON CAST(p.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
LEFT JOIN (
  SELECT processo_id, ARRAY_AGG(importador_nome IGNORE NULLS)[SAFE_OFFSET(0)] as importador_nome
  FROM `warehouse-pibernat.fcomex_exportacao.dues`
  GROUP BY processo_id
) d ON CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
WHERE (l.PROCESSO_ABERTURA >= '2026-05-01' OR l.REALIZACAO_ST0001_ABERTURA_DE_PROCESSO >= '2026-05-01')
LIMIT 30
"""

for r in client.query(q).result():
    print(f"Proc: {r.PROCESSO_NR} | L_Cli: {r.l_cliente[:15]} | L_Imp: {r.l_importador} | P_Imp: {r.p_importador} | DUE_Imp: {r.due_importador} | PO: {r.PO_CLIENTE[:20]}")
