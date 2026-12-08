const cds = require('@sap/cds');
const { SELECT, UPDATE, INSERT } = require('@sap/cds/lib/ql/cds-ql');
const { Constant } = require("../utils/constant");
const { getBudgetRecord, processEarmarkedFunds, rollUpCostCenter, updateEarmarkedFundDetails } = require('../ifams/ifams-budget');
const { retrieveClaimFlexiPosting, determineBudgetYear, determineClaimPostingDate } = require('../ifams/pre-checking-budget');

// ============================================================
// Shared helpers (module level)
// ============================================================
const toNum = (v) => Number(v) || 0;
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const norm = (v) => {
    const s = String(v ?? '').trim();
    return s === Constant.Wildcard.NA ? '' : s;
};

const aEntityTableByPrefix = {
    [Constant.WorkflowType.CLAIM]   : {
        entityPrefix        : Constant.WorkflowType.CLAIM,
        entityHeader        : cds.entities['eclaim_srv.ZCLAIM_HEADER'],
        entityItem          : cds.entities['eclaim_srv.ZCLAIM_ITEM'],
        entityApprovers     : cds.entities['eclaim_srv.ZAPPROVER_DETAILS_CLAIMS'],
        idField             : Constant.EntitiesFields.CLAIMID,
        typeField           : Constant.EntitiesFields.SUBMISSION_TYPE,
        approverIdField     : Constant.ApproverDetailsTable.CLAIM_ID,
        entityTypeDesc      : 'ZSUBMISSION_TYPE.SUBMISSION_TYPE_DESC',
        entityTypeDescField : 'ZSUBMISSION_TYPE_SUBMISSION_TYPE_DESC',
        entityAmount        : Constant.EntitiesFields.AMOUNT,
        statusField         : Constant.EntitiesFields.STATUS_ID,
        entityClaimTypeItem : cds.entities['eclaim_srv.ZCLAIM_TYPE_ITEM']
    },
    [Constant.WorkflowType.REQUEST] : {
        entityPrefix        : Constant.WorkflowType.REQUEST,
        entityHeader        : cds.entities['eclaim_srv.ZREQUEST_HEADER'],
        entityItem          : cds.entities['eclaim_srv.ZREQUEST_ITEM'],
        entityApprovers     : cds.entities['eclaim_srv.ZAPPROVER_DETAILS_PREAPPROVAL'],
        idField             : Constant.EntitiesFields.REQUESTID,
        typeField           : Constant.EntitiesFields.REQUEST_TYPE_ID,
        approverIdField     : Constant.ApproverDetailsTable.PREAPPROVAL_ID,
        entityTypeDesc      : 'ZREQUEST_TYPE.REQUEST_TYPE_DESC',
        entityTypeDescField : 'ZREQUEST_TYPE_REQUEST_TYPE_DESC',
        entityAmount        : Constant.EntitiesFields.EST_AMOUNT,
        statusField         : Constant.EntitiesFields.STATUS,
        entityClaimTypeItem : cds.entities['eclaim_srv.ZCLAIM_TYPE_ITEM'],
        entityCccPart       : cds.entities['eclaim_srv.ZREQ_ITEM_CCC_PART']
    }
}

