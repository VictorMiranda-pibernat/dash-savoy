import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from google.cloud import bigquery

client = bigquery.Client(project="qualidade-poc")

print("=" * 90)
print("AUDITORIA E RELATORIO DE DATA QUALITY - BASE LACTALIS FCOMEX EXPORTACAO")
print("=" * 90)

# 1. Esquema da Tabela
table_ref = client.get_table("warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO")
cols = [f.name for f in table_ref.schema]
print(f"\n[1] ESQUEMA DA TABELA: {len(cols)} colunas disponiveis no BigQuery")

# 2. Análise de Completude e Estatísticas Globais
query = """
WITH base AS (
  SELECT 
    PROCESSO_ID,
    PROCESSO_NR,
    PO_CLIENTE,
    UNIDADE_OPERACIONAL,
    MODAL,
    PLANTA_EXPORTADORA,
    EXPORTADOR_CNPJ,
    PAIS,
    IMPORTADOR_NOME,
    PRODUTO,
    PESO_LIQUIDO,
    VALOR_USD,
    VALOR_RS,
    REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL as DATA_EMISSAO_NF,
    PREVISAO_CARREGAMENTO,
    PREVISAO_EMBARQUE,
    PREVISAO_CHEGADA,
    DESEMBARACO_DATA,
    DUE_DATA_REGISTRO,
    DATA_SOLICITACAO,
    DEADLINE_DOCUMENTAL,
    DUE,
    DUE_SITUACAO,
    CANAL,
    NOTAS_EXPORTACAO_CHAVE_CONCAT,
    CASE 
      WHEN MODAL = 'Entrada/Saida Ficta' 
        OR UPPER(PO_CLIENTE) LIKE '%DLV%' 
        OR UPPER(PRODUTO) LIKE '%DLV%' 
        OR UPPER(PRODUTO) LIKE '%EMISSÃO DLV%'
      THEN TRUE 
      ELSE FALSE 
    END AS is_dlv
  FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO`
),
due_info AS (
  SELECT 
    processo_id,
    MAX(pais_destino_nome) as due_pais,
    MAX(importador_nome) as due_importador
  FROM `warehouse-pibernat.fcomex_exportacao.dues`
  GROUP BY processo_id
),
proc_info AS (
  SELECT 
    processo_id,
    MAX(pais_destino_nome) as proc_pais,
    MAX(importador_nome) as proc_importador
  FROM `warehouse-pibernat.fcomex_exportacao.processos`
  GROUP BY processo_id
),
despesas_info AS (
  SELECT 
    processo_id,
    COUNT(*) as qtd_despesas,
    SUM(COALESCE(valor_real, valor_liquido, despesa_valor, 0)) as total_despesas_brl,
    SUM(CASE 
          WHEN UPPER(despesa_nome) LIKE '%FRETE INTERNACIONAL%' OR UPPER(despesa_nome) LIKE '%OCEAN FREIGHT%' OR UPPER(despesa_nome) LIKE '%AIR FREIGHT%'
          THEN COALESCE(valor_real, valor_liquido, despesa_valor, 0)
          ELSE 0 
        END) as frete_internacional_brl,
    SUM(CASE 
          WHEN UPPER(despesa_nome) LIKE '%FRETE NACIONAL%' OR UPPER(despesa_nome) LIKE '%RODOVIARIO%' OR UPPER(despesa_nome) LIKE '%LOCAL%' OR UPPER(despesa_nome) LIKE '%TRANSPORTE%'
          THEN COALESCE(valor_real, valor_liquido, despesa_valor, 0)
          ELSE 0 
        END) as frete_local_brl,
    SUM(CASE 
          WHEN UPPER(despesa_nome) LIKE '%DEMURRAGE%' OR UPPER(despesa_nome) LIKE '%DETENTION%' OR UPPER(despesa_nome) LIKE '%ESTADIA%' OR UPPER(despesa_nome) LIKE '%FREETIME%'
          THEN COALESCE(valor_real, valor_liquido, despesa_valor, 0)
          ELSE 0 
        END) as estadias_brl
  FROM `warehouse-pibernat.fcomex_exportacao.despesas`
  GROUP BY processo_id
)
SELECT 
  b.is_dlv,
  COUNT(*) as qtd_processos,
  ROUND(SUM(b.PESO_LIQUIDO) / 1000.0, 2) as volume_ton,
  ROUND(SUM(b.VALOR_USD), 2) as fob_total_usd,
  ROUND(SUM(b.VALOR_USD * 5.366), 2) as fob_total_brl,
  ROUND(SUM(d.total_despesas_brl), 2) as despesas_total_brl,
  ROUND(SUM(d.frete_internacional_brl), 2) as frete_int_brl,
  ROUND(SUM(d.frete_local_brl), 2) as frete_loc_brl,
  ROUND(SUM(d.estadias_brl), 2) as estadias_brl,
  ROUND(SAFE_DIVIDE(SUM(b.VALOR_USD), SUM(b.PESO_LIQUIDO)), 2) as preco_medio_kg_usd
FROM base b
LEFT JOIN due_info due ON due.processo_id = b.PROCESSO_ID
LEFT JOIN proc_info p ON p.processo_id = b.PROCESSO_ID
LEFT JOIN despesas_info d ON d.processo_id = b.PROCESSO_ID
GROUP BY b.is_dlv
"""
rows = list(client.query(query).result())
print("\n[2] SEPARACAO DE EMBARQUES FISICOS REAIS VS DLVS FICTA:")
for r in rows:
    print(dict(r.items()))

