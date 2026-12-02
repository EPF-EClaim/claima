const cds = require('@sap/cds');
const { SELECT } = require('@sap/cds/lib/ql/cds-ql');
const { Constant } = require("../../utils/constant");
const {
    retrieveEmployeeDetails
} = require("../../workflow/workflow-helper");
const sfLib = require('../../utils/getSFData');

const WORKFLOW_RULE_COLUMNS = [
    Constant.EntitiesFields.CLAIM_TYPE_ID,
    Constant.EntitiesFields.RISK_LEVEL,
    Constant.EntitiesFields.THRESHOLD_AMOUNT,
    Constant.EntitiesFields.THRESHOLD_VALUE,
    Constant.EntitiesFields.RECEIPT_DAY,
    Constant.EntitiesFields.RECEIPT_AGE,
    Constant.EntitiesFields.EMPLOYEE_COST_CENTER,
    Constant.EntitiesFields.CASH_ADVANCE,
    Constant.EntitiesFields.TRIP_START_DATE,
    Constant.EntitiesFields.OUTCOME_WORKFLOW_CODE,
    Constant.EntitiesFields.ROLE,
    Constant.EntitiesFields.DIVISION,
    Constant.EntitiesFields.LOCATION_TYPE,
    Constant.EntitiesFields.PROJECT_CLAIM,
    Constant.EntitiesFields.CASH_REPAYMENT
];
async function determineWorkflowStepContext(oTx, sOutcomeWorkflowCode, oDescriptor) {
    return cds.run(
        SELECT
            .one
            .from(cds.entities['eclaim_srv.ZWORKFLOW_STEP'])
            .where({
                [Constant.EntitiesFields.WORKFLOW_CODE] : sOutcomeWorkflowCode,
                [Constant.EntitiesFields.WORKFLOW_TYPE] : oDescriptor.entityPrefix
            })
            .columns(
                Constant.EntitiesFields.WORKFLOW_CODE,
                Constant.EntitiesFields.WORKFLOW_NAME,
                Constant.EntitiesFields.WORKFLOW_APPROVAL_LEVELS
            )
    )
}


async function retrieveFromConstantTable(oTx, sId){

    return await cds.run(
        SELECT  
            .from(cds.entities['eclaim_srv.ZCONSTANTS'])
            .where({
                [Constant.EntitiesFields.ID]  : sId
            })
            .columns(
                Constant.EntitiesFields.VALUE,
            )
    )
}
async function retrieveApprover(sEEID, iApproverRank, idepth = 0) {
    // Safety: stop infinite recursion
    if (idepth > 20) {
        return null;
    }

    // Fetch employee
    const oEmp = await retrieveEmployeeDetails(sEEID);
    if (!oEmp) return null;

    // If employee has no superior → stop
    if (!oEmp[Constant.EntitiesFields.DIRECT_SUPERIOR]) {
        return null;
    }

    // Fetch direct superior
    const oDirectSuperior = await retrieveEmployeeDetails(oEmp[Constant.EntitiesFields.DIRECT_SUPERIOR]);
    if (!oDirectSuperior) return null;

    // CEO check
    if (oDirectSuperior[Constant.EntitiesFields.ROLE] === Constant.Role.CEO) {
        return oDirectSuperior;
    }

    if (oDirectSuperior.RANK >= iApproverRank) {
        return oDirectSuperior; // ✅ Found the correct manager
    }

    // Otherwise recurse deeper up the chain
    return await retrieveApprover(oDirectSuperior[Constant.EntitiesFields.EEID], iApproverRank, idepth + 1);
}
/**
 * Retrieve the budget owner approver for a cost center.
 * A claim type specific (CTS) approver maintained on ZCLAIM_TYPE takes precedence;
 * otherwise the cost center owner is read from SuccessFactors as of today (UTC date).
 *  - returns null if the cost center is empty or not found in SF
 *  - returns null if the owner position is not maintained or vacant
 *  - SF call errors are thrown to the caller
 * @param {string} sCostCenter  Cost center external code
 * @param {string} [sClaimTypeId]  Claim type ID used to look up the CTS approver
 * @returns {Promise<{EEID: string, NAME: string, EMAIL: string} | null>}
 *          CTS approver or SF cost center owner
 */