function resolveDocDescriptor(sId) {
    if (typeof sId !== "string") return undefined;
    return aEntityTableByPrefix[sId.slice(0, 3)];
}
async function retrieveHeaderDetails(sId, oDescriptor) {
    const aColumns = [
        oDescriptor.idField,
        oDescriptor.typeField,
        oDescriptor.entityTypeDesc,
        Constant.EntitiesFields.EMP_ID,
        Constant.EntitiesFields.COST_CENTER,
        Constant.EntitiesFields.ALTERNATE_COST_CENTER,
        Constant.EntitiesFields.PROJECT_CODE
    ];

    if (oDescriptor.entityPrefix === Constant.WorkflowType.REQUEST) aColumns.push(Constant.EntitiesFields.TRIP_START_DATE);  // to be used for cross budget checking

    const oHeader =  await cds.run(
        SELECT
            .one
            .from(oDescriptor.entityHeader)
            .columns(...aColumns)
            .where( { [oDescriptor.idField]:sId })
    );
    return oHeader;
}
async function retrieveEmployeeDetails(sId, sEmail){

    const sEmpMasterTable = cds.entities['eclaim_srv.ZEMP_MASTER'];
    let sWhereClause;
    if(sId && sEmail) {
        sWhereClause = {
            [Constant.EntitiesFields.EEID]      : sId,
            [Constant.EntitiesFields.EMAIL]     : sEmail
        }
    }
    else if(sId) {
        sWhereClause = {
            [Constant.EntitiesFields.EEID]  : sId
        };
    }
    else if(sEmail) {
        sWhereClause = {
            [Constant.EntitiesFields.EMAIL]     : sEmail
        };
    }
    const oEmployeeContext =  await cds.run(
        SELECT
            .one
            .from(sEmpMasterTable)
            .where(sWhereClause)
            .columns(
                Constant.EntitiesFields.EEID,
                Constant.EntitiesFields.NAME,
                Constant.EntitiesFields.DEP,
                Constant.EntitiesFields.EMAIL,
                Constant.EntitiesFields.DIRECT_SUPERIOR,
                Constant.EntitiesFields.ROLE,
                Constant.EntitiesFields.DIVISION,
                Constant.EntitiesFields.UNIT_SECTION
            )
    )
    if(!oEmployeeContext) {
        return null;
    }
    const aRoleRankContext = await retrieveRoleRank(oEmployeeContext[Constant.EntitiesFields.ROLE])
    if(!aRoleRankContext.length){
        return null;
    }
    const oRoleRankContext = aRoleRankContext[0];
    return {
        [Constant.EntitiesFields.EEID]              : oEmployeeContext[Constant.EntitiesFields.EEID],
        [Constant.EntitiesFields.NAME]              : oEmployeeContext[Constant.EntitiesFields.NAME],
        [Constant.EntitiesFields.DEP]               : oEmployeeContext[Constant.EntitiesFields.DEP],
        [Constant.EntitiesFields.EMAIL]             : oEmployeeContext[Constant.EntitiesFields.EMAIL],
        [Constant.EntitiesFields.DIRECT_SUPERIOR]   : oEmployeeContext[Constant.EntitiesFields.DIRECT_SUPERIOR],
        [Constant.EntitiesFields.ROLE]              : oEmployeeContext[Constant.EntitiesFields.ROLE],
        [Constant.EntitiesFields.RANK]              : oRoleRankContext[Constant.EntitiesFields.RANK],
        [Constant.EntitiesFields.UNIT_SECTION]      : oEmployeeContext[Constant.EntitiesFields.UNIT_SECTION]
    };
}
async function retrieveRoleRank(sRole) {

    const sRoleHierarchyTable = cds.entities['eclaim_srv.ZROLEHIERARCHY'];

    let sQuery = SELECT
        .from(sRoleHierarchyTable)
        .columns(
            Constant.EntitiesFields.ROLE,
            Constant.EntitiesFields.RANK
        );
    if(sRole) {
        sQuery = sQuery.where({
            [Constant.EntitiesFields.ROLE]  : sRole
        });
    }

    if(sRole == "") {
        return [{ RANK: '0', ROLE: 'Normal' }];
    }

    return await cds.run(sQuery)
}
async function retrieveItems(sId, oDescriptor) {
    const aColumns = [
        Constant.EntitiesFields.CLAIM_TYPE_ID,
        Constant.EntitiesFields.CLAIM_TYPE_ITEM_ID,
        Constant.EntitiesFields.GL_ACCOUNT,
        oDescriptor.entityAmount,
        Constant.EntitiesFields.MATERIAL_CODE,
        Constant.EntitiesFields.COST_CENTER
    ];

    if (oDescriptor.entityPrefix === Constant.WorkflowType.REQUEST) {
        aColumns.push(Constant.EntitiesFields.CASH_ADVANCE);
    }

    // Only ZCLAIM_ITEM has the IFAMS item number
    if (oDescriptor.entityPrefix === Constant.WorkflowType.CLAIM) {
        aColumns.push('EARMARKED_FUNDS_DOC_ITEM_ID');
        aColumns.push(Constant.EntitiesFields.RECEIPT_DATE);    // to be used for cross budget checking
        aColumns.push(Constant.EntitiesFields.START_DATE);
    }

    let oQuery = SELECT
        .from(oDescriptor.entityItem)
        .columns(...aColumns)
        .where({ [oDescriptor.idField]: sId });

    if (oDescriptor.entityPrefix === Constant.WorkflowType.REQUEST) {
        oQuery.where({ CASH_ADVANCE: false });

        // Exclude specific Corporate Credit Card items
        oQuery.where`
            NOT (
                CLAIM_TYPE_ID = ${Constant.ClaimType.CORPO_CRED_CARD}
                AND CLAIM_TYPE_ITEM_ID in (
                    ${Constant.ClaimTypeItem.STATMENT_DUE},
                    ${Constant.ClaimTypeItem.CASH_BACK},
                    ${Constant.ClaimTypeItem.MERCH_RETURN}
                )
            )
        `;
    }

    if (oDescriptor.entityPrefix === Constant.WorkflowType.CLAIM) {
        oQuery.where`CLAIM_TYPE_ITEM_ID not in ('CASH_REPAY', 'POTONGAN_ELAUN', 'PERSONAL_EXPENSE')`;
    }

    const aItems = await cds.run(oQuery);

    if (!aItems.length) {
        return aItems;
    }

    // all items share the same claim type, so fetch descriptions with one CLAIM_TYPE_ID + item-id list
    const sClaimTypeId = aItems[0][Constant.EntitiesFields.CLAIM_TYPE_ID];
    const aTypeItemIds = [...new Set(aItems.map(r => r[Constant.EntitiesFields.CLAIM_TYPE_ITEM_ID]))];

    const aDescriptions = await cds.run(
        SELECT.from(oDescriptor.entityClaimTypeItem)
            .columns('CLAIM_TYPE_ITEM_ID', 'CLAIM_TYPE_ITEM_DESC')
            .where({
                CLAIM_TYPE_ID: sClaimTypeId,
                CLAIM_TYPE_ITEM_ID: { in: aTypeItemIds }
            })
    );

    const oDescMap = new Map(aDescriptions.map(d => [d.CLAIM_TYPE_ITEM_ID, d.CLAIM_TYPE_ITEM_DESC]));

    return aItems.map(r => ({
        ...r,
        CLAIM_TYPE_ITEM_DESC: oDescMap.get(r[Constant.EntitiesFields.CLAIM_TYPE_ITEM_ID]) ?? null
    }));
}
async function retrieveBudgetContext(sId, oDescriptor) {

    const aBudgetContexts = [];
    const oHeaderContext = await retrieveHeaderDetails(sId, oDescriptor);
    if(!oHeaderContext) {
        return null;
    }
    const sInternalOrder = oHeaderContext[Constant.EntitiesFields.PROJECT_CODE] || Constant.Wildcard.NA;
    const aItemsContext = await retrieveItems(sId, oDescriptor);

    if(!aItemsContext.length) {
        return aBudgetContexts;
    }

    const sIoWbsInd = await getIoWbsIndicator(sInternalOrder);

    // CCC request: the Service Tax item is checked and locked separately against its own
    // fixed budget line (see retrieveCccServiceTaxBudgetContext), not with the other items
    const bIsCccRequest = isCccRequestHeader(oHeaderContext, oDescriptor);

    for(const oItemContext of aItemsContext) {
        let sReceiptDate;
        if (bIsCccRequest &&
            oItemContext[Constant.EntitiesFields.CLAIM_TYPE_ITEM_ID] === Constant.ClaimTypeItem.SERV_TAX) {
            continue;
        }

        // for Elaun Pindah/Elaun Tukar, the receipt date is stored in start date field
        // applicable for claim type Kilometer/KM
        const bIsElaunClaim = oItemContext[Constant.EntitiesFields.CLAIM_TYPE_ID] === Constant.ClaimType.ELAUN_PINDAH || 
                                oItemContext[Constant.EntitiesFields.CLAIM_TYPE_ID] === Constant.ClaimType.ELAUN_TUKAR;
        if (bIsElaunClaim) {
            switch (oItemContext[Constant.EntitiesFields.CLAIM_TYPE_ITEM_ID]) {
                case Constant.ClaimTypeItem.KILOMETER:
                case Constant.ClaimTypeItem.KM:
                    sReceiptDate = oItemContext[Constant.EntitiesFields.START_DATE];
                    break;
                default:
                    break;
            }
        }

        aBudgetContexts.push({
            INTERNAL_ORDER  : sInternalOrder,
            FUND_CENTER     : oItemContext[Constant.EntitiesFields.COST_CENTER],
            MATERIAL_GROUP  : oItemContext[Constant.EntitiesFields.MATERIAL_CODE],
            COMMITMENT_ITEM : oItemContext[Constant.EntitiesFields.GL_ACCOUNT],
            CLAIM_TYPE_ITEM : oItemContext[Constant.EntitiesFields.CLAIM_TYPE_ITEM_DESC],
            AMOUNT          : oItemContext[oDescriptor.entityAmount],
            INDICATOR       : oDescriptor.entityPrefix, //CLM and REQ
            EMP_ID          : oHeaderContext.EMP_ID, // to be used for cost center roll up
            EARMARKED_FUNDS_DOC_ITEM_ID: oItemContext.EARMARKED_FUNDS_DOC_ITEM_ID, // Budget release
            ALTERNATE_COST_CENTER   : oHeaderContext.ALTERNATE_COST_CENTER,  // for checking against roll up cost center
            HEADER_COST_CENTER: oHeaderContext[Constant.EntitiesFields.COST_CENTER], // for item cost center validation
            RECEIPT_DATE: oDescriptor.entityPrefix === Constant.WorkflowType.REQUEST ?
                oHeaderContext[Constant.EntitiesFields.TRIP_START_DATE] : 
                (sReceiptDate || oItemContext[Constant.EntitiesFields.RECEIPT_DATE]), // to be used for cross budget checking
            IO_WBS_IND: sIoWbsInd // to be used for budget locking/checking against project
        })
    }
    return aBudgetContexts
}
function generateReturnMessage(bStatus, sId, sArea, sMessage, sAutoApproved) {
    return {
        Success         : bStatus,
        DocumentID      : sId,
        Area            : sArea,
        Message         : sMessage,
        AutoApproved    : sAutoApproved
    };
}
async function retrieveRejectReasonDesc(sRejectReasonId) {
    const sRejectReasonTable = cds.entities['eclaim_srv.ZREJECT_REASON'];
    const oRejectReasonContext = await cds.run(
        SELECT
            .one
            .from(sRejectReasonTable)
            .where({
                [Constant.EntitiesFields.REASON_ID] : sRejectReasonId
            })
            .columns(
                Constant.EntitiesFields.REASON_ID,
                Constant.EntitiesFields.REASON_DESC
            )
    );
    return oRejectReasonContext ? oRejectReasonContext[Constant.EntitiesFields.REASON_DESC] : null;
}
/**
 * Releases the previously locked claim budget by processing the associated
 * earmarked fund document items.
 *
 * Only budget context entries containing an earmarked fund document item ID
 * are included in the release request. When the release succeeds, the
 * earmarked fund details are updated in the database.
 *
 * @param {object} oTx - cds transaction
 * @param {Array<object>} aBudgetContext - Claim budget context containing the earmarked fund item details
 * @param {string} sId - Claim 
 * @param {string} sEarmarkedFundsDocId - Earmarked funds document ID to be released
 * @param {string} sAction - Claim workflow action
 * @returns {Promise<Array<object>|Error>} Release error results, an empty array on success, or the caught error
 */
