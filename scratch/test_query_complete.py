from google.cloud import bigquery
import json

client = bigquery.Client(project='qualidade-poc')

query = """
WITH dues_agg AS (
  SELECT 
    processo_id,
    ARRAY_AGG(d.numero IGNORE NULLS ORDER BY d.data_registro DESC)[SAFE_OFFSET(0)] AS due_numero,
    ARRAY_AGG(d.situacao IGNORE NULLS ORDER BY d.data_registro DESC)[SAFE_OFFSET(0)] AS due_situacao,
    ARRAY_AGG(d.canal IGNORE NULLS ORDER BY d.data_registro DESC)[SAFE_OFFSET(0)] AS due_canal,
    ARRAY_AGG(d.pais_destino_nome IGNORE NULLS ORDER BY d.data_registro DESC)[SAFE_OFFSET(0)] AS due_pais_destino,
    ARRAY_AGG(d.importador_nome IGNORE NULLS ORDER BY d.data_registro DESC)[SAFE_OFFSET(0)] AS due_importador_nome,
    ARRAY_AGG(d.data_registro IGNORE NULLS ORDER BY d.data_registro DESC)[SAFE_OFFSET(0)] AS due_data_registro,
    SUM(COALESCE(d.total_valor_le, 0)) AS due_total_valor_le,
    SUM(COALESCE(d.total_valor_real, 0)) AS due_total_valor_real,
    SUM(COALESCE(d.total_peso_liquido, 0)) AS due_total_peso_liquido
  FROM `warehouse-pibernat.fcomex_exportacao.dues` d
  GROUP BY processo_id
),
despesas_agg AS (
  SELECT 
    processo_id,
    COUNT(id) AS qtd_despesas,
    ROUND(SUM(COALESCE(valor_real, valor_liquido, valor_bruto, 0)), 2) AS total_despesas_brl,
    ROUND(SUM(CASE WHEN LOWER(nome) LIKE '%frete%' AND (LOWER(nome) LIKE '%internac%' OR LOWER(nome) LIKE '%marit%' OR LOWER(nome) LIKE '%aereo%') THEN COALESCE(valor_real, valor_liquido, valor_bruto, 0) ELSE 0 END), 2) AS frete_internacional_brl,
    ROUND(SUM(CASE WHEN LOWER(nome) LIKE '%frete%' AND (LOWER(nome) LIKE '%intern%' OR LOWER(nome) LIKE '%rodov%' OR LOWER(nome) LIKE '%coleta%') AND LOWER(nome) NOT LIKE '%internac%' THEN COALESCE(valor_real, valor_liquido, valor_bruto, 0) ELSE 0 END), 2) AS frete_local_brl,
    ROUND(SUM(CASE WHEN LOWER(nome) LIKE '%estadia%' OR LOWER(nome) LIKE '%demurrage%' OR LOWER(nome) LIKE '%detention%' OR LOWER(nome) LIKE '%freetime%' THEN COALESCE(valor_real, valor_liquido, valor_bruto, 0) ELSE 0 END), 2) AS estadias_detention_brl,
    ROUND(SUM(CASE WHEN LOWER(nome) LIKE '%thc%' OR LOWER(nome) LIKE '%terminal%' OR LOWER(nome) LIKE '%scanner%' OR LOWER(nome) LIKE '%armazen%' OR LOWER(nome) LIKE '%taxa%' OR LOWER(nome) LIKE '%fee%' OR LOWER(nome) LIKE '%isps%' OR LOWER(nome) LIKE '%seal%' THEN COALESCE(valor_real, valor_liquido, valor_bruto, 0) ELSE 0 END), 2) AS taxas_locais_brl
  FROM `warehouse-pibernat.fcomex_exportacao.despesas`
  GROUP BY processo_id
)
SELECT 
  l.*,
  p.pais_destino_nome AS proc_pais_destino_nome,
  p.importador_nome AS proc_importador_nome,
  p.importador_apelido AS proc_importador_apelido,
  p.via_transporte AS proc_via_transporte,
  p.total_valor_le AS proc_total_valor_le,
  p.total_valor_cv AS proc_total_valor_cv,
  p.total_peso_liquido AS proc_total_peso_liquido,
  
  d.due_numero AS due_numero_agg,
  d.due_situacao AS due_situacao_agg,
  d.due_canal AS due_canal_agg,
  d.due_pais_destino AS due_pais_destino_agg,
  d.due_importador_nome AS due_importador_nome_agg,
  d.due_data_registro AS due_data_registro_agg,
  d.due_total_valor_le AS due_total_valor_le_agg,
  d.due_total_valor_real AS due_total_valor_real_agg,
  d.due_total_peso_liquido AS due_total_peso_liquido_agg,
  
  COALESCE(dsp.qtd_despesas, 0) AS qtd_despesas,
  COALESCE(dsp.total_despesas_brl, 0) AS total_despesas_brl,
  COALESCE(dsp.frete_internacional_brl, 0) AS frete_internacional_brl,
  COALESCE(dsp.frete_local_brl, 0) AS frete_local_brl,
  COALESCE(dsp.estadias_detention_brl, 0) AS estadias_detention_brl,
  COALESCE(dsp.taxas_locais_brl, 0) AS taxas_locais_brl

FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
LEFT JOIN `warehouse-pibernat.fcomex_exportacao.processos` p 
  ON CAST(p.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
LEFT JOIN dues_agg d 
  ON CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
LEFT JOIN despesas_agg dsp 
  ON CAST(dsp.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
"""

print("Executing BigQuery test query...")
query_job = client.query(query, location='southamerica-east1')
rows = list(query_job.result())
print(f"Total rows returned: {len(rows)}")
sample = dict(rows[0])
print("Sample columns count:", len(sample))
print("Sample values:")
for k in ['PROCESSO_NR', 'MODAL', 'proc_via_transporte', 'due_pais_destino_agg', 'proc_pais_destino_nome', 'due_importador_nome_agg', 'proc_importador_nome', 'VMLE', 'proc_total_valor_le', 'PESO_LIQUIDO', 'total_despesas_brl', 'frete_internacional_brl']:
    print(f"  {k}: {sample.get(k)}")
