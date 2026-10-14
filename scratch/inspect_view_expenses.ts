import { BigQuery } from '@google-cloud/bigquery';
import dotenv from 'dotenv';
dotenv.config();

const bq = new BigQuery({ projectId: 'qualidade-poc' });

async function run() {
  console.log("=== 1. VERIFICANDO CAMPOS DE DESPESAS DA VIEW LACTALIS ===");
  const q1 = `
    SELECT 
      PROCESSO_NR,
      DESPESAS,
      RESPONSABILIDADES,
      VALOR,
      VALOR_LIQUIDO,
      DATA_PAGAMENTO,
      SITUACAO
    FROM \`warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO\`
    WHERE DESPESAS IS NOT NULL OR VALOR IS NOT NULL
    LIMIT 15
  `;
  try {
    const [rows1] = await bq.query({ query: q1, location: 'southamerica-east1' });
    console.log(`Encontrados ${rows1.length} registros com despesas na view principal:`);
    console.log(JSON.stringify(rows1, null, 2));
  } catch (e: any) {
    console.error("Erro na consulta 1:", e.message);
  }

  console.log("\n=== 2. VERIFICANDO TODAS AS COLUNAS DA VIEW COM 'VALOR' OU 'DESPESA' ===");
  const q2 = `
    SELECT column_name, data_type 
    FROM \`warehouse-pibernat.Clientes_expo.INFORMATION_SCHEMA.COLUMNS\`
    WHERE table_name = 'LACTALIS_FCOMEX_EXPO'
    ORDER BY ordinal_position
  `;
  try {
    const [cols] = await bq.query({ query: q2, location: 'southamerica-east1' });
    console.log("Colunas encontradas:");
    cols.forEach((c: any) => {
      const name = c.column_name.toUpperCase();
      if (name.includes("VALOR") || name.includes("DESP") || name.includes("FRETE") || name.includes("TAXA") || name.includes("ESTADIA") || name.includes("PAG")) {
        console.log(`  - ${c.column_name} (${c.data_type})`);
      }
    });
  } catch (e: any) {
    console.error("Erro na consulta 2:", e.message);
  }
}

run();
