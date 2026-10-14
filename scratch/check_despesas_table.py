from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

q = """
SELECT *
FROM `warehouse-pibernat.fcomex_exportacao.despesas`
WHERE CAST(processo_id AS STRING) = '281375'
"""

for r in client.query(q).result():
    print(dict(r))
