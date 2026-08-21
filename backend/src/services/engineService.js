/**
 * engineService.js
 * Persists calculation-engine results into ocat_scores and provides the
 * "recalculate everything" entry point invoked after every insert / update /
 * delete / import. Ranks always consider the FULL dataset (Excel RANK range).
 */

const prisma = require('../config/prisma');
const engine = require('../calculations');
const env = require('../config/env');

const ENGINE_OPTS = { strictExcel: env.strictExcelMode };

async function recalculateAll() {
  const records = await prisma.pheData.findMany();
  const scored = engine.calculateOCATForRecords(records, ENGINE_OPTS);

  await prisma.$transaction(async (tx) => {
    await tx.ocatScore.deleteMany({});
    if (scored.length) {
      await tx.ocatScore.createMany({
        data: scored.map((s) => ({
          pheDataId: s.pheDataId,
          governance: s.governance,
          finance: s.finance,
          business: s.business,
          forestManagement: s.forestManagement,
          womenEmpowerment: s.womenEmpowerment,
          totalScore: s.totalScore,
          averageScore: s.averageScore,
          rank: s.rank,
          priorityGovernance: s.priorityGovernance,
          priorityFinance: s.priorityFinance,
          priorityBusiness: s.priorityBusiness,
          priorityForest: s.priorityForest,
          priorityWomen: s.priorityWomen,
        })),
        skipDuplicates: true,
      });
    }
  });

  return { recalculated: scored.length };
}

/**
 * Recalculate a subset (after edit/create/delete of specific rows) but keep
 * global ranks correct by recomputing over the whole table.
 */
async function recalculateForIds(ids = []) {
  return recalculateAll(ids);
}

module.exports = { recalculateAll, recalculateForIds };
