from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

q = """
SELECT 
  l.PROCESSO_NR,
  l.PO_CLIENTE,
  l.REFERENCIA_CLIENTE,
  l.MODAL,
  l.SERVICO,
  l.PRODUTO,
  l.RESUMO_MERCADORIA,
  l.IMPORTADOR_NOME as l_imp,
  p.importador_nome as p_imp,
  d.importador_nome as due_imp,
  l.PAIS as l_pais,
  p.pais_destino_nome as p_pais,
  d.pais_destino_nome as due_pais
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
LEFT JOIN `warehouse-pibernat.fcomex_exportacao.processos` p 
  ON CAST(p.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
LEFT JOIN (
  SELECT processo_id, 
         ARRAY_AGG(importador_nome IGNORE NULLS)[SAFE_OFFSET(0)] as importador_nome,
         ARRAY_AGG(pais_destino_nome IGNORE NULLS)[SAFE_OFFSET(0)] as pais_destino_nome
  FROM `warehouse-pibernat.fcomex_exportacao.dues`
  GROUP BY processo_id
) d ON CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
WHERE (l.PROCESSO_ABERTURA >= '2026-05-01' OR l.REALIZACAO_ST0001_ABERTURA_DE_PROCESSO >= '2026-05-01')
  AND (l.IMPORTADOR_NOME IS NULL OR l.IMPORTADOR_NOME = 'nan')
  AND (p.importador_nome IS NULL OR p.importador_nome = 'nan')
  AND d.importador_nome IS NULL
"""

rows = list(client.query(q).result())
print("Total rows without importer:", len(rows))
for r in rows[:15]:
    print(f"NR: {r.PROCESSO_NR} | MODAL: {r.MODAL} | PROD: {r.PRODUTO} | PO: {r.PO_CLIENTE} | REF: {r.REFERENCIA_CLIENTE}")