async function releaseClaimBudget(oTx, aBudgetContext, sId, sEarmarkedFundsDocId, sAction) {

    try {
        let bError = false;
        let aErrorResults = [];
        let aSuccessResults = [];

        const aItems =
            aBudgetContext
                .filter(oBudgetContext => oBudgetContext.EARMARKED_FUNDS_DOC_ITEM_ID)
                .map(oBudgetContext => {
                    const sProjectCode = oBudgetContext.INTERNAL_ORDER
                        ? String(oBudgetContext.INTERNAL_ORDER).trim()
                        : '';

                    const oItem = {
                        EarmarkedFundsDocumentItem: String(oBudgetContext.EARMARKED_FUNDS_DOC_ITEM_ID).trim(),
                        CommitmentItem: String(oBudgetContext.COMMITMENT_ITEM).trim()
                    };

                    // Non-project will take FundsCenter 
                    if (!sProjectCode || sProjectCode.toUpperCase() === Constant.Wildcard.NA) {
                        oItem.FundsCenter = String(oBudgetContext.FUND_CENTER).trim();
                        return oItem;
                    }

                    // Project take InternalOrder or WBSElementExternalID
                    const sProjectField = {
                        [Constant.ProjectCodeIndicator.IO]: Constant.EarmarkedFundsProjectField.IO,
                        [Constant.ProjectCodeIndicator.WBS]: Constant.EarmarkedFundsProjectField.WBS
                    }[oBudgetContext.IO_WBS_IND];

                    if (!sProjectField) {
                        throw new Error(`Invalid IO/WBS indicator '${oBudgetContext.IO_WBS_IND}' for project code ${sProjectCode}`);
                    }

                    oItem[sProjectField] = sProjectCode;
                    return oItem;
                });

        const oReleaseResult = await processEarmarkedFunds(aItems, sEarmarkedFundsDocId, sAction);

        if (oReleaseResult?.Error) {
            bError = true;
            aErrorResults.push({
                STATUS: Constant.BudgetCheckStatus.RELEASE_ERROR,
                RELEASE_ERROR: true,
                ERROR_CODE: oReleaseResult?.errorCode,
                ERROR_MESSAGE: oReleaseResult?.Message
            });
        } else {
            await updateEarmarkedFundDetails(
                oTx,
                sId,
                oReleaseResult?.oEarmarkedFundsDocument,
                oReleaseResult?.Message,
                sAction
            );

            aSuccessResults.push({
                STATUS: Constant.BudgetCheckStatus.RELEASED,
            });
        }

        if (bError) {
            return aErrorResults;
        }

        return aSuccessResults;

    } catch (oError) {
        return [{
            STATUS: Constant.BudgetCheckStatus.RELEASE_ERROR,
            RELEASE_ERROR: true,
            ERROR_MESSAGE: oError.message
        }];
    }
}
/**
 * Locks the required claim budget by creating an earmarked funds document.
 * For employees outside the RD, HOD, and CXO roles, the function determines
 * the applicable upper-level cost center before processing the earmarked
 * funds request. When the budget is sufficient and the lock succeeds, the
 * generated earmarked fund details are updated in the database.
 * @param {object} oTx - cds transaction
 * @param {Array<object>} aBudgetContext - Claim budget context containing the amount and account assignment details
 * @param {string} sId - Claim or record ID used for the earmarked funds request
 * @param {Array<object>} [aCheckResults=[]] - Budget check results used to get the rolled-up fund center (non-EMP level) for the lock
 * @returns {Promise<Array<object>|Error>} Budget lock results containing a SUFFICIENT status on success, error status results on failure, or the caught error
 */
async function lockClaimBudget(oTx, aBudgetContext, sId, aCheckResults = []) {

    try {
        let bError = false;
        let aErrorResults = [];
        let aSuccessResults = [];

        // fetch data from SF MDF to determine cross budget year
        var oClaimFlexiPosting = await retrieveClaimFlexiPosting();
        if (oClaimFlexiPosting.error) {
            bError = true;
            aErrorResults.push({
                STATUS: Constant.BudgetCheckStatus.ERROR,
                MESSAGE: oClaimFlexiPosting.message
            })

            return aErrorResults;
        }

        // map each line index -> fund center that has sufficient budget
        const oResolvedFC = {};
        for (const r of aCheckResults) {
            if (r.IS_IO || !r.RESOLVED_FUND_CENTER) continue;   // internal order lines keep their own FC
            for (const i of (r.ITEM_INDEXES || [])) {
                oResolvedFC[i] = r.RESOLVED_FUND_CENTER;
            }
        }

        // determine posting date for EMF
        var sPostingDate = determineClaimPostingDate(aBudgetContext, oClaimFlexiPosting.oFlexiPostingRecord);

        const sProjectCode = String(aBudgetContext[0]?.INTERNAL_ORDER ?? '').trim();
        const sIoWbsInd = aBudgetContext[0]?.IO_WBS_IND;

        const bHasProject = !!sProjectCode && sProjectCode.toUpperCase() !== Constant.Wildcard.NA;

        // Validate IO/WBS indicator when project code is provided
        if ( bHasProject && ![Constant.ProjectCodeIndicator.IO, Constant.ProjectCodeIndicator.WBS].includes(sIoWbsInd)) {
            return [{
                STATUS: Constant.BudgetCheckStatus.LOCK_ERROR,
                LOCK_BUDGET: true,
                ERROR_MESSAGE: `Project ${sProjectCode} has no valid IO/WBS indicator`
            }];
        }

        const sProjectField = {
            [Constant.ProjectCodeIndicator.IO]: Constant.EarmarkedFundsProjectField.IO,
            [Constant.ProjectCodeIndicator.WBS]: Constant.EarmarkedFundsProjectField.WBS
        }[sIoWbsInd];

        // Determine document type based on whether project code is used
        const sDocumentType = bHasProject
            ? Constant.EarmarkedFundsDocumentType.PROJECT
            : Constant.EarmarkedFundsDocumentType.NON_PROJECT;

        const aItems = aBudgetContext.map((oBudgetContext, iIndex) => ({
            ...Constant.EarmarkedFundPosting_Item,
            EmrkdFndsAmountInTransCrcy: Number(oBudgetContext.AMOUNT),
            CommitmentItem: String(oBudgetContext.COMMITMENT_ITEM).trim(),
            DocumentItemText: String(oBudgetContext.MATERIAL_GROUP).trim(),
            ...(bHasProject? {
                [sProjectField]: sProjectCode
            }
                : {
                    FundsCenter: String(
                        oResolvedFC[iIndex] || oBudgetContext.FUND_CENTER
                    ).trim()
                })
        }));

        let oBudgetRecord = await processEarmarkedFunds(aItems, sId, null, sPostingDate, sDocumentType);

        if (oBudgetRecord?.Error) {
            bError = true;
            aErrorResults.push({
                STATUS: Constant.BudgetCheckStatus.LOCK_ERROR,
                LOCK_BUDGET: true,
                ERROR_CODE: oBudgetRecord?.errorCode,
                ERROR_MESSAGE: oBudgetRecord?.Message
            });
        } else {
            await updateEarmarkedFundDetails(
                oTx,
                sId,
                oBudgetRecord?.oEarmarkedFundsDocument,
                oBudgetRecord?.Message
            );

            aSuccessResults.push({
                STATUS: Constant.BudgetCheckStatus.SUFFICIENT,
            });

            // fund center will be the same for all items
            // update claim header/item based on the new cost center (in case of roll up cost center)
            // skip if alternate cost center available as the budget check/lock will always take alternate if available
            var sFundCenter = oBudgetRecord?.oEarmarkedFundsDocument?._EarmarkedFundsDocumentItem?.[0]?.FundsCenter;
            if (sFundCenter && !aBudgetContext[0].ALTERNATE_COST_CENTER && !bHasProject) {
                for (const sEntity of [Constant.Entities.ZCLAIM_HEADER, Constant.Entities.ZCLAIM_ITEM]) {
                    await oTx.run(UPDATE(sEntity).set({ [Constant.EntitiesFields.COST_CENTER]: sFundCenter }).where({ CLAIM_ID: sId }));
                }
            }
        }

        if (bError) {
            return aErrorResults;
        }

        return aSuccessResults;

    } catch (oError) {
        return [{
            STATUS: Constant.BudgetCheckStatus.LOCK_ERROR,
            LOCK_BUDGET: true,
            ERROR_MESSAGE: oError.message
        }];
    }
}

