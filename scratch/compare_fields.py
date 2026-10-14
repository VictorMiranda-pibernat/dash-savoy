from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

q = """
SELECT 
  l.PROCESSO_NR,
  l.MODAL as l_modal,
  p.via_transporte as p_via_transporte,
  l.UNIDADE_OPERACIONAL,
  l.PAIS as l_pais,
  p.pais_destino_nome as p_pais,
  d.pais_destino_nome as due_pais,
  l.CLIENTE as l_cliente,
  l.IMPORTADOR_NOME as l_importador,
  p.importador_nome as p_importador,
  p.importador_apelido as p_importador_apelido
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
LEFT JOIN `warehouse-pibernat.fcomex_exportacao.processos` p 
  ON CAST(p.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
LEFT JOIN (
  SELECT processo_id, ARRAY_AGG(pais_destino_nome IGNORE NULLS)[SAFE_OFFSET(0)] as pais_destino_nome
  FROM `warehouse-pibernat.fcomex_exportacao.dues`
  GROUP BY processo_id
) d ON CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
WHERE l.PROCESSO_ABERTURA >= '2026-05-01' OR l.REALIZACAO_ST0001_ABERTURA_DE_PROCESSO >= '2026-05-01'
LIMIT 20
"""

for r in client.query(q).result():
    print(f"Proc: {r.PROCESSO_NR} | L_Modal: {r.l_modal} | P_Via: {r.p_via_transporte} | L_Pais: {r.l_pais} | P_Pais: {r.p_pais} | DUE_Pais: {r.due_pais} | L_Imp: {r.l_importador} | P_Imp: {r.p_importador}")
