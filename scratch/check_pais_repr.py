from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

q = """
SELECT DISTINCT PAIS
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO`
WHERE PAIS IS NOT NULL
"""

for r in client.query(q).result():
    print(repr(r.PAIS))