/**
 * Group claim items by year + account assignment and sum their amounts.
 * @param {Array<object>} aBudgetContext - Claim budget context
 * @param {object} oFlexiPostingRecord - Flexi posting record used to determine budget year
 * @returns {Array<object>} Grouped budget items
 */
function groupBudgetItems(aBudgetContext, oFlexiPostingRecord) {
    const oGroups = {};

    for (const [iIndex, entry] of aBudgetContext.entries()) {
        const iYear = determineBudgetYear(entry.RECEIPT_DATE, oFlexiPostingRecord);
        const bIO = entry.INTERNAL_ORDER !== Constant.Wildcard.NA;

        const oCondition = bIO
            ? { YEAR: iYear, INTERNAL_ORDER: entry.INTERNAL_ORDER, IOWBS_IND: entry.IO_WBS_IND }
            : {
                YEAR: iYear,
                INTERNAL_ORDER: entry.INTERNAL_ORDER,
                FUND_CENTER: entry.FUND_CENTER,
                COMMITMENT_ITEM: entry.COMMITMENT_ITEM,
                MATERIAL_GROUP: entry.MATERIAL_GROUP
            };

        const sKey = [
            oCondition.YEAR,
            oCondition.INTERNAL_ORDER,
            oCondition.FUND_CENTER || '',
            oCondition.COMMITMENT_ITEM || '',
            oCondition.MATERIAL_GROUP || ''
        ].join('|');

        if (!oGroups[sKey]) {
            oGroups[sKey] = {
                oCondition,
                TOTAL_AMOUNT: 0,
                CLAIM_TYPE_ITEMS: [],
                ITEM_INDEXES: [],
                NOT_FOUND_AT: [],
                oBudgetData: null,
                bIO
            };
        }

        oGroups[sKey].TOTAL_AMOUNT = round2(oGroups[sKey].TOTAL_AMOUNT + toNum(entry.AMOUNT));
        oGroups[sKey].CLAIM_TYPE_ITEMS.push(entry.CLAIM_TYPE_ITEM);
        oGroups[sKey].ITEM_INDEXES.push(iIndex);
    }

    return Object.values(oGroups);
}

/**
 * Build roll-up levels (EMP -> BRANCH -> DEPARTMENT), skipping levels without a fund center.
 * @param {object} oRollup - Employee roll-up cost centers
 * @returns {Array<object>} Levels to check
 */
function buildRollUpLevels(oRollup = {}) {
    const L = Constant.RollUp_Level;
    const CC = Constant.RollUp_CostCenter;

    return [
        { LEVEL: L.EMP, FUND_CENTER: null },
        { LEVEL: L.BRANCH, FUND_CENTER: norm(oRollup[CC.BRANCH_COSTCENTER]) },
        { LEVEL: L.DEPARTMENT, FUND_CENTER: norm(oRollup[CC.DEPARTMENT_COSTCENTER]) }
    ].filter(l => l.LEVEL === L.EMP || l.FUND_CENTER);
}

/**
 * Check budget level by level. Roll up to next level only if any group is NOT FOUND.
 * Mutates each group's oBudgetData and NOT_FOUND_AT.
 * @param {Array<object>} aGroups - Grouped budget items
 * @param {Array<object>} aLevels - Roll-up levels
 * @returns {Promise<{sFinalLevel: string, oError: object|null}>}
 */
async function resolveRollUp(aGroups, aLevels) {
    const sEmp = Constant.RollUp_Level.EMP;
    const oCache = {};
    let sFinalLevel = sEmp;

    for (const oLevel of aLevels) {
        let bRollUpNeeded = false;

        for (const oGroup of aGroups) {
            // internal order groups have no fund center, check at Employee level only
            if (oGroup.bIO && oLevel.LEVEL !== sEmp) continue;

            const sFC = oLevel.LEVEL === sEmp
                ? oGroup.oCondition.FUND_CENTER
                : oLevel.FUND_CENTER;

            if (!oGroup.bIO && !sFC) {
                oGroup.oBudgetData = null;
                oGroup.NOT_FOUND_AT.push(`- (${oLevel.LEVEL})`);
                bRollUpNeeded = true;
                continue;
            }

            const oBudgetRecord = await getBudgetRecord(oGroup.oCondition, sFC, oCache);

            if (oBudgetRecord.error) {
                return {
                    sFinalLevel,
                    oError: {
                        ...oGroup.oCondition,
                        STATUS: Constant.BudgetCheckStatus.ERROR,
                        ERROR_CODE: oBudgetRecord.errorCode,
                        CLAIM_TYPE_ITEMS: oGroup.CLAIM_TYPE_ITEMS,
                        TOTAL_AMOUNT: oGroup.TOTAL_AMOUNT,
                        MESSAGE: oBudgetRecord.message
                    }
                };
            }

            oGroup.oBudgetData = oBudgetRecord.data;

            if (!oBudgetRecord.data) {
                oGroup.NOT_FOUND_AT.push(oGroup.bIO
                    ? `${oLevel.LEVEL}`
                    : `${sFC || '-'} (${oLevel.LEVEL})`);

                if (!oGroup.bIO) bRollUpNeeded = true;
            }
        }

        sFinalLevel = oLevel.LEVEL;

        // Only roll up when there is NOT_FOUND
        if (!bRollUpNeeded) break;
    }

    return { sFinalLevel, oError: null };
}

/**
 * Evaluate each group at the final level: NOT_FOUND / INSUFFICIENT / SUFFICIENT.
 * @param {Array<object>} aGroups - Grouped budget items (after roll-up)
 * @param {string} sFinalLevel - Final roll-up level reached
 * @returns {{aErrors: Array<object>, aSuccesses: Array<object>}}
 */
