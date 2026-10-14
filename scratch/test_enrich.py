import os
from google.cloud import bigquery
import pandas as pd

client = bigquery.Client(project='qualidade-poc')

query = """
SELECT 
    l.PROCESSO_ID,
    l.PROCESSO_NR,
    l.PO_CLIENTE,
    l.REFERENCIA_CLIENTE,
    l.RESUMO_MERCADORIA,
    l.PRODUTO,
    l.SERVICO,
    l.PAIS as PAIS_LACTALIS_VIEW,
    p.pais_destino_nome as PAIS_PROCESSOS,
    l.IMPORTADOR_NOME as IMP_LACTALIS_VIEW,
    p.importador_nome as IMP_PROCESSOS,
    p.importador_apelido as IMP_APELIDO_PROCESSOS,
    l.MODAL as MODAL_LACTALIS_VIEW,
    p.via_transporte as VIA_TRANSPORTE_PROCESSOS,
    l.VALOR_USD,
    l.VMLE,
    l.VMCV,
    l.VALOR_RS,
    p.total_valor_le as TOTAL_VALOR_LE_PROC,
    p.total_valor_cv as TOTAL_VALOR_CV_PROC,
    l.PESO_LIQUIDO,
    p.total_peso_liquido as TOTAL_PESO_LIQUIDO_PROC,
    (SELECT ROUND(SUM(COALESCE(d.valor_real, d.valor_liquido, d.valor_bruto, 0)), 2) 
     FROM `warehouse-pibernat.fcomex_exportacao.despesas` d 
     WHERE CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)) as DESPESAS_TOTAIS_BRL,
    (SELECT STRING_AGG(DISTINCT d.nome, ' | ') 
     FROM `warehouse-pibernat.fcomex_exportacao.despesas` d 
     WHERE CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)) as TIPOS_DESPESAS
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
LEFT JOIN `warehouse-pibernat.fcomex_exportacao.processos` p ON CAST(p.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
"""

rows = [dict(r) for r in client.query(query, location='southamerica-east1').result()]
print(f"Total rows queried: {len(rows)}")

df = pd.DataFrame(rows)
print("\n--- NON-DLV SAMPLE (first 20 rows) ---")
non_dlvs = [r for r in rows if not ('DLV' in str(r['PRODUTO']).upper() or 'DLV' in str(r['RESUMO_MERCADORIA']).upper() or 'DLV' in str(r['PO_CLIENTE']).upper() or 'FICTA' in str(r['MODAL_LACTALIS_VIEW']).upper())]
print(f"Non-DLV rows: {len(non_dlvs)}")

for r in non_dlvs[:25]:
    proc = r['PROCESSO_NR']
    modal = r['MODAL_LACTALIS_VIEW'] or r['VIA_TRANSPORTE_PROCESSOS']
    pais = r['PAIS_PROCESSOS'] or r['PAIS_LACTALIS_VIEW']
    imp = r['IMP_PROCESSOS'] or r['IMP_APELIDO_PROCESSOS'] or r['IMP_LACTALIS_VIEW']
    vmle = r['VMLE'] or r['TOTAL_VALOR_LE_PROC'] or 0
    desp = r['DESPESAS_TOTAIS_BRL'] or 0
    peso = r['PESO_LIQUIDO'] or r['TOTAL_PESO_LIQUIDO_PROC'] or 0
    preco_kg = (vmle / peso) if peso > 0 else 0
    print(f"{proc} | Modal: {modal} | Pais: {pais} | Cliente: {imp} | VMLE (USD): ${vmle:,.2f} | Peso: {peso:,.0f}kg | Preco/kg: ${preco_kg:.2f} | Despesas: R${desp:,.2f}")