# 3. Métricas de Qualidade de Dados (Completude e Validade por Campo)
query_fields = """
WITH base AS (
  SELECT 
    PROCESSO_ID,
    PROCESSO_NR,
    PO_CLIENTE,
    UNIDADE_OPERACIONAL,
    MODAL,
    PLANTA_EXPORTADORA,
    EXPORTADOR_CNPJ,
    PAIS,
    IMPORTADOR_NOME,
    PRODUTO,
    PESO_LIQUIDO,
    VALOR_USD,
    VALOR_RS,
    REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL as DATA_EMISSAO_NF,
    PREVISAO_CARREGAMENTO,
    PREVISAO_EMBARQUE,
    PREVISAO_CHEGADA,
    DESEMBARACO_DATA,
    DUE_DATA_REGISTRO,
    DATA_SOLICITACAO,
    DEADLINE_DOCUMENTAL,
    DUE,
    DUE_SITUACAO,
    CANAL,
    NOTAS_EXPORTACAO_CHAVE_CONCAT,
    CASE 
      WHEN MODAL = 'Entrada/Saida Ficta' 
        OR UPPER(PO_CLIENTE) LIKE '%DLV%' 
        OR UPPER(PRODUTO) LIKE '%DLV%' 
        OR UPPER(PRODUTO) LIKE '%EMISSÃO DLV%'
      THEN TRUE 
      ELSE FALSE 
    END AS is_dlv
  FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO`
),
due_info AS (
  SELECT processo_id, MAX(pais_destino_nome) as due_pais, MAX(importador_nome) as due_importador
  FROM `warehouse-pibernat.fcomex_exportacao.dues`
  GROUP BY processo_id
),
proc_info AS (
  SELECT processo_id, MAX(pais_destino_nome) as proc_pais, MAX(importador_nome) as proc_importador
  FROM `warehouse-pibernat.fcomex_exportacao.processos`
  GROUP BY processo_id
),
despesas_info AS (
  SELECT processo_id, COUNT(*) as qtd_despesas, SUM(COALESCE(valor_real, valor_liquido, despesa_valor, 0)) as total_despesas
  FROM `warehouse-pibernat.fcomex_exportacao.despesas`
  GROUP BY processo_id
)
SELECT 
  COUNT(*) as total_embarques_reais,
  COUNTIF(b.PROCESSO_NR IS NOT NULL) as preenchido_processo_numero,
  COUNTIF(b.PO_CLIENTE IS NOT NULL AND b.PO_CLIENTE != 'nan') as preenchido_po_cliente,
  COUNTIF(b.PLANTA_EXPORTADORA IS NOT NULL AND b.PLANTA_EXPORTADORA != 'nan') as preenchido_planta,
  COUNTIF(b.MODAL IS NOT NULL AND b.MODAL != 'nan') as preenchido_modal,
  COUNTIF(COALESCE(b.PAIS, due.due_pais, p.proc_pais) IS NOT NULL) as preenchido_pais_destino_enriquecido,
  COUNTIF(COALESCE(b.IMPORTADOR_NOME, due.due_importador, p.proc_importador) IS NOT NULL) as preenchido_importador_enriquecido,
  COUNTIF(b.PRODUTO IS NOT NULL AND b.PRODUTO != 'nan') as preenchido_produto,
  COUNTIF(b.PESO_LIQUIDO > 0) as preenchido_peso_positivo,
  COUNTIF(b.VALOR_USD > 0) as preenchido_valor_fob_positivo,
  COUNTIF(b.DATA_EMISSAO_NF IS NOT NULL) as preenchido_data_emissao_nf,
  COUNTIF(b.PREVISAO_CARREGAMENTO IS NOT NULL) as preenchido_data_carregamento,
  COUNTIF(b.DESEMBARACO_DATA IS NOT NULL) as preenchido_data_desembaraco,
  COUNTIF(b.PREVISAO_EMBARQUE IS NOT NULL) as preenchido_data_etd,
  COUNTIF(b.PREVISAO_CHEGADA IS NOT NULL) as preenchido_data_eta,
  COUNTIF(b.DATA_SOLICITACAO IS NOT NULL) as preenchido_solicitacao_otd,
  COUNTIF(b.DUE IS NOT NULL AND b.DUE != 'nan') as preenchido_numero_due,
  COUNTIF(b.NOTAS_EXPORTACAO_CHAVE_CONCAT IS NOT NULL AND b.NOTAS_EXPORTACAO_CHAVE_CONCAT != 'nan') as preenchido_chave_nfe,
  COUNTIF(d.qtd_despesas > 0) as processos_com_despesas_vinculadas
FROM base b
LEFT JOIN due_info due ON due.processo_id = b.PROCESSO_ID
LEFT JOIN proc_info p ON p.processo_id = b.PROCESSO_ID
LEFT JOIN despesas_info d ON d.processo_id = b.PROCESSO_ID
WHERE b.is_dlv = FALSE
"""
r_field = list(client.query(query_fields).result())[0]
print("\n[3] COMPLETUDE DOS CAMPOS NOS 479 EMBARQUES REAIS (100% AUDITADO):")
tot = r_field['total_embarques_reais']
for k, v in r_field.items():
    pct = (v / tot) * 100 if tot > 0 else 0
    print(f"  * {k:40s}: {v:4d} / {tot:4d} ({pct:5.1f}%)")

# 4. Distribuição por Modal
query_modais = """
SELECT 
  MODAL,
  COUNT(*) as total_processos,
  COUNTIF(MODAL != 'Entrada/Saida Ficta' AND UPPER(PO_CLIENTE) NOT LIKE '%DLV%' AND UPPER(PRODUTO) NOT LIKE '%DLV%') as embarques_reais,
  COUNTIF(MODAL = 'Entrada/Saida Ficta' OR UPPER(PO_CLIENTE) LIKE '%DLV%' OR UPPER(PRODUTO) LIKE '%DLV%') as dlvs
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO`
GROUP BY MODAL
ORDER BY total_processos DESC
"""
rows_m = list(client.query(query_modais).result())
print("\n[4] DISTRIBUICAO EXATA POR MODAL:")
for r in rows_m:
    print(dict(r.items()))