function evaluateGroups(aGroups, sFinalLevel) {
    const sEmp = Constant.RollUp_Level.EMP;
    const oBudgetStatus = Constant.BudgetCheckStatus;
    const aErrors = [];
    const aSuccesses = [];
    const oConsumed = {};

    const fnGroupLabel = (c) => c.INTERNAL_ORDER !== Constant.Wildcard.NA
        ? `Internal Order ${c.INTERNAL_ORDER}`
        : `Fund Center ${c.FUND_CENTER}`;

    const fnMsg = (...aParts) => aParts.filter(Boolean).join('. ') || null;

    for (const oGroup of aGroups) {
        const oBudgetData = oGroup.oBudgetData;
        const sGroupLevel = oGroup.bIO ? sEmp : sFinalLevel;
        const sLabel = fnGroupLabel(oGroup.oCondition);

        const sNotFoundMsg = oGroup.NOT_FOUND_AT.length
            ? `Not found at ${oGroup.NOT_FOUND_AT.join(', ')}`
            : null;

        const sRollUpMsg = (sGroupLevel !== sEmp && oBudgetData)
            ? `Rolled up to ${oBudgetData.FundCenter} (${sGroupLevel})`
            : null;

        const oBase = {
            ...oGroup.oCondition,
            CLAIM_TYPE_ITEMS: oGroup.CLAIM_TYPE_ITEMS,
            ROLLUP_LEVEL: sGroupLevel,
            NOT_FOUND_AT: oGroup.NOT_FOUND_AT
        };

        // NOT FOUND (still missing at final level)
        if (!oBudgetData) {
            aErrors.push({
                ...oBase,
                STATUS: oBudgetStatus.NOT_FOUND,
                MESSAGE: fnMsg(sLabel, sNotFoundMsg)
            });
            continue;
        }

        const sResolvedKey = [
            oGroup.oCondition.YEAR,
            oGroup.oCondition.INTERNAL_ORDER,
            oBudgetData.FundCenter,
            oBudgetData.CommitmentItem,
            oBudgetData.MaterialGroup
        ].join('|');

        const nUsed = oConsumed[sResolvedKey] || 0;
        const nAvailable = round2(toNum(oBudgetData.BudgetBalance) - nUsed);

        // INSUFFICIENT (checked at final level)
        if (oGroup.TOTAL_AMOUNT > nAvailable) {
            aErrors.push({
                ...oBase,
                STATUS: oBudgetStatus.INSUFFICIENT,
                RESOLVED_FUND_CENTER: oBudgetData.FundCenter,
                MESSAGE: fnMsg(sLabel, sNotFoundMsg, sRollUpMsg)
            });
            continue;
        }

        // SUFFICIENT
        oConsumed[sResolvedKey] = round2(nUsed + oGroup.TOTAL_AMOUNT);

        aSuccesses.push({
            ...oBase,
            STATUS: oBudgetStatus.SUFFICIENT,
            AVAILABLE: nAvailable,
            RESOLVED_FUND_CENTER: oBudgetData.FundCenter,
            ITEM_INDEXES: oGroup.ITEM_INDEXES,
            IS_IO: oGroup.bIO,
            MESSAGE: fnMsg(sNotFoundMsg, sRollUpMsg)
        });
    }

    return { aErrors, aSuccesses };
}

/**
 * Check budget for claim/request items with roll-up (EMP -> HOS -> HOB -> HOD).
 * @param {Array<object>} aBudgetContext - Claim budget context
 * @returns {Promise<Array<object>>} Error results if any error, otherwise success results
 */
async function checkRequestBudget(aBudgetContext) {
    const fnError = (sMessage) => [{
        STATUS: Constant.BudgetCheckStatus.ERROR,
        MESSAGE: sMessage
    }];

    try {
        if (!Array.isArray(aBudgetContext) || !aBudgetContext.length) {
            return fnError('No claim items to check budget');
        }

        // determine upper cost center, in case of no budget allocation for each item
        const oEmployeeRollupCC = await getRollUpCostCenter(
            aBudgetContext[0].EMP_ID,
            aBudgetContext[0].ALTERNATE_COST_CENTER,
            aBudgetContext[0].IO_WBS_IND
        );
        if (oEmployeeRollupCC.error) return fnError(oEmployeeRollupCC.message);

        // check for range date against api
        const oClaimFlexiPosting = await retrieveClaimFlexiPosting();
        if (oClaimFlexiPosting.error) return fnError(oClaimFlexiPosting.message);

        // 1. Group items
        const aGroups = groupBudgetItems(aBudgetContext, oClaimFlexiPosting.oFlexiPostingRecord);

        // 2. Resolve roll-up
        const aLevels = buildRollUpLevels(oEmployeeRollupCC.oEmployeeRollupCC);
        const { sFinalLevel, oError } = await resolveRollUp(aGroups, aLevels);
        if (oError) return [oError];

        // 3. Evaluate result
        const { aErrors, aSuccesses } = evaluateGroups(aGroups, sFinalLevel);

        return aErrors.length ? aErrors : aSuccesses;

    } catch (oError) {
        return fnError(oError.message);
    }
}
/**
 * Builds a readable error message from budget checking results, distinguishing
 * budget records that were not found from budgets with insufficient balance.
 *
 * Used by:
 *  - pre-workflow-checks.js (request/claim submission)
 *  - ../workflow-srv.js (auto-approval, final approval, reject, push back)
 *
 * @param {Array} aBudgetResults - results returned by checkRequestBudget
 *                                 lockClaimBudget and releaseClaimBudget
 *                                 (each with STATUS and CLAIM_TYPE_ITEM)
 * @returns {string|null} error message, or null when there is no budget error
 */
