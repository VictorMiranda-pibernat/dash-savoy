import os
from google.cloud import bigquery
import pandas as pd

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
    ROUND(SUM(CASE WHEN LOWER(nome) LIKE '%frete%' AND LOWER(nome) LIKE '%internac%' THEN COALESCE(valor_real, valor_liquido, valor_bruto, 0) ELSE 0 END), 2) AS frete_internacional_brl,
    ROUND(SUM(CASE WHEN LOWER(nome) LIKE '%frete%' AND (LOWER(nome) LIKE '%intern%' OR LOWER(nome) LIKE '%rodov%' OR LOWER(nome) LIKE '%coleta%') THEN COALESCE(valor_real, valor_liquido, valor_bruto, 0) ELSE 0 END), 2) AS frete_local_brl,
    ROUND(SUM(CASE WHEN LOWER(nome) LIKE '%estadia%' OR LOWER(nome) LIKE '%demurrage%' OR LOWER(nome) LIKE '%detention%' OR LOWER(nome) LIKE '%freetime%' THEN COALESCE(valor_real, valor_liquido, valor_bruto, 0) ELSE 0 END), 2) AS estadias_detention_brl,
    ROUND(SUM(CASE WHEN LOWER(nome) LIKE '%thc%' OR LOWER(nome) LIKE '%terminal%' OR LOWER(nome) LIKE '%scanner%' OR LOWER(nome) LIKE '%armazen%' OR LOWER(nome) LIKE '%taxa%' OR LOWER(nome) LIKE '%fee%' THEN COALESCE(valor_real, valor_liquido, valor_bruto, 0) ELSE 0 END), 2) AS taxas_locais_brl
  FROM `warehouse-pibernat.fcomex_exportacao.despesas`
  GROUP BY processo_id
)
SELECT 
  l.PROCESSO_ID,
  l.PROCESSO_NR,
  l.REFERENCIA_AGENCIAMENTO,
  l.PO_CLIENTE,
  l.REFERENCIA_CLIENTE,
  l.PRODUTO,
  l.RESUMO_MERCADORIA,
  l.SERVICO,
  l.PLANTA_EXPORTADORA,
  l.EXPORTADOR_FANTASIA,
  l.MODAL AS modal_view,
  p.via_transporte AS modal_processos,
  
  -- PAIS RESOLVIDO
  COALESCE(
    NULLIF(d.due_pais_destino, 'None'),
    NULLIF(p.pais_destino_nome, 'None'),
    NULLIF(l.PAIS, 'None')
  ) AS pais_resolvido,
  
  -- CLIENTE / IMPORTADOR RESOLVIDO
  COALESCE(
    NULLIF(d.due_importador_nome, 'None'),
    NULLIF(p.importador_nome, 'None'),
    NULLIF(p.importador_apelido, 'None'),
    NULLIF(l.IMPORTADOR_NOME, 'None'),
    NULLIF(l.CLIENTE, 'None')
  ) AS cliente_resolvido,
  
  -- VALORES E PESOS
  COALESCE(NULLIF(l.VMLE, 0), NULLIF(d.due_total_valor_le, 0), NULLIF(p.total_valor_le, 0), NULLIF(l.VALOR_USD, 0), 0) AS valor_fob_usd,
  COALESCE(NULLIF(l.VALOR_RS, 0), NULLIF(d.due_total_valor_real, 0), NULLIF(p.total_valor_cv, 0), 0) AS valor_fob_brl,
  COALESCE(NULLIF(l.PESO_LIQUIDO, 0), NULLIF(d.due_total_peso_liquido, 0), NULLIF(p.total_peso_liquido, 0), 0) AS peso_liquido_kg,
  
  -- DESPESAS
  COALESCE(dsp.total_despesas_brl, 0) AS total_despesas_brl,
  COALESCE(dsp.frete_internacional_brl, 0) AS frete_internacional_brl,
  COALESCE(dsp.frete_local_brl, 0) AS frete_local_brl,
  COALESCE(dsp.estadias_detention_brl, 0) AS estadias_detention_brl,
  COALESCE(dsp.taxas_locais_brl, 0) AS taxas_locais_brl,
  COALESCE(dsp.qtd_despesas, 0) AS qtd_despesas,
  
  -- MARCOS
  l.REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL,
  l.PREVISAO_CARREGAMENTO,
  l.REALIZACAO_ST0001_ABERTURA_DE_PROCESSO,
  l.DEADLINE_DOCUMENTAL,
  l.DEADLINE_VGM,
  l.PREVISAO_EMBARQUE,
  l.PREVISAO_CHEGADA,
  l.REALIZACAO_EX0010_PARAMETRIZACAO_PROCESSO,
  COALESCE(d.due_numero, l.DUE) AS due_numero,
  COALESCE(d.due_situacao, l.DUE_SITUACAO) AS due_situacao,
  COALESCE(d.due_canal, l.CANAL) AS canal_rfb,
  l.SITUACAO_PROCESSO

FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
LEFT JOIN `warehouse-pibernat.fcomex_exportacao.processos` p 
  ON CAST(p.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
LEFT JOIN dues_agg d 
  ON CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
LEFT JOIN despesas_agg dsp 
  ON CAST(dsp.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
"""

print("Executing joined enrichment query...")
rows = [dict(r) for r in client.query(query, location='southamerica-east1').result()]
print(f"Total rows: {len(rows)}")

df = pd.DataFrame(rows)

# Check DLVs vs Non-DLVs
is_dlv = df.apply(lambda r: (
    'DLV' in str(r['PRODUTO']).upper() or 
    'DLV' in str(r['RESUMO_MERCADORIA']).upper() or 
    'DLV' in str(r['PO_CLIENTE']).upper() or 
    'DLV' in str(r['REFERENCIA_CLIENTE']).upper() or 
    'FICTA' in str(r['modal_view']).upper() or 
    'FICTA' in str(r['SERVICO']).upper()
), axis=1)

print(f"DLV rows: {is_dlv.sum()} | Real Export Shipments: {(~is_dlv).sum()}")

expo_df = df[~is_dlv].copy()

# Check Countries distribution
print("\n--- Real Export Shipments - Country Distribution ---")
print(expo_df['pais_resolvido'].value_counts(dropna=False))

# Check Modals distribution
print("\n--- Real Export Shipments - Modal Distribution ---")
print(expo_df['modal_view'].value_counts(dropna=False))

# Check Clients distribution
print("\n--- Real Export Shipments - Client Distribution (Top 15) ---")
print(expo_df['cliente_resolvido'].value_counts(dropna=False).head(15))

# Check Totals
total_volume_ton = expo_df['peso_liquido_kg'].sum() / 1000
total_fob_usd = expo_df['valor_fob_usd'].sum()
total_fob_brl = expo_df['valor_fob_brl'].sum()
total_despesas_brl = expo_df['total_despesas_brl'].sum()

print("\n--- Real Export Summary Totals ---")
print(f"Total Export Shipments: {len(expo_df)}")
print(f"Total Volume Exportado: {total_volume_ton:,.2f} Toneladas")
print(f"Total FOB Exportado (USD): ${total_fob_usd:,.2f}")
print(f"Total FOB Exportado (BRL): R${total_fob_brl:,.2f}")
print(f"Total Despesas Operacionais: R${total_despesas_brl:,.2f}")
print(f"Média Preço/kg Geral: ${(total_fob_usd / expo_df['peso_liquido_kg'].sum()):.2f} / kg")
