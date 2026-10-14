from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

q = """
SELECT 
  PROCESSO_NR,
  MODAL,
  UNIDADE_OPERACIONAL,
  PAIS,
  IMPORTADOR_NOME,
  DUE
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO`
WHERE (MODAL LIKE '%Mar%' OR MODAL LIKE '%Aer%')
  AND (PROCESSO_NR LIKE 'FZIE%' OR LOWER(UNIDADE_OPERACIONAL) LIKE '%foz%')
"""

rows = list(client.query(q).result())
print("Found FZI processes with Marítima or Aérea:", len(rows))
for r in rows[:10]:
    print(dict(r))