function buildBudgetErrorMessage(aBudgetResults) {
    if (!Array.isArray(aBudgetResults)) {
        return `Budget check failed: ${aBudgetResults?.message ?? 'unknown error'}`;
    }

    const oBudgetStatus = Constant.BudgetCheckStatus;

    // ---------- Helpers ----------
    const fnItems = (oResult) =>
        Array.isArray(oResult.CLAIM_TYPE_ITEMS) && oResult.CLAIM_TYPE_ITEMS.length
            ? oResult.CLAIM_TYPE_ITEMS
            : oResult.CLAIM_TYPE_ITEM
                ? [oResult.CLAIM_TYPE_ITEM]
                : [];

    const fnDetail = (oResult) => {
        const sMessage = String(oResult.MESSAGE ?? '').trim();
        return sMessage ? ` (${sMessage})` : "";
    };

    const aMessages = [];

    // 1. Budget not found
    // Show only once regardless of how many groups are NOT_FOUND
    const bBudgetNotFound = aBudgetResults.some(
        oResult => oResult.STATUS === oBudgetStatus.NOT_FOUND
    );

    if (bBudgetNotFound) {
        aMessages.push('Budget data is not found');
    }

    // 2. Insufficient budget
    // Combine claim type item descriptions from all insufficient groups
    const aInsufficientItems = [
        ...new Set(
            aBudgetResults
                .filter(oResult => oResult.STATUS === oBudgetStatus.INSUFFICIENT)
                .flatMap(fnItems)
                .filter(Boolean)
        )
    ];

    if (aInsufficientItems.length) {
        aMessages.push(
            `Insufficient budget for claim item(s): (${aInsufficientItems.join(', ')}). Please contact the GA Admin for further assistance`
        );
    }

    // 3. Other errors
    for (const oResult of aBudgetResults) {
        switch (oResult.STATUS) {
            case oBudgetStatus.LOCK_ERROR:
                aMessages.push(
                    oResult.ERROR_MESSAGE || 'Failed to lock budget in IFAMS.'
                );
                break;

            case oBudgetStatus.RELEASE_ERROR:
                aMessages.push(
                    oResult.ERROR_MESSAGE || 'Failed to release budget in IFAMS.'
                );
                break;

            case oBudgetStatus.ERROR:
                aMessages.push(
                    `Error encountered during budget checking: ${fnItems(oResult).join(', ') || '-'}${oResult.MESSAGE ? `\n${oResult.MESSAGE}` : ''}`
                );
                break;

            case oBudgetStatus.CC_VALIDATION:
                aMessages.push(
                    `Cost Center Validation Failed for claim item(s): ${fnItems(oResult).join(', ') || '-'}${fnDetail(oResult)}`
                );
                break;

            default:
                break;
        }
    }

    const aUniqueMessages = [...new Set(aMessages)];

    return aUniqueMessages.length
        ? aUniqueMessages.join("\n")
        : null;
}
async function getApproverContextByLevel(sId, oDescriptor, sLevel){
    let aApproversContext = [];
    const aApproversDetails = await cds.run(
        SELECT
            .from(oDescriptor.entityApprovers)
            .where({
                [oDescriptor.approverIdField]   : sId,
                [Constant.EntitiesFields.LEVEL] : sLevel
            })
            .columns(
                Constant.EntitiesFields.APPROVER_ID,
                Constant.EntitiesFields.SUBSTITUTE_APPROVER_ID
            )
    );
    if(!aApproversDetails.length) {
        return null;
    }
    for (const oApproverDetails of aApproversDetails) {
        let oEmployeeDetails = await retrieveEmployeeDetails(oApproverDetails[Constant.EntitiesFields.APPROVER_ID]);
        let oSubEmployeeDetails = null;
        let sSubEEID = "";
        let sSubName = "";
        let sSubEmail = "";
        if(!oEmployeeDetails) {
            return null;
        }
        console.log("Employee Details: ", oEmployeeDetails);
        if(oApproverDetails[Constant.EntitiesFields.SUBSTITUTE_APPROVER_ID]){
            oSubEmployeeDetails = await retrieveEmployeeDetails(oApproverDetails[Constant.EntitiesFields.SUBSTITUTE_APPROVER_ID]);
            sSubEEID = oSubEmployeeDetails ?? null;
            sSubName = oSubEmployeeDetails ? oSubEmployeeDetails[Constant.EntitiesFields.NAME] : null;
            sSubEmail = oSubEmployeeDetails ? oSubEmployeeDetails[Constant.EntitiesFields.EMAIL] : null;
            console.log("Substitute Employee Details: ", oSubEmployeeDetails);
        }
        aApproversContext.push({
            APPROVER_EEID   : oEmployeeDetails[Constant.EntitiesFields.EEID],
            APPROVER_NAME   : oEmployeeDetails[Constant.EntitiesFields.NAME],
            APPROVER_EMAIL  : oEmployeeDetails[Constant.EntitiesFields.EMAIL],
            LEVEL           : Number(oApproverDetails.LEVEL),
            SUB_EEID        : sSubEEID,
            SUB_NAME        : sSubName,
            SUB_EMAIL       : sSubEmail
        });
    }
    return aApproversContext;
}
/**
 * Inserts a ZLOG history record. Does not roll back or throw on its own
 * failure — callers decide whether a log-write failure should abort their
 * step; this function's only job is the insert.
 *
 * @param {object} oTx - cds transaction
 * @param {string} sRecordId
 * @param {string} sMessage
 * @param {string} [sMessageType='A'] - 'A' informational, 'E' error, etc.
 * @param {string} [sStatusCode='200']
 * @returns {Promise<void>}
 */
async function logWorkflowHistory(oTx, sRecordId, sMessage, sMessageType = Constant.MessageType.WORKFLOW, sStatusCode = Constant.StatusCode.SUCCESS) {
    await oTx.run(INSERT.into("ZLOG").entries({
        TIMESTAMP: new Date(),
        RECORD_ID: `${sRecordId}`,
        PROGRAM: Constant.WorkflowArea.WORKFLOW,
        MESSAGE_TYPE: sMessageType,
        STATUS_CODE: sStatusCode,
        MESSAGE: sMessage
    }));
}

/**
 * Get roll up cost center
 * In case of no parent cost center found during budget checking or budget locking
 * roll up cost center will be used to determine the budget 
 * Skip the roll up if IO/WBS indicator present
 *
 * @param {string} sEmpID Employee ID
 * @param {string} sAlternateCostCenter Alternate cost center
 * @param {string} sIOWBSInd IO/WBS Indicator
 * @returns  {Promise<{error: boolean, message: string, oEmployeeRollupCC: object}>}
 */
async function getRollUpCostCenter(sEmpID, sAlternateCostCenter, sIOWBSInd) {
    const oSkipped = { error: false, message: 'Roll up skipped', oEmployeeRollupCC: {} };
    if (!sEmpID || sAlternateCostCenter?.trim() || sIOWBSInd) return oSkipped;

    let oEmployeeDetails = await retrieveEmployeeDetails(sEmpID);
    if (!oEmployeeDetails) return oSkipped;

    const aNoRollUpRoles = [Constant.Role.RD, Constant.Role.HOB, Constant.Role.CXO];
    if (aNoRollUpRoles.includes(oEmployeeDetails[Constant.EntitiesFields.ROLE])) return oSkipped;

    return rollUpCostCenter(oEmployeeDetails);
}

/**
 * Validates the fund center against the expected cost center for each budget context.
 *
 * The expected cost center is determined using the alternate cost center when
 * available; otherwise, the header cost center is used. If the fund center does
 * not match the expected cost center, a cost center validation error is added.
 *
 * If all cost centers are valid, an empty array is returned.
 * Additional checking: for IO/WBS - the fund center will be empty
 * During budget checking/locking, WBS/IO will be sent to the API
 *
 * @param {Array<object>} aBudgetContext - Budget context containing fund center and cost center details
 * @returns {Array<object>} Cost center validation errors, or an empty array if all cost centers are valid
 */
function validateCostCenter(aBudgetContext) {
    if (!Array.isArray(aBudgetContext) || !aBudgetContext.length) return [];

    return aBudgetContext
        .filter(o => !o.IO_WBS_IND)
        .flatMap(o => {
            const sExpected = o.ALTERNATE_COST_CENTER || o.HEADER_COST_CENTER;
            return sExpected && o.FUND_CENTER !== sExpected
                ? [{
                    STATUS: Constant.BudgetCheckStatus.CC_VALIDATION,
                    CLAIM_TYPE_ITEM: o.CLAIM_TYPE_ITEM,
                    MESSAGE: `Cost center ${o.FUND_CENTER} does not match expected cost center ${sExpected}.`
                }]
                : [];
        });
}

/**
 * Update request header and items with the rolled-up fund center after budget check.
 * Applicable to Request only. Fund center will be the same for all items (same as claim).
 * @param {object} oTx - cds transaction
 * @param {string} sId - Request ID
 * @param {Array<object>} aCheckResults - SUFFICIENT results from checkRequestBudget
 * @returns {Promise<Array<object>>} Empty array on success, otherwise error results
 */
async function updateRequestBudget(oTx, sId, aCheckResults) {
    try {
        const oDescriptor = aEntityTableByPrefix[Constant.WorkflowType.REQUEST];

        // only update when budget was rolled up (non-EMP, non-IO)
        const oRolledUp = aCheckResults.find(r =>
            !r.IS_IO &&
            r.ROLLUP_LEVEL !== Constant.RollUp_Level.EMP &&
            r.RESOLVED_FUND_CENTER
        );
        if (!oRolledUp) return [];

        for (const oEntity of [oDescriptor.entityHeader, oDescriptor.entityItem]) {
            await oTx.run(
                UPDATE(oEntity)
                    .set({ [Constant.EntitiesFields.COST_CENTER]: oRolledUp.RESOLVED_FUND_CENTER })
                    .where({ [oDescriptor.idField]: sId })
            );
        }

        return [];
    } catch (oError) {
        return [{
            STATUS: Constant.BudgetCheckStatus.ERROR,
            MESSAGE: oError.message
        }];
    }
}

