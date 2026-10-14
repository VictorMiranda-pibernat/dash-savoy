from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

query = """
SELECT 
  l.PROCESSO_NR,
  l.PROCESSO_ID,
  l.PO_CLIENTE,
  l.MODAL,
  l.PLANTA_EXPORTADORA,
  COUNT(d.id) as qtd_despesas,
  ROUND(SUM(COALESCE(d.valor_real, d.valor_liquido, 0)), 2) as total_despesas
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
LEFT JOIN `warehouse-pibernat.fcomex_exportacao.despesas` d
  ON CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
GROUP BY 1, 2, 3, 4, 5
ORDER BY total_despesas DESC
LIMIT 15
"""

print("=== Top 15 Processos com Maiores Despesas ===")
for row in client.query(query).result():
    print(f"Processo: {row.PROCESSO_NR} | ID: {row.PROCESSO_ID} | Modal: {row.MODAL} | Qtd Desp: {row.qtd_despesas} | Total: R$ {row.total_despesas:,.2f}")

query_summary = """
WITH proc_desp AS (
  SELECT 
    l.PROCESSO_ID,
    l.PROCESSO_NR,
    l.MODAL,
    COUNT(d.id) as qtd_despesas,
    ROUND(SUM(COALESCE(d.valor_real, d.valor_liquido, 0)), 2) as total_despesas
  FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
  LEFT JOIN `warehouse-pibernat.fcomex_exportacao.despesas` d
    ON CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
  GROUP BY 1, 2, 3
)
SELECT 
  COUNT(*) as total_processos,
  COUNTIF(qtd_despesas > 0) as com_despesas,
  COUNTIF(qtd_despesas = 0) as sem_despesas,
  ROUND(SUM(total_despesas), 2) as soma_total_despesas,
  ROUND(AVG(NULLIF(total_despesas, 0)), 2) as media_despesa_por_processo
FROM proc_desp
"""

print("\n=== Resumo Geral de Despesas no BigQuery ===")
for row in client.query(query_summary).result():
    print(f"Total Processos: {row.total_processos}")
    print(f"Processos com Despesas: {row.com_despesas} ({(row.com_despesas/row.total_processos)*100:.1f}%)")
    print(f"Processos sem Despesas: {row.sem_despesas} ({(row.sem_despesas/row.total_processos)*100:.1f}%)")
    print(f"Soma Total Despesas: R$ {row.soma_total_despesas:,.2f}")
    print(f"Média por Processo: R$ {row.media_despesa_por_processo:,.2f}")

query_by_modal = """
WITH proc_desp AS (
  SELECT 
    l.PROCESSO_ID,
    l.MODAL,
    COUNT(d.id) as qtd_despesas,
    ROUND(SUM(COALESCE(d.valor_real, d.valor_liquido, 0)), 2) as total_despesas
  FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
  LEFT JOIN `warehouse-pibernat.fcomex_exportacao.despesas` d
    ON CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
  GROUP BY 1, 2
)
SELECT 
  MODAL,
  COUNT(*) as total_procs,
  COUNTIF(qtd_despesas > 0) as com_despesas,
  COUNTIF(qtd_despesas = 0) as sem_despesas,
  ROUND(SUM(total_despesas), 2) as total_despesas_brl
FROM proc_desp
GROUP BY MODAL
ORDER BY total_despesas_brl DESC
"""

print("\n=== Despesas por Modal na Tabela LACTALIS_FCOMEX_EXPO ===")
for row in client.query(query_by_modal).result():
    print(f"Modal: {row.MODAL:12s} | Total: {row.total_procs:3d} | Com Desp: {row.com_despesas:3d} | Sem Desp: {row.sem_despesas:3d} | Soma: R$ {row.total_despesas_brl:,.2f}")
