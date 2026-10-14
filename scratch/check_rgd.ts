import { BigQuery } from '@google-cloud/bigquery';
import dotenv from 'dotenv';
dotenv.config();

const bq = new BigQuery({ projectId: 'qualidade-poc' });

async function checkRgd() {
  const query = `
    SELECT 
      PROCESSO_NR,
      PROCESSO_ID,
      DESPESAS,
      RESPONSABILIDADES,
      VALOR,
      VALOR_LIQUIDO,
      DATA_PAGAMENTO,
      SITUACAO,
      FRETE_VALOR_TOTAL,
      FRETE,
      TIPO_FRETE
    FROM \`warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO\`
    WHERE PROCESSO_NR LIKE 'RGD%'
    LIMIT 10
  `;
  const [rows] = await bq.query({ query, location: 'southamerica-east1' });
  console.log('Sample RGD rows:', JSON.stringify(rows, null, 2));
}

checkRgd();
