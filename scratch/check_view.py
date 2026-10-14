from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

query = """
SELECT 
  PROCESSO_NR,
  PROCESSO_ID,
  MODAL,
  PAIS,
  CLIENTE,
  IMPORTADOR_NOME,
  DESPESAS,
  RESPONSABILIDADES,
  VALOR,
  VALOR_LIQUIDO,
  DATA_PAGAMENTO,
  SITUACAO
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO`
WHERE PROCESSO_NR LIKE '%17045%'
"""

rows = list(client.query(query).result())
print("Total rows found with 17045:", len(rows))
for r in rows:
    for k, v in dict(r).items():
        print(f"  {k}: {repr(v)}")

query2 = """
SELECT 
  PROCESSO_NR,
  PROCESSO_ID,
  DESPESAS,
  RESPONSABILIDADES,
  VALOR,
  VALOR_LIQUIDO,
  DATA_PAGAMENTO,
  SITUACAO
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO`
WHERE PROCESSO_NR LIKE 'RGDE%' AND (DESPESAS IS NOT NULL OR VALOR IS NOT NULL)
LIMIT 5
"""
print("\nRGDE processes with despesas:")
for r in client.query(query2).result():
    for k, v in dict(r).items():
        print(f"  {k}: {repr(v)}")
    print("---")