async function retrieveBudgetOwnerDetails(sCostCenter, sClaimTypeId) {
    const sCC = String(sCostCenter ?? "").trim();
    if (!sCC) {
        return null;
    }

    const sAsOfDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    // this part will override cost center owner with claim type specific approver if exist, otherwise will use cost center owner
    // Check if claim type specific approver details exist
    const oCTSApproverDetails = await retrieveClaimTypeSpecificApproverDetails(sClaimTypeId);
    if(oCTSApproverDetails && oCTSApproverDetails.EEID){
        return oCTSApproverDetails;
    }

    // costCenter, asOfDate is SF fields name
    const aBudgetOwnerContext = await sfLib.getSFCostCenter({ costCenter: sCC }, { asOfDate: sAsOfDate });

    const oCostCenter = aBudgetOwnerContext?.[0];
    if (!oCostCenter) {
        return null;
    }

    // Owner not maintained or position vacant: keep empty values, same as the old sEEID = ""
    const oOwner = oCostCenter.BUDGET_OWNER;

    // Return only the required fields
    return oOwner;
}
/**
 * Retrieve claim type specific approver details.
 * @param {string} sClaimType  Claim type
 * @returns {Promise<{EEID: string, NAME: string, EMAIL: string} | null>}
 */
async function retrieveClaimTypeSpecificApproverDetails(sClaimTypeId) {
    const sClaimType = String(sClaimTypeId ?? "").trim();
    if (!sClaimType) {
        return null;
    }

    // Main table path
    const sClaimTypeTable = cds.entities['eclaim_srv.ZCLAIM_TYPE'];

    const oCTSApproverContext = await cds.run(
        SELECT
            .one
            .from(sClaimTypeTable)
            .where({
                [Constant.EntitiesFields.CLAIM_TYPE_ID]: sClaimType
            })
            .columns(
                Constant.EntitiesFields.CTS_APPROVER_POSITION_ID,
                Constant.EntitiesFields.CTS_APPROVER_EEID,
                Constant.EntitiesFields.CTS_APPROVER_NAME,
                Constant.EntitiesFields.CTS_APPROVER_EMAIL
            )
    )

    if (!oCTSApproverContext){
        return null;
    } 

    // Return only the required fields
    return {
        POS: oCTSApproverContext[Constant.EntitiesFields.CTS_APPROVER_POSITION_ID] || "",
        EEID: oCTSApproverContext[Constant.EntitiesFields.CTS_APPROVER_EEID] || "",
        NAME: oCTSApproverContext[Constant.EntitiesFields.CTS_APPROVER_NAME] || "",
        EMAIL: oCTSApproverContext[Constant.EntitiesFields.CTS_APPROVER_EMAIL] || ""
    };
}
async function retrieveProjectOwnerDetails(sProjectCode) {
    let oBudgetContext = null;

    // Main table path
    const sProjectCodeTable = cds.entities['eclaim_srv.ZPROJECT_HDR'];
    const sProjectCodeSafe = String(sProjectCode);

    // Fetch data
    oBudgetContext = await cds.run(
        SELECT
            .one
            .from(sProjectCodeTable)
            .where({
                [Constant.EntitiesFields.PROJECT_CODE_IO]: sProjectCodeSafe
            })
            .columns(
                Constant.EntitiesFields.COST_CENTER
            )
    )
    if(!oBudgetContext){
        return null;
    }
    return await retrieveBudgetOwnerDetails(oBudgetContext[Constant.EntitiesFields.COST_CENTER]);
}
function populateApproverDetails(oApproverDetails, iLevel) {
    if(!oApproverDetails) return null;
        return {
            EEID: oApproverDetails.EEID,
            NAME: oApproverDetails.NAME,
            EMAIL: oApproverDetails.EMAIL,
            LEVEL: Number(iLevel) + 1,
            GROUP: Number(iLevel) + 1
        };
}
function normalizeApproversByGroup(aApproversDetails, oClaimantDetails) {
    // 1. Remove duplicate approvers
    // 2. Remove approvers who is the claimant
    // 3. Renumber levels after operation
    const oSeen = new Set();
    let iLevel = 0;
    let aUniqueApproversDetails = [];
    let aResult = [];
    oSeen.add(oClaimantDetails.EEID);
    for (const oApprover of aApproversDetails){
        if(!oSeen.has(oApprover.EEID)){
            oSeen.add(oApprover.EEID);
            aUniqueApproversDetails.push(oApprover);
        }
    }

    // Group by GROUP (Preserve order)
    const mGroupMap = new Map();
    for(oApprover of aUniqueApproversDetails) {
        if(!mGroupMap.has(oApprover.GROUP)) {
            mGroupMap.set(oApprover.GROUP, []);
        }
        mGroupMap.get(oApprover.GROUP).push(oApprover);
    }

    iLevel = 0;
    //Renumber LEVEL per GROUP
    for(const [, aApproversInGroup] of mGroupMap) {
        iLevel += 1 ;
        for(const oApprover of aApproversInGroup) {
            oApprover.LEVEL = iLevel;
            aResult.push(oApprover);
        }
    }
    return aResult;
}
async function retrieveSubstitute(sApproverEEID, dDate = new Date()) {
    
    // Main table path
    const sSubstitutionRulesTablePath = Constant.Entities.ZEMP_SUBSTITUTION_RULE;
    // Convert to ISO date string (YYYY-MM-DD)
    const dToday = dDate.toISOString().split("T")[0];
    const oSubstituteContext = await cds.run
        (SELECT.one
            .from(sSubstitutionRulesTablePath)
            .where({
                [Constant.EntitiesFields.USER_ID]           : sApproverEEID,
                [Constant.EntitiesFields.VALID_FROM]        : { '<=' : dToday},
                [Constant.EntitiesFields.VALID_TO]          : { '>=' : dToday}
            })
            .columns(
                Constant.EntitiesFields.USER_ID,
                Constant.EntitiesFields.SUBSTITUTE_ID
            )
        );
    if(!oSubstituteContext) {
        return null;
    }
    return oSubstituteContext.SUBSTITUTE_ID
}
function setApproversContext(oDescriptor, sId, aApproversContext) {
    let aApproversContextNew = [];
    for (const oApprover of aApproversContext) {
        let sStatus = "";
        let iLevel = Number(oApprover.LEVEL) || 0;
        let dProcessTimestamp = null;

        // If item is auto approval, set the timestamp for approval
        if(iLevel == 0) {
            sStatus = Constant.Status.APPROVED;
            dProcessTimestamp = new Date();
        }
        else if(iLevel == 1) {
            sStatus = Constant.Status.PENDING_APPROVAL;
        }
        aApproversContextNew.push({
            [oDescriptor.approverIdField]   : sId,
            LEVEL                           : oApprover.LEVEL,
            APPROVER_ID                     : oApprover.APPROVER_EEID,
            SUBSTITUTE_APPROVER_ID          : oApprover.SUB_EEID,
            STATUS                          : sStatus,
            PROCESS_TIMESTAMP               : dProcessTimestamp

        });
    }

    return aApproversContextNew;
}
/**
 * Deletes Approver Details based on Table name and Claim ID / Preapproval ID field
 * @public
 * @param {String} sTableName - Table name to delete records from;
 * @param {String} sKeyName - Claim ID field name;
 * @param {String} sClaimID - Claim ID / Preapproval ID;
 * @param {Array} tx - CDS call;
 * @returns {String} sResult - Result of deletion of records
 */
