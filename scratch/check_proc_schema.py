from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

table = client.get_table('warehouse-pibernat.fcomex_exportacao.processos')
print("Fields in fcomex_exportacao.processos:")
for f in table.schema:
    if any(k in f.name.lower() for k in ['modal', 'via', 'transp', 'pais', 'importador', 'cliente']):
        print(f"  {f.name}: {f.field_type}")
