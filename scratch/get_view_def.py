from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

table = client.get_table('warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO')
print("Table type:", table.table_type)

q = """
SELECT ddl
FROM `warehouse-pibernat.Clientes_expo.INFORMATION_SCHEMA.TABLES`
WHERE table_name = 'LACTALIS_FCOMEX_EXPO'
"""
for r in client.query(q).result():
    print("DDL:")
    print(r.ddl)
