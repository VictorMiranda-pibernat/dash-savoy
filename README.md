# Savoy — Painel de Controle Operacional & Farol de Importação
### Pibernat Logística & Savoy Indústria de Cosméticos S.A.

Dashboard executivo e operacional de alta performance para monitoramento em tempo real de processos de importação, semáforo operacional (Farol), contêineres, faturas, produtos e governança de dados integrados diretamente ao **Google BigQuery**.

---

## 🔗 Conexões Oficiais no Google BigQuery (`warehouse-pibernat`)

O ecossistema operacional da Savoy consolida **7 views/tabelas ativas**:

1. **`warehouse-pibernat.consultas_programadas.SAVOY_IMPO_CONCAT_FCOMEX_IB`**  
   *Base consolidada histórica FCOMEX com 3.609 processos, valores CIF em USD e BRL, recolhimento de impostos (II, IPI, PIS, COFINS, ICMS, AFRMM) e marcos cronológicos aduaneiros.*

2. **`warehouse-pibernat.SPA.BPM_Savoy_Processos_Farol`**  
   *Visão do Farol Operacional com cálculo de dias úteis (`calculo_farol_dias_uteis`) e semáforo de criticidade por etapa.*

3. **`warehouse-pibernat.SPA.BPM_Savoy_Processos`**  
   *Base mestre operacional de 696 processos ativos no BPM Pibernat, com status aduaneiro, canais RFB, datas de EADI e conferências.*

4. **`warehouse-pibernat.SPA.BPM_Savoy_Observacoes`**  
   *Mais de 10.800 apontamentos cronológicos e pareceres da equipe de despacho classificados por fase (Prontidão, Pré-Alerta, Trânsito, Gestão Aduaneira, Entrega, Conclusão).*

5. **`warehouse-pibernat.SPA.BPM_Savoy_Invoices`**  
   *Relação de faturas comerciais vinculadas aos processos, com números, datas de emissão, vencimento e valores faturados.*

6. **`warehouse-pibernat.SPA.BPM_Savoy_Containers`**  
   *Controle de contêineres marítimos com datas de coleta, previsão de entrega na planta, saída de destino e alerta preventivo de limite de devolução (Demurrage).*

7. **`warehouse-pibernat.SPA.BPM_Savoy_Produtos`**  
   *Catálogo de matérias-primas e cosméticos importados com NCM, código do item, quantidade, valor unitário e total.*

---

## 🚦 Farol Operacional Savoy (Semáforo de Criticidade)

- 🟢 **No Prazo (Farol Verde):** Processos com tempo de ciclo dentro do SLA operacional.
- 🟡 **Atenção (Farol Amarelo):** Processos com prazo próximo do vencimento de etapa ou exigência documental em curso.
- 🔴 **Atrasado (Farol Vermelho):** Processos com dias úteis excedidos, conferência física na RFB ou risco iminente de demurrage de contêiner.
- 🔵 **Concluídos / Histórico:** Processos desembaraçados e com saída/entrega concluída.

---

## 🗂️ Gestor de Views & Fontes Conectadas (Estilo Looker Studio)

O dashboard conta com um painel dedicado de governança de fontes de dados conectadas:
- **Catálogo das 7 Views:** Informações de projeto, dataset, tipo de objeto, total de colunas, chave primária e chaves estrangeiras.
- **Mapa de Mesclagens (Joins):** Diagrama visual demonstrando as relações entre `BPM_Savoy_Processos`, `SAVOY_IMPO_CONCAT_FCOMEX_IB`, `Containers`, `Invoices`, `Produtos` e `Observações` através de `referencia_pibernat = PROCESSO_NR`, `referencia_cliente = CLIENTE_REFERENCIA` e `documentId`.
- **Matriz de Governança de Métricas:** Tabela rastreando qual tabela e colunas alimentam cada KPI e gráfico do sistema.

---

## 🐍 Arquitetura 100% Python Backend

- **Backend:** Python 3.12 com **FastAPI** e **Uvicorn** (`server.py`).
- **Data Engine:** Conexão nativa e otimizada com BigQuery (`google-cloud-bigquery`) via `bigquery_service.py` com cache em memória TTL.
- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS (servido de forma unificada ou em modo dev).

### Como Executar

```bash
# 1. Executar o servidor unificado em Python
python server.py

# 2. Em modo desenvolvimento com Hot Reload do front-end (opcional):
npm run dev
```

Acesse em: **`http://localhost:8080`**
