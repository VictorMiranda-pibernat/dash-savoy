from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

q = """
WITH despesas_agg AS (
  SELECT 
    processo_id,
    COUNT(id) AS qtd_despesas,
    ROUND(SUM(COALESCE(valor_real, valor_liquido, valor_bruto, 0)), 2) AS total_despesas_brl,
    ROUND(SUM(CASE WHEN LOWER(nome) LIKE '%frete%' AND (LOWER(nome) LIKE '%internac%' OR LOWER(nome) LIKE '%marit%' OR LOWER(nome) LIKE '%aereo%') THEN COALESCE(valor_real, valor_liquido, valor_bruto, 0) ELSE 0 END), 2) AS frete_internacional_brl,
    ROUND(SUM(CASE WHEN LOWER(nome) LIKE '%frete%' AND (LOWER(nome) LIKE '%intern%' OR LOWER(nome) LIKE '%rodov%' OR LOWER(nome) LIKE '%coleta%') AND LOWER(nome) NOT LIKE '%internac%' THEN COALESCE(valor_real, valor_liquido, valor_bruto, 0) ELSE 0 END), 2) AS frete_local_brl,
    ROUND(SUM(CASE WHEN LOWER(nome) LIKE '%estadia%' OR LOWER(nome) LIKE '%demurrage%' OR LOWER(nome) LIKE '%detention%' OR LOWER(nome) LIKE '%freetime%' THEN COALESCE(valor_real, valor_liquido, valor_bruto, 0) ELSE 0 END), 2) AS estadias_detention_brl,
    ROUND(SUM(CASE WHEN LOWER(nome) LIKE '%thc%' OR LOWER(nome) LIKE '%terminal%' OR LOWER(nome) LIKE '%scanner%' OR LOWER(nome) LIKE '%armazen%' OR LOWER(nome) LIKE '%taxa%' OR LOWER(nome) LIKE '%fee%' OR LOWER(nome) LIKE '%isps%' OR LOWER(nome) LIKE '%seal%' THEN COALESCE(valor_real, valor_liquido, valor_bruto, 0) ELSE 0 END), 2) AS taxas_locais_brl,
    ARRAY_AGG(STRUCT(
      id,
      despesa_codigo_interno,
      nome,
      responsabilidade,
      forma_pagamento,
      valor_real,
      valor_liquido,
      situacao_descricao,
      data_cadastro,
      data_vencimento
    ) ORDER BY valor_real DESC) AS itens
  FROM `warehouse-pibernat.fcomex_exportacao.despesas`
  GROUP BY processo_id
)
SELECT 
  l.PROCESSO_NR,
  l.PROCESSO_ID,
  d.qtd_despesas,
  d.total_despesas_brl,
  d.frete_internacional_brl,
  d.frete_local_brl,
  d.taxas_locais_brl,
  d.estadias_detention_brl,
  d.itens
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
JOIN despesas_agg d ON CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
LIMIT 3
"""

for r in client.query(q).result():
    print("Processo:", r.PROCESSO_NR, "ID:", r.PROCESSO_ID, "Total:", r.total_despesas_brl)
    for it in r.itens[:3]:
        print("   Item:", dict(it))
