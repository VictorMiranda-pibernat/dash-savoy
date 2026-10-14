from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

q = """
SELECT 
  PROCESSO_NR,
  MODAL,
  SERVICO,
  PRODUTO,
  RESUMO_MERCADORIA,
  PO_CLIENTE,
  REFERENCIA_CLIENTE,
  REFERENCIA_AGENCIAMENTO
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO`
WHERE LOWER(CONCAT(
  COALESCE(MODAL, ''), ' ',
  COALESCE(SERVICO, ''), ' ',
  COALESCE(PRODUTO, ''), ' ',
  COALESCE(RESUMO_MERCADORIA, ''), ' ',
  COALESCE(PO_CLIENTE, ''), ' ',
  COALESCE(REFERENCIA_CLIENTE, ''), ' ',
  COALESCE(REFERENCIA_AGENCIAMENTO, '')
)) LIKE '%dlv%' 
OR LOWER(MODAL) LIKE '%fict%'
OR LOWER(SERVICO) LIKE '%fict%'
"""

rows = list(client.query(q).result())
print("Total DLV rows found:", len(rows))
for r in rows[:10]:
    print(dict(r))