/**
 * Retrieves the IO/WBS indicator for the given project code from ZPROJECT_HDR.
 * Used to decide whether the earmarked fund lock should send the project code
 * as WBSElementExternalID (WBS) or as InternalOrder (IO).
 *
 * @async
 * @param {string} sInternalOrder - Project code from the header (PROJECT_CODE). 
 *                                  May be Constant.Wildcard.NA if not provided.
 * @returns {Promise<string|null>} Indicator value in uppercase ('WBS' or 'IO'),
 *                                 or null if no project code is provided or the record is not found.
 */
async function getIoWbsIndicator(sInternalOrder) {
    if (!sInternalOrder || sInternalOrder === Constant.Wildcard.NA) return null;

    const oProject = await SELECT.one
        .from(Constant.Entities.ZPROJECT_HDR)
        .columns(Constant.EntitiesFields.IO_WBS_IND)
        .where({ [Constant.EntitiesFields.PROJECT_CODE_IO]: sInternalOrder });

    return oProject?.IO_WBS_IND
        ? String(oProject.IO_WBS_IND).trim().toUpperCase()
        : null;
}

// ============================================================
// Corporate Credit Card request - Service Tax budget lock
// ------------------------------------------------------------
// Same IFAMS flow as claims (check -> earmark on submit -> release on
// reject / push back / cancel), applied only to the SERV_TAX item of a
// CCC request (RT0007). Service Tax is charged to its own fixed budget
// line (taken from ZREQ_ITEM_CCC_PART, the same values sent for payment),
// so it is checked without cost center validation or roll-up.
// ============================================================

/**
 * True when the header belongs to a Corporate Credit Card request.
 * @param {object} oHeader - header record containing the type field
 * @param {object} oDescriptor - document descriptor
 * @returns {boolean}
 */
function isCccRequestHeader(oHeader, oDescriptor) {
    return !!oHeader &&
        oDescriptor?.entityPrefix === Constant.WorkflowType.REQUEST &&
        String(oHeader[oDescriptor.typeField]) === String(Constant.RequestType.CORP_CC);
}

/**
 * Builds the budget context for the Service Tax item of a CCC request.
 * Amount = sum of SERVICE_TAX across the cards (ZREQ_ITEM_CCC_PART);
 * budget line = GL_CODE / MATERIAL_CODE / COST_CENTER of those card rows.
 * EMP_ID is left empty on purpose so checkRequestBudget does not roll up.
 *
 * @param {object} oTx - cds transaction (all reads run in the caller's transaction)
 * @param {string} sId - Request ID
 * @returns {Promise<object|null>} budget context, or null when the request is not CCC
 *                                 or has no service tax to lock
 */
async function retrieveCccServiceTaxBudgetContext(oTx, sId) {
    const oDescriptor = aEntityTableByPrefix[Constant.WorkflowType.REQUEST];

    const oHeader = await oTx.run(
        SELECT.one
            .from(oDescriptor.entityHeader)
            .columns(
                oDescriptor.idField,
                oDescriptor.typeField,
                Constant.EntitiesFields.COST_CENTER,
                Constant.EntitiesFields.TRIP_START_DATE
            )
            .where({ [oDescriptor.idField]: sId })
    );
    if (!isCccRequestHeader(oHeader, oDescriptor)) return null;

    const aServTaxItems = await oTx.run(
        SELECT.from(oDescriptor.entityItem)
            .columns(
                Constant.EntitiesFields.REQUEST_SUB_ID,
                Constant.EntitiesFields.CLAIM_TYPE_ID,
                Constant.EntitiesFields.EARMARKED_FUNDS_DOC_ITEM_ID
            )
            .where({
                [oDescriptor.idField]: sId,
                [Constant.EntitiesFields.CLAIM_TYPE_ITEM_ID]: Constant.ClaimTypeItem.SERV_TAX
            })
    );
    if (!aServTaxItems.length) return null;
    if (aServTaxItems.length > 1) {
        throw new Error(`Request ${sId} has more than one Service Tax item`);
    }
    const oServTaxItem = aServTaxItems[0];
    const sSubId = oServTaxItem[Constant.EntitiesFields.REQUEST_SUB_ID];

    const aParts = await oTx.run(
        SELECT.from(oDescriptor.entityCccPart)
            .columns(
                Constant.EntitiesFields.GL_CODE,
                Constant.EntitiesFields.MATERIAL_CODE,
                Constant.EntitiesFields.COST_CENTER,
                Constant.EntitiesFields.SERVICE_TAX
            )
            .where({ [oDescriptor.idField]: sId, [Constant.EntitiesFields.REQUEST_SUB_ID]: sSubId })
    );
    const aTaxedParts = aParts.filter(oPart => toNum(oPart.SERVICE_TAX) !== 0);
    if (!aTaxedParts.length) return null;

    // all cards share one fixed Service Tax line - one earmark item covers the total
    const aLines = [...new Set(aTaxedParts.map(oPart =>
        [oPart.COST_CENTER, oPart.GL_CODE, oPart.MATERIAL_CODE].map(v => String(v ?? '').trim()).join('|')))];
    if (aLines.length > 1) {
        throw new Error(`Service Tax for ${sId} is spread over different budget lines (${aLines.join(', ')})`);
    }
    const [sFundCenter, sCommitmentItem, sMaterialGroup] = aLines[0].split('|');

    const oTypeItem = await oTx.run(
        SELECT.one
            .from(oDescriptor.entityClaimTypeItem)
            .columns(Constant.EntitiesFields.CLAIM_TYPE_ITEM_DESC)
            .where({
                CLAIM_TYPE_ID: oServTaxItem[Constant.EntitiesFields.CLAIM_TYPE_ID],
                CLAIM_TYPE_ITEM_ID: Constant.ClaimTypeItem.SERV_TAX
            })
    );

    return {
        INTERNAL_ORDER  : Constant.Wildcard.NA,
        FUND_CENTER     : sFundCenter,
        MATERIAL_GROUP  : sMaterialGroup,
        COMMITMENT_ITEM : sCommitmentItem,
        CLAIM_TYPE_ITEM : oTypeItem?.CLAIM_TYPE_ITEM_DESC || 'Service Tax',
        AMOUNT          : round2(aTaxedParts.reduce((fSum, oPart) => fSum + toNum(oPart.SERVICE_TAX), 0)),
        INDICATOR       : Constant.WorkflowType.REQUEST,
        EMP_ID          : null,     // no roll-up for the fixed Service Tax line
        ALTERNATE_COST_CENTER : null,
        HEADER_COST_CENTER    : oHeader[Constant.EntitiesFields.COST_CENTER],
        // CCC has no receipt date: trip start date if set, otherwise today (submission) -
        // drives the budget year and the earmark posting date
        RECEIPT_DATE    : oHeader[Constant.EntitiesFields.TRIP_START_DATE] || new Date().toLocaleDateString('en-CA'),
        IO_WBS_IND      : null,
        REQUEST_SUB_ID  : sSubId,
        EARMARKED_FUNDS_DOC_ITEM_ID : oServTaxItem.EARMARKED_FUNDS_DOC_ITEM_ID
    };
}

/**
 * Locks the CCC Service Tax amount by creating an IFAMS earmarked funds document
 * (one item) and stores the document on ZREQUEST_HEADER / the SERV_TAX ZREQUEST_ITEM.
 *
 * @param {object} oTx - cds transaction
 * @param {string} sId - Request ID
 * @param {object} oContext - result of retrieveCccServiceTaxBudgetContext
 * @returns {Promise<Array<object>>} [{STATUS: SUFFICIENT}] on success, error results otherwise
 */