async function deleteApproverDetails(sTableName, sKeyName, sClaimID, oTx) {

    sResult = await oTx.run(
        DELETE.from(sTableName).where({ [sKeyName]: sClaimID })
    )
    return sResult;
}
/**
 * Inserts Records into table
 * @public
 * @param {String} sTableName - Table name for records to be inserted;
 * @param {Array} aRecordDetails - Array of records to be inserted;
 * @param {Array} oTx - CDS call;
 * @returns {String} sResult - Result of Insertion of records
 */
async function insertRecords(sTableName, aRecordDetails, oTx) {
    sResult = await oTx.run(
        INSERT(aRecordDetails).into(sTableName)
    )
    return sResult;
}

async function retrieveWorkflowByClaimTypeRoleAndDivision(sId, oDescriptor, sEmpId) {
    
    const oToday = new Date()

    const oEmp = await retrieveEmployeeDetails(sEmpId);

    // Before retrieving workflow from ZWORKFLOW_RULE, we need to normalize the Submission Type/ Request Type ID field to workflowRequestType
    const oWorkflowRequestType = await normalizeWorkflowRequestType(sId,oDescriptor);

    if(!oWorkflowRequestType){
        return null
    }
        // Retrieve workflow rules by workflow type/workflow request type/claim type id
        const aWorkflowContext = await cds.run(
            SELECT
                .from(cds.entities['eclaim_srv.ZWORKFLOW_RULE'])
                .where({
                    [Constant.EntitiesFields.WORKFLOW_TYPE]     : oDescriptor.entityPrefix,
                    [Constant.EntitiesFields.REQUEST_TYPE_ID]   : oWorkflowRequestType.workflowRequestType,
                    [Constant.EntitiesFields.CLAIM_TYPE_ID]     : oWorkflowRequestType.claimTypeId,
                    [Constant.EntitiesFields.START_DATE]        : { '<=' : oToday},
                    [Constant.EntitiesFields.END_DATE]          : { '>=' : oToday},
                    [Constant.EntitiesFields.ROLE]              : oEmp[Constant.EntitiesFields.ROLE],   
                    [Constant.EntitiesFields.DIVISION]          : oEmp[Constant.EntitiesFields.DIVISION]
                })
                .columns(...WORKFLOW_RULE_COLUMNS)
        )
        if(!aWorkflowContext) {
            return null;
        }
    
    return aWorkflowContext
    
}
async function retrieveWorkflowByClaimTypeAndDivision(sId, oDescriptor, sEmpId) {
    
    const oToday = new Date()

    const oEmp = await retrieveEmployeeDetails(sEmpId);

    // Before retrieving workflow from ZWORKFLOW_RULE, we need to normalize the Submission Type/ Request Type ID field to workflowRequestType
    const oWorkflowRequestType = await normalizeWorkflowRequestType(sId,oDescriptor);

    if(!oWorkflowRequestType){
        return null
    }
        // Retrieve workflow rules by workflow type/workflow request type/claim type id
        const aWorkflowContext = await cds.run(
            SELECT
                .from(cds.entities['eclaim_srv.ZWORKFLOW_RULE'])
                .where({
                    [Constant.EntitiesFields.WORKFLOW_TYPE]     : oDescriptor.entityPrefix,
                    [Constant.EntitiesFields.REQUEST_TYPE_ID]   : oWorkflowRequestType.workflowRequestType,
                    [Constant.EntitiesFields.CLAIM_TYPE_ID]     : oWorkflowRequestType.claimTypeId,
                    [Constant.EntitiesFields.START_DATE]        : { '<=' : oToday},
                    [Constant.EntitiesFields.END_DATE]          : { '>=' : oToday},
                    [Constant.EntitiesFields.DIVISION]          : oEmp[Constant.EntitiesFields.DIVISION]
                })
                .columns(...WORKFLOW_RULE_COLUMNS)
        )
        if(!aWorkflowContext) {
            return null;
        }
    
    return aWorkflowContext
    
}
async function retrieveWorkflowByClaimTypeAndRole(sId, oDescriptor, sEmpId) {
    
    const oToday = new Date()

    const oEmp = await retrieveEmployeeDetails(sEmpId);

    // Before retrieving workflow from ZWORKFLOW_RULE, we need to normalize the Submission Type/ Request Type ID field to workflowRequestType
    const oWorkflowRequestType = await normalizeWorkflowRequestType(sId,oDescriptor);

    if(!oWorkflowRequestType){
        return null
    }
        // Retrieve workflow rules by workflow type/workflow request type/claim type id
        const aWorkflowContext = await cds.run(
            SELECT
                .from(cds.entities['eclaim_srv.ZWORKFLOW_RULE'])
                .where({
                    [Constant.EntitiesFields.WORKFLOW_TYPE]     : oDescriptor.entityPrefix,
                    [Constant.EntitiesFields.REQUEST_TYPE_ID]   : oWorkflowRequestType.workflowRequestType,
                    [Constant.EntitiesFields.CLAIM_TYPE_ID]     : oWorkflowRequestType.claimTypeId,
                    [Constant.EntitiesFields.START_DATE]        : { '<=' : oToday},
                    [Constant.EntitiesFields.END_DATE]          : { '>=' : oToday},
                    [Constant.EntitiesFields.ROLE]              : oEmp[Constant.EntitiesFields.ROLE]
                })
                .columns(...WORKFLOW_RULE_COLUMNS)
        )
        if(!aWorkflowContext) {
            return null;
        }
    
    return aWorkflowContext
    
}
async function retrieveWorkflowByClaimType(sId, oDescriptor) {
    const oToday = new Date()

    // Before retrieving workflow from ZWORKFLOW_RULE, we need to normalize the Submission Type/ Request Type ID field to workflowRequestType
    const oWorkflowRequestType = await normalizeWorkflowRequestType(sId,oDescriptor);

    if(!oWorkflowRequestType){
        return null
    }
        // Retrieve workflow rules by workflow type/workflow request type/claim type id
        const aWorkflowContext = await cds.run(
            SELECT
                .from(cds.entities['eclaim_srv.ZWORKFLOW_RULE'])
                .where({
                    [Constant.EntitiesFields.WORKFLOW_TYPE]     : oDescriptor.entityPrefix,
                    [Constant.EntitiesFields.REQUEST_TYPE_ID]   : oWorkflowRequestType.workflowRequestType,
                    [Constant.EntitiesFields.CLAIM_TYPE_ID]     : oWorkflowRequestType.claimTypeId,
                    [Constant.EntitiesFields.START_DATE]        : { '<=' : oToday},
                    [Constant.EntitiesFields.END_DATE]          : { '>=' : oToday}
                })
                .columns(...WORKFLOW_RULE_COLUMNS)
        )
        if(!aWorkflowContext) {
            return null;
        }
    
    return aWorkflowContext
}
async function retrieveWorkflowByDefault(sId, oDescriptor) {
    const oToday = new Date()

    // Before retrieving workflow from ZWORKFLOW_RULE, we need to normalize the Submission Type/ Request Type ID field to workflowRequestType
    const oWorkflowRequestType = await normalizeWorkflowRequestType(sId,oDescriptor);

    if(!oWorkflowRequestType){
        return null
    }
        // Retrieve workflow rules by workflow type/workflow request type/claim type id
        const aWorkflowContext = await cds.run(
            SELECT
                .from(cds.entities['eclaim_srv.ZWORKFLOW_RULE'])
                .where({
                    [Constant.EntitiesFields.WORKFLOW_TYPE]     : oDescriptor.entityPrefix,
                    [Constant.EntitiesFields.REQUEST_TYPE_ID]   : oWorkflowRequestType.workflowRequestType,
                    [Constant.EntitiesFields.START_DATE]        : { '<=' : oToday},
                    [Constant.EntitiesFields.END_DATE]          : { '>=' : oToday}
                })
                .columns(...WORKFLOW_RULE_COLUMNS)
        )
        if(!aWorkflowContext) {
            return null;
        }
    
    return aWorkflowContext
}
async function normalizeWorkflowRequestType(sId, oDescriptor) {
    if(oDescriptor.entityPrefix === Constant.WorkflowType.CLAIM) {
        const oWorkflowRequestType = await cds.run(
            SELECT
                .one
                .from(oDescriptor.entityHeader)
                .where({
                    [oDescriptor.idField]   : sId
                })
                .columns(   Constant.EntitiesFields.SUBMISSION_TYPE,
                            Constant.EntitiesFields.CLAIM_TYPE_ID
                )
        )
        if(!oWorkflowRequestType) {
            return null;
        }
        else{
            return {
                workflowRequestType : oWorkflowRequestType[Constant.EntitiesFields.SUBMISSION_TYPE],
                claimTypeId         : oWorkflowRequestType[Constant.EntitiesFields.CLAIM_TYPE_ID]
            };
        }
    } 
    if(oDescriptor.entityPrefix === Constant.WorkflowType.REQUEST) {
        const oWorkflowRequestType = await cds.run(
            SELECT
                .one
                .from(oDescriptor.entityHeader)
                .where({
                    [oDescriptor.idField]   : sId
                })
                .columns(   Constant.EntitiesFields.REQUEST_TYPE_ID,
                            Constant.EntitiesFields.CLAIM_TYPE_ID
                )
        )
        if(!oWorkflowRequestType) {
            return null;
        }
        else{
            return {
                workflowRequestType : oWorkflowRequestType[Constant.EntitiesFields.REQUEST_TYPE_ID],
                claimTypeId         : oWorkflowRequestType[Constant.EntitiesFields.CLAIM_TYPE_ID]
            };
        }
    }
    return null;
}

