import { BigQuery } from '@google-cloud/bigquery';
import dotenv from 'dotenv';
dotenv.config();

const bq = new BigQuery({ projectId: 'qualidade-poc' });

function parseViewExpenses(row: any) {
  const rawDesp = String(row.DESPESAS || '').trim();
  const rawVal = String(row.VALOR || '').trim();
  const rawValLiq = String(row.VALOR_LIQUIDO || '').trim();
  const rawResp = String(row.RESPONSABILIDADES || '').trim();
  const rawDataPg = String(row.DATA_PAGAMENTO || '').trim();
  const rawSit = String(row.SITUACAO || '').trim();

  const nomes = rawDesp ? rawDesp.split(',').map(s => s.trim()) : [];
  const valores = rawVal ? rawVal.split(',').map(s => parseFloat(s.trim()) || 0) : [];
  const valoresLiq = rawValLiq ? rawValLiq.split(',').map(s => parseFloat(s.trim()) || 0) : [];
  const resps = rawResp ? rawResp.split(',').map(s => s.trim()) : [];
  const datas = rawDataPg ? rawDataPg.split(',').map(s => s.trim().split(' ')[0]) : [];
  const situacoes = rawSit ? rawSit.split(',').map(s => s.trim()) : [];

  const maxLen = Math.max(nomes.length, valores.length);
  const itens = [];
  let totalBrl = 0;
  let totalPagoBrl = 0;
  let freteIntBrl = 0;
  let freteLocBrl = 0;
  let taxasBrl = 0;
  let estadiasBrl = 0;

  for (let i = 0; i < maxLen; i++) {
    const nome = nomes[i] || `Despesa ${i + 1}`;
    const val = valores[i] !== undefined ? valores[i] : (valoresLiq[i] || 0);
    const valLiq = valoresLiq[i] !== undefined ? valoresLiq[i] : val;
    const resp = resps[i] || resps[0] || 'Comissária';
    const dataPg = datas[i] || datas[0] || '';
    const sit = situacoes[i] || situacoes[0] || 'Pago';

    totalBrl += val;
    if (sit.toLowerCase().includes('pago')) {
      totalPagoBrl += valLiq;
    }

    const nomeL = nome.toLowerCase();
    if (nomeL.includes('frete') && (nomeL.includes('internac') || nomeL.includes('marit') || nomeL.includes('aereo'))) {
      freteIntBrl += val;
    } else if (nomeL.includes('frete') && (nomeL.includes('local') || nomeL.includes('rodov') || nomeL.includes('coleta'))) {
      freteLocBrl += val;
    } else if (nomeL.includes('estadia') || nomeL.includes('demurrage') || nomeL.includes('detention') || nomeL.includes('freetime')) {
      estadiasBrl += val;
    } else {
      taxasBrl += val;
    }

    itens.push({
      id: `${row.PROCESSO_ID || 'PROC'}-${i + 1}`,
      codigo: `DE${(i + 1).toString().padStart(4, '0')}`,
      despesa: nome,
      responsabilidade: resp,
      valorRs: val,
      valorLiquido: valLiq,
      dataPagamento: dataPg,
      situacao: sit
    });
  }

  // Se houver frete na coluna FRETE / FRETE_VALOR_TOTAL da view
  const freteBq = parseFloat(row.FRETE_VALOR_TOTAL || row.FRETE || 0);
  if (freteBq > 0 && freteIntBrl === 0) {
    freteIntBrl = freteBq;
    totalBrl += freteBq;
  }

  return {
    totalBrl: Number(totalBrl.toFixed(2)),
    totalPagoBrl: Number(totalPagoBrl.toFixed(2)),
    freteIntBrl: Number(freteIntBrl.toFixed(2)),
    freteLocBrl: Number(freteLocBrl.toFixed(2)),
    taxasBrl: Number(taxasBrl.toFixed(2)),
    estadiasBrl: Number(estadiasBrl.toFixed(2)),
    itens
  };
}

async function test() {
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
      FRETE
    FROM \`warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO\`
    WHERE (PROCESSO_ABERTURA >= '2026-05-01' OR REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL >= '2026-05-01')
      AND (DESPESAS IS NOT NULL OR VALOR IS NOT NULL)
    LIMIT 10
  `;
  const [rows] = await bq.query({ query, location: 'southamerica-east1' });
  console.log(`Testando parser em ${rows.length} linhas:`);
  rows.forEach(r => {
    const res = parseViewExpenses(r);
    console.log(`Processo: ${r.PROCESSO_NR}`);
    console.log(`  Total: R$ ${res.totalBrl} | Pago: R$ ${res.totalPagoBrl} | FreteInt: R$ ${res.freteIntBrl} | Taxas: R$ ${res.taxasBrl} | Estadias: R$ ${res.estadiasBrl}`);
    console.log(`  Itens (${res.itens.length}):`, res.itens.map(it => `${it.despesa}: R$ ${it.valorRs}`));
  });
}

test();