async function lockCccServiceTaxBudget(oTx, sId, oContext) {
    try {
        const oClaimFlexiPosting = await retrieveClaimFlexiPosting();
        if (oClaimFlexiPosting.error) {
            return [{ STATUS: Constant.BudgetCheckStatus.ERROR, MESSAGE: oClaimFlexiPosting.message }];
        }

        // same posting date rule as claims (header-level PostingDate)
        const sPostingDate = determineClaimPostingDate([oContext], oClaimFlexiPosting.oFlexiPostingRecord);

        const aItems = [{
            ...Constant.EarmarkedFundPosting_Item,
            EmrkdFndsAmountInTransCrcy: Number(oContext.AMOUNT),
            FundsCenter: String(oContext.FUND_CENTER).trim(),
            CommitmentItem: String(oContext.COMMITMENT_ITEM).trim(),
            DocumentItemText: String(oContext.MATERIAL_GROUP).trim()
        }];

        const oResult = await processEarmarkedFunds(
            aItems, sId, null, sPostingDate, Constant.EarmarkedFundsDocumentType.NON_PROJECT
        );
        const oDocument = oResult?.oEarmarkedFundsDocument;
        const sItemNo = oDocument?._EarmarkedFundsDocumentItem?.[0]?.EarmarkedFundsDocumentItem;

        if (oResult?.Error || !oDocument || !sItemNo) {
            return [{
                STATUS: Constant.BudgetCheckStatus.LOCK_ERROR,
                LOCK_BUDGET: true,
                ERROR_CODE: oResult?.errorCode,
                ERROR_MESSAGE: oResult?.Message || 'Failed to lock Service Tax budget in IFAMS.'
            }];
        }

        await oTx.run(
            UPDATE(Constant.Entities.ZREQUEST_HEADER)
                .set({
                    EARMARKED_FUNDS_DOC_COMP_CODE: oDocument.CompanyCode,
                    EARMARKED_FUNDS_DOC_ID: oDocument.EarmarkedFundsDocument,
                    EARMARKED_FUNDS_DOC_YEAR: oDocument.EmrkdFndsDocCreationDate?.substring(0, 4) ?? null
                })
                .where({ REQUEST_ID: sId })
        );
        await oTx.run(
            UPDATE(Constant.Entities.ZREQUEST_ITEM)
                .set({ EARMARKED_FUNDS_DOC_ITEM_ID: String(sItemNo) })
                .where({ REQUEST_ID: sId, REQUEST_SUB_ID: oContext.REQUEST_SUB_ID })
        );
        await insertBudgetLog(oTx, sId, Constant.BudgetLog.PROGRAM.SUBMISSION_LOCK, oResult.Message);

        return [{ STATUS: Constant.BudgetCheckStatus.SUFFICIENT }];

    } catch (oError) {
        return [{
            STATUS: Constant.BudgetCheckStatus.LOCK_ERROR,
            LOCK_BUDGET: true,
            ERROR_MESSAGE: oError.message
        }];
    }
}

/**
 * Releases the CCC Service Tax earmark (reject / push back / cancel) and clears the
 * stored document. Returns [] when there is nothing to release: not a CCC request,
 * no service tax, or no earmark stored (e.g. submitted before the lock went live).
 *
 * @param {object} oTx - cds transaction
 * @param {string} sId - Request ID
 * @param {string} sAction - Constant.Status.REJECTED or Constant.Status.PUSH_BACK
 * @returns {Promise<Array<object>>} [] / [{STATUS: RELEASED}] on success, error results otherwise
 */
async function releaseCccServiceTaxBudget(oTx, sId, sAction) {
    try {
        const oHeader = await oTx.run(
            SELECT.one
                .from(Constant.Entities.ZREQUEST_HEADER)
                .columns(Constant.EntitiesFields.REQUEST_TYPE_ID, Constant.EntitiesFields.EARMARKED_FUNDS_DOC_ID)
                .where({ REQUEST_ID: sId })
        );
        if (!oHeader ||
            String(oHeader.REQUEST_TYPE_ID) !== String(Constant.RequestType.CORP_CC) ||
            !oHeader.EARMARKED_FUNDS_DOC_ID) {
            return [];
        }

        const oContext = await retrieveCccServiceTaxBudgetContext(oTx, sId);
        if (!oContext?.EARMARKED_FUNDS_DOC_ITEM_ID) {
            return [{
                STATUS: Constant.BudgetCheckStatus.RELEASE_ERROR,
                RELEASE_ERROR: true,
                ERROR_MESSAGE: `Earmarked Funds Document item for the Service Tax of ${sId} not found`
            }];
        }

        const oResult = await processEarmarkedFunds([{
            EarmarkedFundsDocumentItem: String(oContext.EARMARKED_FUNDS_DOC_ITEM_ID).trim(),
            FundsCenter: String(oContext.FUND_CENTER).trim(),
            CommitmentItem: String(oContext.COMMITMENT_ITEM).trim()
        }], oHeader.EARMARKED_FUNDS_DOC_ID, sAction);

        if (oResult?.Error) {
            return [{
                STATUS: Constant.BudgetCheckStatus.RELEASE_ERROR,
                RELEASE_ERROR: true,
                ERROR_CODE: oResult?.errorCode,
                ERROR_MESSAGE: oResult?.Message
            }];
        }

        await oTx.run(
            UPDATE(Constant.Entities.ZREQUEST_HEADER)
                .set({
                    EARMARKED_FUNDS_DOC_COMP_CODE: null,
                    EARMARKED_FUNDS_DOC_ID: null,
                    EARMARKED_FUNDS_DOC_YEAR: null
                })
                .where({ REQUEST_ID: sId })
        );
        await oTx.run(
            UPDATE(Constant.Entities.ZREQUEST_ITEM)
                .set({ EARMARKED_FUNDS_DOC_ITEM_ID: null })
                .where({ REQUEST_ID: sId })
        );
        await insertBudgetLog(oTx, sId, Constant.BudgetLog.PROGRAM.RELEASE, oResult?.Message);

        return [{ STATUS: Constant.BudgetCheckStatus.RELEASED }];

    } catch (oError) {
        return [{
            STATUS: Constant.BudgetCheckStatus.RELEASE_ERROR,
            RELEASE_ERROR: true,
            ERROR_MESSAGE: oError.message
        }];
    }
}

/**
 * Writes a budget entry to ZLOG (same format as the claim earmark log).
 */
async function insertBudgetLog(oTx, sId, sProgram, sMessage) {
    await oTx.run(
        INSERT.into(Constant.Entities.ZLOG)
            .entries({
                TIMESTAMP: new Date(),
                RECORD_ID: sId,
                PROGRAM: sProgram,
                MESSAGE_TYPE: Constant.BudgetLog.MESSAGE_TYPE,
                STATUS_CODE: Constant.StatusCode.SUCCESS,
                MESSAGE: sMessage
            })
    );
}

module.exports = {
    resolveDocDescriptor,
    retrieveHeaderDetails,
    retrieveEmployeeDetails,
    retrieveBudgetContext,
    retrieveItems,
    generateReturnMessage,
    buildBudgetErrorMessage,
    getApproverContextByLevel,
    retrieveRoleRank,
    retrieveRejectReasonDesc,
    logWorkflowHistory,
    checkRequestBudget,
    lockClaimBudget,
    releaseClaimBudget,
    validateCostCenter,
    updateRequestBudget,
    getIoWbsIndicator,
    retrieveCccServiceTaxBudgetContext,
    lockCccServiceTaxBudget,
    releaseCccServiceTaxBudget
};