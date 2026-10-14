from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

print("=== 1. MODAL values in LACTALIS_FCOMEX_EXPO ===")
q_modal = """
SELECT MODAL, COUNT(*) as cnt
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO`
GROUP BY MODAL
"""
for r in client.query(q_modal).result():
    print(f"  MODAL: '{r.MODAL}' -> count: {r.cnt}")

print("\n=== 2. PAIS values in LACTALIS_FCOMEX_EXPO ===")
q_pais = """
SELECT PAIS, COUNT(*) as cnt
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO`
GROUP BY PAIS
ORDER BY cnt DESC
"""
for r in client.query(q_pais).result():
    print(f"  PAIS: '{r.PAIS}' -> count: {r.cnt}")

print("\n=== 3. CLIENTE and IMPORTADOR_NOME values ===")
q_cli = """
SELECT CLIENTE, IMPORTADOR_NOME, COUNT(*) as cnt
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO`
GROUP BY CLIENTE, IMPORTADOR_NOME
ORDER BY cnt DESC
LIMIT 20
"""
for r in client.query(q_cli).result():
    print(f"  CLIENTE: '{r.CLIENTE}' | IMPORTADOR_NOME: '{r.IMPORTADOR_NOME}' -> count: {r.cnt}")

print("\n=== 4. DLV values / SERVICO / PRODUTO / MODAL / PROCESSO_NR ===")
q_dlv = """
SELECT PROCESSO_NR, SERVICO, MODAL, PRODUTO, RESUMO_MERCADORIA, REFERENCIA_CLIENTE, COUNT(*) as cnt
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO`
WHERE LOWER(SERVICO) LIKE '%dlv%' 
   OR LOWER(SERVICO) LIKE '%fict%' 
   OR LOWER(PRODUTO) LIKE '%dlv%' 
   OR LOWER(RESUMO_MERCADORIA) LIKE '%dlv%'
   OR LOWER(REFERENCIA_CLIENTE) LIKE '%dlv%'
   OR LOWER(PROCESSO_NR) LIKE '%dlv%'
GROUP BY 1, 2, 3, 4, 5, 6
LIMIT 20
"""
for r in client.query(q_dlv).result():
    print(f"  NR: {r.PROCESSO_NR} | SERVICO: {r.SERVICO} | MODAL: {r.MODAL} | PROD: {r.PRODUTO} | REF: {r.REFERENCIA_CLIENTE}")
