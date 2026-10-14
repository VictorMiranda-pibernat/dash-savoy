from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

q = """
SELECT 
  PROCESSO_NR,
  MODAL,
  PAIS,
  IMPORTADOR_NOME,
  PO_CLIENTE,
  REFERENCIA_CLIENTE,
  REFERENCIA_AGENCIAMENTO
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO`
WHERE UPPER(CONCAT(
  COALESCE(PO_CLIENTE, ''), ' ',
  COALESCE(REFERENCIA_CLIENTE, ''), ' ',
  COALESCE(REFERENCIA_AGENCIAMENTO, '')
)) LIKE '%CAC%'
"""

rows = list(client.query(q).result())
print("Total CAC processes:", len(rows))
for r in rows[:15]:
    print(dict(r))
