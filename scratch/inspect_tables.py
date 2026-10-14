from google.cloud import bigquery
import pandas as pd

client = bigquery.Client(project='qualidade-poc')

for table_name in ['dues', 'notas', 'documentos', 'navios', 'servicos', 'lpcos']:
    try:
        t = client.get_table(f'warehouse-pibernat.fcomex_exportacao.{table_name}')
        cols = [f.name for f in t.schema]
        print(f"=== Table: {table_name} ({len(cols)} cols) ===")
        print(cols)
    except Exception as e:
        print(f"Error on {table_name}: {e}")
