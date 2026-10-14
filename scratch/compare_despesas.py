from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

q = """
SELECT 
  l.PROCESSO_NR,
  l.PROCESSO_ID,
  l.DESPESAS as l_despesas,
  l.VALOR as l_valor,
  l.VALOR_LIQUIDO as l_valor_liq,
  d.qtd_despesas as d_qtd,
  d.total_despesas as d_total
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
LEFT JOIN (
  SELECT processo_id, COUNT(*) as qtd_despesas, ROUND(SUM(COALESCE(valor_real, valor_liquido, 0)), 2) as total_despesas
  FROM `warehouse-pibernat.fcomex_exportacao.despesas`
  GROUP BY processo_id
) d ON CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
WHERE (l.VALOR IS NOT NULL OR d.total_despesas IS NOT NULL)
  AND (l.PROCESSO_ABERTURA >= '2026-05-01' OR l.REALIZACAO_ST0001_ABERTURA_DE_PROCESSO >= '2026-05-01' OR l.ETD >= '2026-05-01')
LIMIT 15
"""

for r in client.query(q).result():
    print(f"Proc: {r.PROCESSO_NR} | ID: {r.PROCESSO_ID} | D_Qtd: {r.d_qtd} | D_Total: {r.d_total} | L_Val: {r.l_valor}")