async function sendClaimBatch(sId){
    try {
        if(!sId){
            return null;
        }

        const sPrefix = sId.slice(0,3);
        if(sPrefix != Constant.WorkflowType.CLAIM){
            return;
        }
        const ISservice = await cds.connect.to('IS_Conn');
        const aAllClaimItem = await cds.run(
            SELECT
                .from('eclaim_view_srv.ZEMP_CLAIM_DETAILS')
                .where({
                    [Constant.EntitiesFields.CLAIMID]   : sId
                }).orderBy('CLAIM_SUB_ID')
        )
        if(!aAllClaimItem){
            return null;
        }

        // A claim is a Corporate Credit Card submission if a card is
        // assigned; it also needs to be one of the travel claim types
        // for CASH_ADVANCE_CAT_ID to be overridden to EPF_CAT_3.
        const aTravelClaimTypeIds = [
            Constant.ClaimType.DLM_NEGARA,
            Constant.ClaimType.LUAR_NEGARA,
            Constant.ClaimType.KURSUS_DLM_NEGARA,
            Constant.ClaimType.KURSUS_LUAR_NEGARA
        ];
        const bIsCorpoCC = !!aAllClaimItem[0].CARD_NO;
        const bIsTravelClaimType = aTravelClaimTypeIds.includes(aAllClaimItem[0].CLAIM_TYPE_ID);
        const bOverrideToEpfCat3 = bIsCorpoCC && bIsTravelClaimType;

        // Forward the single consolidated payload to IS
        if(aAllClaimItem[0].INTERNAL_ORDER == null){
            var sData = 
                aAllClaimItem.map(oItem => ({
                    CLAIM_ID:                       sId,
                    CLAIM_SUB_ID:                   oItem.CLAIM_SUB_ID,
                    EMP_ID:                         oItem.EMP_ID,
                    SUBMITTED_DATE:                 oItem.SUBMITTED_DATE,
                    FINAL_AMOUNT_TO_RECEIVE:        oItem.FINAL_AMOUNT_TO_RECEIVE,
                    CASH_ADVANCE_AMOUNT:            oItem.CASH_ADVANCE_AMOUNT,
                    LAST_MODIFIED_DATE:             oItem.LAST_MODIFIED_DATE,
                    AMOUNT:                         oItem.AMOUNT,
                    RECEIPT_DATE:                   oItem.RECEIPT_DATE,
                    COST_CENTER:                    oItem.COST_CENTER,
                    GL_ACCOUNT:                     oItem.GL_ACCOUNT,
                    MATERIAL_CODE:                  oItem.MATERIAL_CODE,
                    INTERNAL_ORDER:                 null,
                    IO_WBS_IND:                     null,
                    CHARGED_TO_CCC:                 oItem.CHARGED_TO_CCC,
                    CLAIM_TYPE_ITEM_ID:             oItem.CLAIM_TYPE_ITEM_ID,
                    CASH_ADVANCE_CAT_ID:            bOverrideToEpfCat3 ? 'EPF_CAT_3' : oItem.CASH_ADVANCE_CAT_ID,
                    EARMARKED_FUNDS_DOC_ID:         oItem.EARMARKED_FUNDS_DOC_ID,
                    EARMARKED_FUNDS_DOC_YEAR:       oItem.EARMARKED_FUNDS_DOC_YEAR,
                    EARMARKED_FUNDS_DOC_COMP_CODE:  oItem.EARMARKED_FUNDS_DOC_COMP_CODE,
                    EARMARKED_FUNDS_DOC_ITEM_ID:    oItem.EARMARKED_FUNDS_DOC_ITEM_ID
                }));
        }else{ 
            sData = 
                aAllClaimItem.map(oItem => ({
                    CLAIM_ID:                sId,
                    CLAIM_SUB_ID:            oItem.CLAIM_SUB_ID,
                    EMP_ID:                  oItem.EMP_ID,
                    SUBMITTED_DATE:          oItem.SUBMITTED_DATE,
                    FINAL_AMOUNT_TO_RECEIVE: oItem.FINAL_AMOUNT_TO_RECEIVE,
                    CASH_ADVANCE_AMOUNT:     oItem.CASH_ADVANCE_AMOUNT,
                    LAST_MODIFIED_DATE:      oItem.LAST_MODIFIED_DATE,
                    AMOUNT:                  oItem.AMOUNT,
                    RECEIPT_DATE:            oItem.RECEIPT_DATE,
                    COST_CENTER:             null,
                    GL_ACCOUNT:              oItem.GL_ACCOUNT,
                    MATERIAL_CODE:           null,
                    INTERNAL_ORDER:          oItem.INTERNAL_ORDER,
                    IO_WBS_IND:              oItem.IO_WBS_IND,
                    CHARGED_TO_CCC:          oItem.CHARGED_TO_CCC,
                    CLAIM_TYPE_ITEM_ID:      oItem.CLAIM_TYPE_ITEM_ID,
                    CASH_ADVANCE_CAT_ID:     bOverrideToEpfCat3 ? 'EPF_CAT_3' : oItem.CASH_ADVANCE_CAT_ID,
                    EARMARKED_FUNDS_DOC_ID:         oItem.EARMARKED_FUNDS_DOC_ID,
                    EARMARKED_FUNDS_DOC_YEAR:       oItem.EARMARKED_FUNDS_DOC_YEAR,
                    EARMARKED_FUNDS_DOC_COMP_CODE:  oItem.EARMARKED_FUNDS_DOC_COMP_CODE,
                    EARMARKED_FUNDS_DOC_ITEM_ID:    oItem.EARMARKED_FUNDS_DOC_ITEM_ID                    
                }));
        }

        const oResponse = await ISservice.send({
        method: 'POST',
        path: "/http/ApprovedClaim",  
        data: { 
            ZEMP_CLAIMS_DETAILS: sData
        }
        });

        return { message: "Approved claim batch sent", oResponse };

    } catch (oError) {
        console.log(500, `sendApprovedClaimBatch failed: ${oError?.message || oError}`);
        const iStatusCode = oError?.status || oError?.statusCode || oError?.code || "500";
        const sMessage = oError?.message || "No Message";
        await sendFinalApproveLog(sId, "", "APPROVAL_PROCESS" ,iStatusCode, sMessage);
    }
}

async function sendFinalApproveLog(sRecordId, sMessageType, sProgram, sStatusCode, sMessage){
    await cds.run(
        INSERT.into("ZLOG").entries({
            TIMESTAMP: new Date(),
            RECORD_ID: sRecordId,
            PROGRAM: sProgram,
            MESSAGE_TYPE: sMessageType,
            STATUS_CODE: sStatusCode,
            MESSAGE: sMessage
        })
    );
}
module.exports = { 
    determineWorkflowStepContext,
    retrieveFromConstantTable,
    retrieveApprover,
    retrieveBudgetOwnerDetails,
    retrieveProjectOwnerDetails,
    populateApproverDetails,
    normalizeApproversByGroup,
    retrieveSubstitute,
    setApproversContext,
    deleteApproverDetails,
    insertRecords,
    retrieveWorkflowByClaimTypeAndRole,
    normalizeWorkflowRequestType,
    retrieveWorkflowByDefault,
    retrieveWorkflowByClaimTypeRoleAndDivision,
    retrieveWorkflowByClaimTypeAndDivision,
    retrieveWorkflowByClaimType,
    sendClaimBatch,
    sendFinalApproveLog
};