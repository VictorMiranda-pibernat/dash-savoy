import { BigQuery } from '@google-cloud/bigquery';
import dotenv from 'dotenv';
dotenv.config();

const bq = new BigQuery({ projectId: 'qualidade-poc' });

async function run() {
  const query = `
    SELECT 
      l.PROCESSO_ID,
      l.PROCESSO_NR,
      l.VALOR,
      l.VALOR_LIQUIDO,
      l.DESPESAS,
      dsp.qtd_despesas,
      dsp.total_despesas_brl,
      dsp.despesas_itens
    FROM \`warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO\` l
    LEFT JOIN (
      SELECT 
        processo_id,
        COUNT(id) AS qtd_despesas,
        ROUND(SUM(COALESCE(valor_real, valor_liquido, valor_bruto, 0)), 2) AS total_despesas_brl,
        ARRAY_AGG(STRUCT(
          id,
          nome AS despesa,
          COALESCE(valor_real, valor_bruto, 0) AS valor_rs,
          COALESCE(valor_liquido, valor_real, valor_bruto, 0) AS valor_liquido,
          situacao_descricao AS situacao
        )) AS despesas_itens
      FROM \`warehouse-pibernat.fcomex_exportacao.despesas\`
      GROUP BY processo_id
    ) dsp ON CAST(dsp.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
    WHERE l.PROCESSO_ABERTURA >= '2026-05-01' OR l.REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL >= '2026-05-01'
    LIMIT 20
  `;
  const [rows] = await bq.query({ query, location: 'southamerica-east1' });
  console.log('Sample rows:');
  rows.forEach(r => {
    console.log(`Processo: ${r.PROCESSO_NR} (ID: ${r.PROCESSO_ID})`);
    console.log(`  View DESPESAS: "${r.DESPESAS}", VALOR: "${r.VALOR}", VALOR_LIQUIDO: "${r.VALOR_LIQUIDO}"`);
    console.log(`  Join dsp total_despesas_brl: ${r.total_despesas_brl}, qtd: ${r.qtd_despesas}`);
    if (r.despesas_itens) {
      console.log(`  Itens:`, r.despesas_itens);
    }
  });
}
run();
