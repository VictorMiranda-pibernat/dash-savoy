from google.cloud import bigquery
import pandas as pd

client = bigquery.Client(project='qualidade-poc')

q = """
SELECT 
    l.PROCESSO_NR,
    l.PROCESSO_ID,
    l.PROCESSO_ABERTURA,
    l.REALIZACAO_ST0001_ABERTURA_DE_PROCESSO,
    l.REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL,
    l.DATA_PRODUCAO,
    l.PREVISAO_CARREGAMENTO,
    l.PREVISAO_EMBARQUE,
    l.ETD,
    l.PREVISAO_CHEGADA,
    l.ETA,
    p.data_abertura
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
LEFT JOIN `warehouse-pibernat.fcomex_exportacao.processos` p ON CAST(p.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
"""
rows = [dict(r) for r in client.query(q, location='southamerica-east1').result()]
print(f"Total registros na view: {len(rows)}")

df = pd.DataFrame(rows)
print(df.head(10).to_string())

# Análise de ano/mês
df['dt_data_abertura'] = pd.to_datetime(df['data_abertura'], errors='coerce')
print("\nDistribuição por Ano-Mês de p.data_abertura:")
print(df['dt_data_abertura'].dt.to_period('M').value_counts().sort_index())

df['dt_proc_abertura'] = pd.to_datetime(df['PROCESSO_ABERTURA'], errors='coerce')
print("\nDistribuição por Ano-Mês de l.PROCESSO_ABERTURA:")
print(df['dt_proc_abertura'].dt.to_period('M').value_counts().sort_index())

df['dt_st0001'] = pd.to_datetime(df['REALIZACAO_ST0001_ABERTURA_DE_PROCESSO'], errors='coerce')
print("\nDistribuição por Ano-Mês de l.REALIZACAO_ST0001_ABERTURA_DE_PROCESSO:")
print(df['dt_st0001'].dt.to_period('M').value_counts().sort_index())

df['dt_nf'] = pd.to_datetime(df['REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL'], errors='coerce')
print("\nDistribuição por Ano-Mês de l.REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL:")
print(df['dt_nf'].dt.to_period('M').value_counts().sort_index())

# Extração de ano do PROCESSO_NR (ex: RGDE25... vs RGDE26...)
df['prefix_ano'] = df['PROCESSO_NR'].str.extract(r'([A-Z]+(\d{2}))')[1]
print("\nDistribuição pelo ano extraído do número do processo (PROCESSO_NR):")
print(df['prefix_ano'].value_counts())

# Processos com data >= 2026-05-01
df['data_inicio_efetiva'] = df['dt_data_abertura'].fillna(df['dt_proc_abertura']).fillna(df['dt_st0001']).fillna(df['dt_nf'])
print("\nDistribuição do início efetivo:")
print(df['data_inicio_efetiva'].dt.to_period('M').value_counts().sort_index())

maio_2026_ou_mais = df[df['data_inicio_efetiva'] >= '2026-05-01']
print(f"\nTotal com início efetivo >= 2026-05-01: {len(maio_2026_ou_mais)}")

print("\nAmostra de processos anteriores a Maio/2026:")
anteriores = df[df['data_inicio_efetiva'] < '2026-05-01']
for r in anteriores.head(10).itertuples():
    print(f"Proc: {r.PROCESSO_NR} | p.data_abertura: {r.data_abertura} | l.PROCESSO_ABERTURA: {r.PROCESSO_ABERTURA} | l.ST0001: {r.REALIZACAO_ST0001_ABERTURA_DE_PROCESSO}")

print("\nAmostra de processos a partir de Maio/2026:")
for r in maio_2026_ou_mais.head(10).itertuples():
    print(f"Proc: {r.PROCESSO_NR} | p.data_abertura: {r.data_abertura} | l.PROCESSO_ABERTURA: {r.PROCESSO_ABERTURA} | l.ST0001: {r.REALIZACAO_ST0001_ABERTURA_DE_PROCESSO}")
