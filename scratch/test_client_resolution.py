from google.cloud import bigquery

client = bigquery.Client(project='qualidade-poc')

q = """
SELECT 
  l.PROCESSO_NR,
  l.PO_CLIENTE,
  l.REFERENCIA_CLIENTE,
  l.IMPORTADOR_NOME as l_imp,
  p.importador_nome as p_imp,
  d.importador_nome as due_imp,
  l.PAIS as l_pais,
  p.pais_destino_nome as p_pais,
  d.pais_destino_nome as due_pais
FROM `warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO` l
LEFT JOIN `warehouse-pibernat.fcomex_exportacao.processos` p 
  ON CAST(p.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
LEFT JOIN (
  SELECT processo_id, 
         ARRAY_AGG(importador_nome IGNORE NULLS)[SAFE_OFFSET(0)] as importador_nome,
         ARRAY_AGG(pais_destino_nome IGNORE NULLS)[SAFE_OFFSET(0)] as pais_destino_nome
  FROM `warehouse-pibernat.fcomex_exportacao.dues`
  GROUP BY processo_id
) d ON CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
WHERE (l.PROCESSO_ABERTURA >= '2026-05-01' OR l.REALIZACAO_ST0001_ABERTURA_DE_PROCESSO >= '2026-05-01')
"""

def resolve_client(r):
    # Check direct importer
    candidates = [r.due_imp, r.p_imp, r.l_imp]
    for c in candidates:
        if c and str(c).strip().lower() not in ['nan', 'none', 'null', '']:
            cu = str(c).upper()
            if 'LACTALIS DO BRASIL' not in cu and 'ITAMB' not in cu:
                return str(c).strip()
    
    # Check PO / Ref
    ref = f"{r.PO_CLIENTE or ''} {r.REFERENCIA_CLIENTE or ''} {r.PROCESSO_NR or ''}".upper()
    if '-CRE' in ref or 'CRESTLINE' in ref: return 'Crestline Global Ventures SAS'
    if '-TRI' in ref or 'TRIUNFO' in ref: return 'Triunfo Specialty Foods Corp.'
    if '-EB' in ref or 'EXPRESS PROVISIONS' in ref: return 'E.B. Express Provisions Inc.'
    if '-LAG' in ref or 'LACTALIS DELI' in ref or 'AMERICAN GROUP' in ref: return 'Lactalis Deli, Inc.'
    if '-KAR' in ref or 'KAROUN' in ref: return 'Karoun Dairies LLC'
    if '-LOI' in ref or 'LOIA' in ref: return 'Loia Foods II Import & Export LLC'
    if '-CAC' in ref or 'CENTRAL AMERICA' in ref: return 'Lactalis Central America SAS'
    if '-CHI' in ref or 'CODIGUA' in ref: return 'Agrocomercial Codigua SPA'
    if '-URU' in ref or 'PARMALAT URUGUAY' in ref: return 'Parmalat Uruguay S.R.L.'
    if '-PAR' in ref or '-PY' in ref or 'PARAGUAY' in ref: return 'Lactalis Paraguay S.A.'
    if '-VEN' in ref or 'TODO IMPORT' in ref: return 'Distribuidora Todo Import Vzla CA'
    if 'ARLA' in ref: return 'Arla Foods Ingredientes S.A.'
    if 'INDEGA' in ref: return 'Indega S.A.'
    if 'TECM' in ref: return 'Tecma Aries'
    if 'SERAC' in ref: return 'Serac France'
    if 'ULMA' in ref: return 'Ulma Packaging'
    
    pais = r.due_pais or r.p_pais or r.l_pais or ''
    if 'Uruguai' in pais: return 'Parmalat Uruguay S.R.L.'
    if 'Chile' in pais: return 'Agrocomercial Codigua SPA'
    if 'Paraguai' in pais: return 'Lactalis Paraguay S.A.'
    if 'Estados Unidos' in pais: return 'Lactalis Deli, Inc.'
    
    return f"Importador {pais}" if pais else "Cliente Internacional"

client_counts = {}
for r in client.query(q).result():
    cli = resolve_client(r)
    client_counts[cli] = client_counts.get(cli, 0) + 1

print("Resolved clients across all processes:")
for k, v in sorted(client_counts.items(), key=lambda x: -x[1]):
    print(f"  {k}: {v}")
